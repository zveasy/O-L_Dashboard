import { verify, createHash } from 'node:crypto';
import { lifecyclePortfolioModel } from './lifecycleReadModel.mjs';
import { validateLifecycle, validateEcosystemDetails } from './lifecycleContracts.mjs';
import { exact, text, validateViability, validatePortfolio, validateCapital, fresh, hash } from './contracts.mjs';

function decode(part) {
  if (!/^[A-Za-z0-9_-]+$/.test(part)) throw Error('Malformed JWT');
  const bytes = Buffer.from(part, 'base64url');
  if (bytes.toString('base64url') !== part) throw Error('Noncanonical JWT');
  return JSON.parse(bytes.toString('utf8'));
}
export function createReportService({ publicKey, issuer, audience, principals, revokedTokens, loadReports, clock, loadLifecycle, withLifecycleAccess, loadEcosystem }) {
  text(issuer); text(audience);
  if (publicKey?.asymmetricKeyType !== 'ed25519' || !(principals instanceof Map) || !(revokedTokens instanceof Set) || typeof loadReports !== 'function' || typeof clock !== 'function') throw Error('Trusted configuration required');
  function authenticate(token, request) {
      exact(request,['entity_id','case_id']); text(request.entity_id); text(request.case_id);
      if (typeof token !== 'string' || token.length > 8192) throw Error('Bearer token required');
      const parts = token.split('.'); if (parts.length !== 3) throw Error('Malformed JWT');
      const header = decode(parts[0]); exact(header,['alg','typ']);
      if (header.alg !== 'EdDSA' || header.typ !== 'JWT') throw Error('Algorithm denied');
      const signature = Buffer.from(parts[2], 'base64url');
      if (signature.length !== 64 || signature.toString('base64url') !== parts[2] || !verify(null,Buffer.from(parts.slice(0,2).join('.')),publicKey,signature)) throw Error('Invalid signature');
      const claims = decode(parts[1]); exact(claims,['iss','aud','sub','jti','iat','nbf','exp','synthetic']);
      for (const k of ['sub','jti']) text(claims[k]);
      const now = clock();
      if (!Number.isSafeInteger(now) || !['iat','nbf','exp'].every(k => Number.isSafeInteger(claims[k])) || claims.iss !== issuer || claims.aud !== audience || claims.synthetic !== true || claims.iat > now || claims.nbf > now || claims.exp <= now || claims.exp <= claims.iat || revokedTokens.has(claims.jti)) throw Error('Expired, revoked or untrusted identity');
      const principal = principals.get(claims.sub);
      // Registry is supplied by trusted server configuration and checked on every request.
      if (!principal || principal.active !== true || principal.consent_active !== true || !Number.isSafeInteger(principal.consent_expires) || principal.consent_expires <= now || !principal.permissions?.includes('omnis:reports:read') || !principal.assignments?.some(a => a.entity_id === request.entity_id && a.case_id === request.case_id)) throw Error('Permission or consent denied');
      const assignment = principal.assignments.find(a => a.entity_id === request.entity_id && a.case_id === request.case_id);
      hash(assignment.terms_hash);
      return { claims, assignment, now };
  }
  const service = {
    read(token, request) {
      const { claims, assignment, now } = authenticate(token, request);
      const bundle = loadReports(Object.freeze({...request}), claims.sub);
      exact(bundle,['viability','capital','capital_source','portfolio']);
      const today = new Date(now * 1000).toISOString().slice(0,10);
      validateViability(bundle.viability,request.entity_id,today);
      if (bundle.viability.terms_hash !== assignment.terms_hash) throw Error('Case terms binding mismatch');
      validatePortfolio(bundle.portfolio,request.entity_id,request.case_id,today);
      validateCapital(bundle.capital);
      exact(bundle.capital_source,['entity_id','case_id','as_of','expires_on','receipt_hash']);
      fresh(bundle.capital_source,today); hash(bundle.capital_source.receipt_hash);
      if (bundle.capital_source.entity_id !== request.entity_id || bundle.capital_source.case_id !== request.case_id) throw Error('Cross-entity capital source');
      const canonical = Object.fromEntries(Object.entries(bundle.capital).sort(([a],[b])=>a.localeCompare(b)));
      if (createHash('sha256').update(JSON.stringify(canonical)).digest('hex') !== bundle.capital_source.receipt_hash) throw Error('Capital receipt hash mismatch');
      // No shared cache; failed or revoked reads cannot reuse previous success.
      return structuredClone(bundle);
    },
    readLifecycle(token, request) {
      return readLifecycle(token, request, null);
    },
    readEcosystem(token, request) {
      return readLifecycle(token, request, 'ecosystem');
    },
    readLifecyclePortfolio(token, request) {
      return readLifecycle(token, request, lifecyclePortfolioModel);
    }
  };
  function readLifecycle(token, request, projection) {
      exact(request,['entity_id','case_id','transaction_id']); text(request.transaction_id);
      const {claims,assignment,now}=authenticate(token,{entity_id:request.entity_id,case_id:request.case_id});
      const loader = projection === 'ecosystem' ? loadEcosystem : loadLifecycle;
      if(typeof loader!=='function'||typeof withLifecycleAccess!=='function'||!assignment.lifecycle_context) throw Error('Lifecycle not configured');
      if(assignment.lifecycle_context.transaction_id!==request.transaction_id)throw Error('Transaction denied');
      return withLifecycleAccess(claims,Object.freeze({...request}),()=>{
        const loaded=loader(Object.freeze({...request}),claims.sub);
        exact(loaded,projection === 'ecosystem' ? ['report','digest','details','detailsDigest'] : ['report','digest']);
        validateLifecycle(loaded.report,assignment.lifecycle_context,new Date(now*1000).toISOString().slice(0,10),loaded.digest);
        if(projection === 'ecosystem') {
          validateEcosystemDetails(loaded.details,assignment.lifecycle_context,loaded.detailsDigest);
          return {portfolio:lifecyclePortfolioModel(loaded.report),details:structuredClone(loaded.details)};
        }
        return projection === null ? structuredClone(loaded.report) : projection(structuredClone(loaded.report));
      });
  }
  return Object.freeze(service);
}

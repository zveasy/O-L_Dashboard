import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,request,NOW} from './support.mjs';
import {renderAuthorized} from '../../src/integrations/omnis/transport.mjs';

test('authorized exact source display preserves distinctions and original HOLD',()=>{
  const s=setup();const html=renderAuthorized(s.service,s.issue(),request);
  for(const text of ['0.511x','-100000.00','full-term · 60 months','Actual funded robotics assets','Hypothetical financing volume','Actual proprietary investments','Third-party AUM','Actual bank commitments','Actual operating revenue','Actual investment income','Actual distributable capital','400000.00','9000000.00','Forecast inclusion disabled','HOLD']) assert.ok(html.includes(text),text);
  assert.equal(s.calls,undefined);assert.equal(s.state.calls,1);
});
test('forged signature fails before data load',()=>{const s=setup(),other=setup();assert.throws(()=>s.service.read(other.issue(),request));assert.equal(s.state.calls,0);});
test('algorithm confusion rejected',()=>{const s=setup();assert.throws(()=>s.service.read(s.issue({},{alg:'none',typ:'JWT'}),request));});
test('issuer audience time and synthetic claims constrained',()=>{
 for(const changes of [{iss:'wrong'},{aud:'wrong'},{exp:NOW},{nbf:NOW+1},{iat:NOW+1},{exp:'99999999999'},{synthetic:false}]) {const s=setup();assert.throws(()=>s.service.read(s.issue(changes),request));assert.equal(s.state.calls,0);}
});
test('frontend role claims cannot become backend authority',()=>{const s=setup();assert.throws(()=>s.service.read(s.issue({role:'admin',mfa:true}),request));assert.equal(s.state.calls,0);});
test('cross tenant and case denied',()=>{for(const r of [{entity_id:'other',case_id:request.case_id},{entity_id:request.entity_id,case_id:'other'}]){const s=setup();assert.throws(()=>s.service.read(s.issue(),r));assert.equal(s.state.calls,0);}});
test('current consent and identity revocation propagate with no cached success',()=>{
 for(const property of ['active','consent_active']) {const s=setup(),token=s.issue();s.service.read(token,request);s.principals.get('synthetic-reviewer')[property]=false;assert.throws(()=>s.service.read(token,request));assert.equal(s.state.calls,1);}
 const s=setup(),token=s.issue();s.revokedTokens.add('fixture-token-1');assert.throws(()=>s.service.read(token,request));
});
test('permissions and consent expiry fail closed',()=>{for(const change of [{permissions:[]},{consent_expires:NOW}]){const s=setup();Object.assign(s.principals.get('synthetic-reviewer'),change);assert.throws(()=>s.service.read(s.issue(),request));}});
test('stale evidence and disputed source denied',()=>{for(const key of ['viability','portfolio']){for(const change of [{expires_on:'2026-11-28'},{evidence_status:'VERIFIED'},{as_of:'2026-11-30'}]){const s=setup();Object.assign(s.state.bundle[key],change);assert.throws(()=>s.service.read(s.issue(),request));}}});
test('cross entity and stale capital binding denied',()=>{for(const change of [{entity_id:'other'},{expires_on:'2026-11-28'},{receipt_hash:'c'.repeat(64)}]){const s=setup();Object.assign(s.state.bundle.capital_source,change);assert.throws(()=>s.service.read(s.issue(),request));}});
test('nonzero actual balances and enabled forecasts denied',()=>{for(const change of [{actual_funded_assets:'1.00'},{third_party_aum:'1.00'},{forecast_inclusion:true},{distributable_capital:'400000.00'}]){const s=setup();Object.assign(s.state.bundle.portfolio,change);assert.throws(()=>s.service.read(s.issue(),request));}});
test('unsupported fields version and malformed money denied',()=>{for(const mutate of [b=>b.viability.extra=true,b=>b.viability.schema_version='3',b=>b.viability.payload.required_debt=1,b=>b.viability.payload.required_debt='NaN',b=>b.portfolio.period_months=0,b=>b.portfolio.reporting_period='unknown',b=>b.capital.actual_distributable_capital='1.00']){const s=setup();mutate(s.state.bundle);assert.throws(()=>s.service.read(s.issue(),request));}});
test('null DSCR remains unavailable and period labels are explicit',()=>{const s=setup();s.state.bundle.viability.payload.minimum_dscr=null;s.state.bundle.portfolio.reporting_period='annual';s.state.bundle.portfolio.period_months=12;const html=renderAuthorized(s.service,s.issue(),request);assert.ok(html.includes('Unavailable'));assert.ok(html.includes('annual · 12 months'));assert.ok(!html.includes('0x'));});
test('source strings are escaped and not rendered as active HTML',()=>{const s=setup();s.state.bundle.portfolio.source_revision='<script>alert(1)</script>';const html=renderAuthorized(s.service,s.issue(),request);assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));});
test('failed read cannot use fallback and valid retry reconstructs',()=>{const s=setup(),token=s.issue();const original=structuredClone(s.state.bundle);s.state.bundle.viability.payload.required_debt='bad';assert.throws(()=>renderAuthorized(s.service,token,request));s.state.bundle=original;assert.ok(renderAuthorized(s.service,token,request).includes('HOLD'));});
test('returned documents cannot mutate trusted source',()=>{const s=setup();const output=s.service.read(s.issue(),request);output.portfolio.actual_funded_assets='1';assert.equal(s.state.bundle.portfolio.actual_funded_assets,'0.00');});
test('exact decimal PASS threshold cannot round upward',()=>{const s=setup();Object.assign(s.state.bundle.viability.payload,{mathematical_status:'PASS',risk_adjusted_npv:'1.00',minimum_dscr:'1.499999999999999999999'});assert.throws(()=>s.service.read(s.issue(),request));s.state.bundle.viability.payload.minimum_dscr='1.50';assert.equal(s.service.read(s.issue(),request).viability.payload.mathematical_status,'PASS');});
test('partial missing source never supplies favorable values',()=>{const s=setup();delete s.state.bundle.portfolio.operating_revenue;assert.throws(()=>renderAuthorized(s.service,s.issue(),request));});

test('same entity wrong-case viability and missing trusted terms denied',()=>{const s=setup();s.state.bundle.viability.terms_hash='b'.repeat(64);assert.throws(()=>s.service.read(s.issue(),request),/Case terms/);const other=setup();delete other.principals.get('synthetic-reviewer').assignments[0].terms_hash;assert.throws(()=>other.service.read(other.issue(),request));assert.equal(other.state.calls,0);});

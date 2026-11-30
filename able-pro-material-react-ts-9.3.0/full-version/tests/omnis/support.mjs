import { generateKeyPairSync, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createReportService } from '../../src/integrations/omnis/backend.mjs';
export const NOW=Date.parse('2026-11-29T12:00:00Z')/1000;
export const request={entity_id:'synthetic-ol',case_id:'synthetic-case'};
export function fixture() { return JSON.parse(readFileSync(new URL('../../src/integrations/omnis/__fixtures__/reports-v1.synthetic.json',import.meta.url))); }
export function setup() {
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const state={now:NOW,calls:0,bundle:fixture()};
  const principals=new Map([['synthetic-reviewer',{active:true,consent_active:true,consent_expires:NOW+3600,permissions:['omnis:reports:read'],assignments:[{...request,terms_hash:state.bundle.viability.terms_hash}]}]]);
  const revokedTokens=new Set();
  const issue=(changes={},header={alg:'EdDSA',typ:'JWT'})=>{
    const claims={iss:'synthetic-issuer',aud:'omnis-local',sub:'synthetic-reviewer',jti:'fixture-token-1',iat:NOW,nbf:NOW,exp:NOW+600,synthetic:true,...changes};
    const message=[header,claims].map(v=>Buffer.from(JSON.stringify(v)).toString('base64url')).join('.');
    return message+'.'+sign(null,Buffer.from(message),privateKey).toString('base64url');
  };
  const service=createReportService({publicKey,issuer:'synthetic-issuer',audience:'omnis-local',principals,revokedTokens,clock:()=>state.now,loadReports:()=>{state.calls++;return state.bundle;}});
  return {state,principals,revokedTokens,issue,service};
}

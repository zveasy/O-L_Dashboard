import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateKeyPairSync,sign} from 'node:crypto';
import {createReportService} from '../../src/integrations/omnis/backend.mjs';
import {lifecycleDigest,validateLifecycle} from '../../src/integrations/omnis/lifecycleContracts.mjs';
const original=JSON.parse(readFileSync(new URL('../../src/integrations/omnis/__fixtures__/lifecycle-v1.synthetic.json',import.meta.url)));
function setup(){
 const report=structuredClone(original),now=1795978800,{publicKey,privateKey}=generateKeyPairSync('ed25519');
 const request={entity_id:report.context.operator_id,case_id:report.context.case_id,transaction_id:report.context.transaction_id};
 const principal={active:true,consent_active:true,consent_expires:now+1000,permissions:['omnis:reports:read'],assignments:[{...request,terms_hash:report.context.terms_hash,lifecycle_context:structuredClone(report.context)}]};
 const claims={iss:'fixture',aud:'fixture',sub:'fixture-reader',jti:'fixture-token',iat:now-1,nbf:now-1,exp:now+100,synthetic:true};
 const enc=v=>Buffer.from(JSON.stringify(v)).toString('base64url');const body=enc({alg:'EdDSA',typ:'JWT'})+'.'+enc(claims);const token=body+'.'+sign(null,Buffer.from(body),privateKey).toString('base64url');
 const active={value:true};let loads=0;
 const service=createReportService({publicKey,issuer:'fixture',audience:'fixture',principals:new Map([[claims.sub,principal]]),revokedTokens:new Set(),clock:()=>now,loadReports:()=>{throw Error('legacy unused')},loadLifecycle:()=>{loads++;return {report,digest:lifecycleDigest(report)};},withLifecycleAccess:(_c,_r,callback)=>{if(!active.value)throw Error('Revoked authority');return callback();}});
 return {report,request,principal,active,service,token,loads:()=>loads};
}
test('same case exact decimals and source history returned without recalculation',()=>{const x=setup();assert.deepEqual(x.service.readLifecycle(x.token,x.request),x.report);});
test('outer consent revocation rejects identical retries before load',()=>{const x=setup();x.service.readLifecycle(x.token,x.request);x.active.value=false;assert.throws(()=>x.service.readLifecycle(x.token,x.request));assert.equal(x.loads(),1);});
test('wrong transaction lender and terms cannot replace enrolled context',()=>{for(const k of ['transaction_id','lender_id','terms_hash','borrower_id']){const x=setup();x.report.context[k]='wrong';assert.throws(()=>x.service.readLifecycle(x.token,x.request));}});
test('governance and evidence promotion fail closed',()=>{for(const [k,v] of [['actual_funded_assets','1.00'],['forecast_inclusion',true],['commercial_status','PASS']]){const x=setup();x.report[k]=v;assert.throws(()=>x.service.readLifecycle(x.token,x.request));}});
test('tampered digest and duplicates denied',()=>{const x=setup();assert.throws(()=>validateLifecycle(x.report,x.report.context,'2026-11-29','b'.repeat(64)));const event={event_id:'same',event_kind:'servicing',scenario_branch_id:'base',source_id:'Veil',source_hash:'a'.repeat(64)};x.report.history=[event,event];assert.throws(()=>x.service.readLifecycle(x.token,x.request));});
test('stale source and expired local consent denied',()=>{const x=setup();x.report.expires_on='2020-01-01';assert.throws(()=>x.service.readLifecycle(x.token,x.request));const y=setup();y.principal.consent_active=false;assert.throws(()=>y.service.readLifecycle(y.token,y.request));});
test('no cached successful object mutation',()=>{const x=setup();const r=x.service.readLifecycle(x.token,x.request);r.economics.outstanding_simulated_debt='999';assert.equal(x.service.readLifecycle(x.token,x.request).economics.outstanding_simulated_debt,'0.00');});

test('unregistered fields on both report and expected are rejected',()=>{const r=structuredClone(original);r.context.extra='claim';assert.throws(()=>validateLifecycle(r,r.context,'2026-11-29',lifecycleDigest(r)));});
test('invalid registered identifiers and versions are rejected',()=>{for(const [key,value] of [['correlation_id',''],['correlation_id','☃'],['correlation_id','x'.repeat(129)],['lender_id',true],['event_sequence',true],['evidence_version',0],['consent_version',1.5],['terms_version',9007199254740992],['terms_hash',123],['synthetic',1]]){const r=structuredClone(original);r.context[key]=value;assert.throws(()=>validateLifecycle(r,r.context,'2026-11-29',lifecycleDigest(r)));}});
test('valid but unregistered versions and correlation are rejected',()=>{for(const [key,value] of [['event_sequence',2],['evidence_version',2],['correlation_id','synthetic-other']]){const r=structuredClone(original);r.context[key]=value;assert.throws(()=>validateLifecycle(r,original.context,'2026-11-29',lifecycleDigest(r)));}});

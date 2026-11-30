import { createHash } from 'node:crypto';
import { exact, text, fresh, hash } from './contracts.mjs';
export function canonical(value) {
  if (value===null||typeof value==='boolean'||typeof value==='string')return JSON.stringify(value);
  if (typeof value==='number'&&Number.isSafeInteger(value))return JSON.stringify(value);
  if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
  if(value&&Object.getPrototypeOf(value)===Object.prototype)return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
  throw Error('Canonical JSON only');
}
export const lifecycleDigest=value=>createHash('sha256').update(canonical(value)).digest('hex');
export function validateLifecycle(report,expected,today,expectedDigest) {
  exact(report,['schema_version','context','source_revision','as_of','expires_on','economics','history','risk_events','actual_bank_commitments','actual_funded_assets','third_party_aum','distributable_investment_capital','commercial_status','operational_status','forecast_inclusion','scale_mode_active']);
  if(report.schema_version!=='ol.lifecycle-dashboard.1')throw Error('Lifecycle schema denied');
  fresh(report,today);hash(expectedDigest);
  if(lifecycleDigest(report)!==expectedDigest)throw Error('Lifecycle integrity mismatch');
  if(!/^[0-9a-f]{40}$/.test(report.source_revision))throw Error('Source revision required');
  exact(report.context,Object.keys(expected));
  if(canonical(report.context)!==canonical(expected))throw Error('Case/terms/consent context mismatch');
  if(report.context.synthetic!==true||report.context.evidence_status!=='UNVERIFIED'||report.context.source_owner_acceptance!=='PROVISIONAL_NOT_ACCEPTED')throw Error('Fabricated evidence cannot be accepted');
  for(const k of ['actual_bank_commitments','actual_funded_assets','third_party_aum','distributable_investment_capital'])if(report[k]!=='0.00')throw Error('Nonzero actual denied');
  if(report.commercial_status!=='HOLD'||report.operational_status!=='HOLD'||report.forecast_inclusion!==false||report.scale_mode_active!==false)throw Error('Governance denied');
  exact(report.economics,['hypothetical_bank_financing','modeled_ol_earnings','manufacturer_economics','customer_affordability','outstanding_simulated_debt']);
  for(const v of Object.values(report.economics))if(typeof v!=='string'||! /^-?[0-9]+(?:\.[0-9]+)?$/.test(v))throw Error('Exact modeled decimal strings required');
  if(!Array.isArray(report.history)||!Array.isArray(report.risk_events))throw Error('Event arrays required');
  const seen=new Set();
  for(const e of report.history){exact(e,['event_id','event_kind','scenario_branch_id','source_id','source_hash']);for(const k of ['event_id','event_kind','scenario_branch_id','source_id'])text(e[k]);hash(e.source_hash);if(seen.has(e.event_id))throw Error('Duplicate event');seen.add(e.event_id);}
  for(const e of report.risk_events)text(e);
  return report;
}

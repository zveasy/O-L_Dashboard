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
  const contextFields=['schema_version','case_id','borrower_id','manufacturer_id','operator_id','equipment_asset_id','financing_application_id','transaction_id','lender_id','terms_version','terms_hash','evidence_version','consent_version','correlation_id','event_sequence','synthetic','evidence_status','source_owner_acceptance'];
  for(const context of [report.context,expected]) {
    exact(context,contextFields);
    if(context.schema_version!=='ol.unified-transaction.1'||context.synthetic!==true||context.evidence_status!=='UNVERIFIED'||context.source_owner_acceptance!=='PROVISIONAL_NOT_ACCEPTED')throw Error('Fabricated evidence cannot be accepted');
    for(const k of ['case_id','borrower_id','manufacturer_id','operator_id','equipment_asset_id','financing_application_id','transaction_id','correlation_id'])if(typeof context[k]!=='string'||!/^[A-Za-z0-9_.:-]{1,128}$/.test(context[k]))throw Error('Bounded ASCII identifier required');
    if(context.lender_id!==null&&(typeof context.lender_id!=='string'||!/^[A-Za-z0-9_.:-]{1,128}$/.test(context.lender_id)))throw Error('Lender identity required');
    for(const k of ['terms_version','evidence_version','consent_version','event_sequence'])if(!Number.isSafeInteger(context[k])||context[k]<1)throw Error('Positive interoperable integer version required');
    hash(context.terms_hash);
  }
  if(canonical(report.context)!==canonical(expected))throw Error('Case/terms/consent/version context mismatch');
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

function validateNestedSource(value, context) {
  if (Array.isArray(value)) { for (const item of value) validateNestedSource(item, context); return; }
  if (!value || typeof value !== 'object') return;
  const identities = ['case_id','borrower_id','manufacturer_id','operator_id','equipment_asset_id','financing_application_id','transaction_id','terms_hash','terms_version','correlation_id'];
  for (const [key, item] of Object.entries(value)) {
    if (identities.includes(key) && item !== context[key]) throw Error('Nested source identity/terms mismatch');
    if ((key === 'commercial_status' || key === 'operational_status') && item !== 'HOLD') throw Error('Nested operational promotion denied');
    if (key === 'synthetic' && item !== true) throw Error('Nested real-source claim denied');
    if (key === 'evidence_status' && !['UNVERIFIED','MISSING','EXPIRED','DISPUTED'].includes(item)) throw Error('Nested verified evidence claim denied');
    if (key === 'source_owner_acceptance' && item !== 'PROVISIONAL_NOT_ACCEPTED') throw Error('Nested owner acceptance denied');
    if (['forecast_inclusion','consolidated_forecast_inclusion','scale_mode_active','scale_mode_enabled','operational_approval','operational_authority','source_owner_accepted','production_ready','transfer_authorized','trading_enabled'].includes(key) && item !== false) throw Error('Nested operational permission denied');
    if ((key.startsWith('actual_') || ['third_party_aum','unverified_distributable_profits','distributable_investment_capital','committed_bank_funding','bank_commitments','verified_distributable_proprietary_profit','admitted_deployable_capital','deployable_proprietary_capital','recognized_commercial_fee_revenue','collected_commercial_cash'].includes(key)) && (typeof item !== 'string' || !/^-?0+(?:\.0+)?$/.test(item))) throw Error('Nested actual capital must remain zero');
    validateNestedSource(item, context);
  }
}

export function validateEcosystemDetails(details, context, expectedDigest) {
  exact(details,['schema_version','context','classification','capital_projection','collateral_valuation','servicing_snapshot','alternative_snapshot','offers','consent','actual_capital','commercial_status','operational_status']);
  hash(expectedDigest);
  if(lifecycleDigest(details)!==expectedDigest||canonical(details.context)!==canonical(context))throw Error('Ecosystem details binding mismatch');
  if(details.schema_version!=='ol.ecosystem-details.1'||details.classification!=='FABRICATED_NOT_COMMERCIAL'||details.actual_capital!=='0.00'||details.commercial_status!=='HOLD'||details.operational_status!=='HOLD')throw Error('Ecosystem governance denied');
  for(const k of ['capital_projection','collateral_valuation','servicing_snapshot','alternative_snapshot']){
    if(!details[k]||Object.getPrototypeOf(details[k])!==Object.prototype)throw Error('Source projection object required');
    canonical(details[k]);
    validateNestedSource(details[k], context);
  }
  if(!Array.isArray(details.offers)||details.offers.length!==3)throw Error('Three independent fictional offers required');
  const banks=new Set(),offers=new Set();
  for(const offer of details.offers){exact(offer,['offer_id','bank_id','terms_hash','status']);text(offer.offer_id);text(offer.bank_id);if(offer.terms_hash!==context.terms_hash||offer.status!=='CONDITIONAL_SYNTHETIC'||banks.has(offer.bank_id)||offers.has(offer.offer_id))throw Error('Independent conditional offer binding denied');banks.add(offer.bank_id);offers.add(offer.offer_id);}
  exact(details.consent,['bank_id','version','status']);
  if(!banks.has(details.consent.bank_id)||details.consent.bank_id!=='bank-a'||details.consent.version!==context.consent_version||details.consent.status!=='ACTIVE_AT_READ')throw Error('Current consent projection denied');
  return details;
}

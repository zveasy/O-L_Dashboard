export function exact(value, fields) {
  if (!value || Object.getPrototypeOf(value) !== Object.prototype || Object.keys(value).sort().join('|') !== [...fields].sort().join('|')) throw Error('Exact object required');
}
export function text(value) { if (typeof value !== 'string' || !value.trim() || value.length > 300) throw Error('Invalid text'); return value; }
export function money(value, signed = false) {
  if (typeof value !== 'string' || !/^-?\d+(\.\d{1,2})?$/.test(value) || value.length > 30 || (!signed && value.startsWith('-'))) throw Error('Exact decimal money required');
  return value;
}
function compareDecimal(left, right) {
  const parts = [left,right].map(v => { const negative=v.startsWith('-'); const [whole,fraction='']=v.replace(/^-/, '').split('.'); return {negative,whole,fraction}; });
  const scale=Math.max(...parts.map(v=>v.fraction.length));
  const values=parts.map(v=>BigInt(v.whole+v.fraction.padEnd(scale,'0'))*(v.negative?-1n:1n));
  return values[0]<values[1]?-1:values[0]>values[1]?1:0;
}
export function zero(value) { money(value); if (BigInt(value.replace('.', '').replace(/^0+/, '') || '0') !== 0n) throw Error('Actual balances must be zero'); }
export function hash(value) { if (typeof value !== 'string' || !/^[a-f0-9]{64}$/.test(value)) throw Error('Hash required'); }
function iso(value) { if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)) || new Date(value).toISOString().slice(0,10) !== value) throw Error('ISO date required'); return value; }
export function fresh(value, today) { iso(today); iso(value.as_of); iso(value.expires_on); if (value.as_of > today || value.expires_on < today || value.as_of > value.expires_on) throw Error('Stale or future evidence'); }
export const viabilityFields = ['schema_version','synthetic','environment','entity_id','report_id','source_id','source_version','terms_hash','as_of','expires_on','evidence_status','kind','payload'];
export const payloadFields = ['required_equity','required_liquidity','required_debt','minimum_dscr','risk_adjusted_npv','mathematical_status','commercial_status','operational_status','committed_bank_funding','third_party_aum','forecast_inclusion','scale_mode_active','trading_profit_dependency','currency'];
export function validateViability(doc, entity, today) {
  exact(doc, viabilityFields); exact(doc.payload, payloadFields); fresh(doc,today); hash(doc.terms_hash);
  if (doc.schema_version !== '2.0' || doc.kind !== 'O-L_Dashboard.viability' || doc.entity_id !== entity || doc.synthetic !== true || doc.environment !== 'development' || doc.evidence_status !== 'UNVERIFIED') throw Error('Invalid synthetic envelope');
  for (const k of ['entity_id','report_id','source_id','source_version']) text(doc[k]);
  const p = doc.payload;
  for (const k of ['required_equity','required_liquidity','required_debt']) money(p[k]);
  money(p.risk_adjusted_npv,true); zero(p.committed_bank_funding); zero(p.third_party_aum);
  if (p.minimum_dscr !== null && (typeof p.minimum_dscr !== 'string' || !/^-?\d+(\.\d+)?$/.test(p.minimum_dscr) || p.minimum_dscr.length > 40)) throw Error('DSCR string required');
  if (!['HOLD','PASS'].includes(p.mathematical_status) || p.commercial_status !== 'HOLD' || p.operational_status !== 'HOLD' || p.currency !== 'USD' || p.forecast_inclusion !== false || p.scale_mode_active !== false || p.trading_profit_dependency !== false) throw Error('Protected boundary');
  // Reject inconsistent producer PASS; do not calculate a replacement result.
  if (p.mathematical_status === 'PASS' && (compareDecimal(p.risk_adjusted_npv,'0') <= 0 || (compareDecimal(p.required_debt,'0') > 0 && (p.minimum_dscr === null || compareDecimal(p.minimum_dscr,'1.50') < 0)))) throw Error('Inconsistent PASS');
  return doc;
}
export const portfolioFields = ['schema_version','synthetic','evidence_status','entity_id','case_id','as_of','expires_on','source_hash','source_revision','reporting_period','period_months','actual_funded_assets','hypothetical_financing_volume','proprietary_investments','third_party_aum','bank_commitments','operating_revenue','investment_income','distributable_capital','forecast_inclusion','commercial_status','operational_status'];
export function validatePortfolio(p, entity, caseId, today) {
  exact(p,portfolioFields); fresh(p,today); hash(p.source_hash); text(p.source_revision);
  if (p.schema_version !== 'omnis.dashboard.read-report.1' || p.synthetic !== true || p.evidence_status !== 'UNVERIFIED' || p.entity_id !== entity || p.case_id !== caseId || p.forecast_inclusion !== false || p.commercial_status !== 'HOLD' || p.operational_status !== 'HOLD') throw Error('Invalid portfolio projection');
  if (!['annual','full-term'].includes(p.reporting_period) || !Number.isInteger(p.period_months) || p.period_months < 1 || p.period_months > 1200 || (p.reporting_period === 'annual' && p.period_months !== 12)) throw Error('Explicit period required');
  for (const k of ['actual_funded_assets','proprietary_investments','third_party_aum','bank_commitments','operating_revenue','investment_income','distributable_capital']) zero(p[k]);
  money(p.hypothetical_financing_volume); return p;
}
export const capitalFields = ['schema_version','source_hash','treasury_hash','realized_cash_hash','scenario_available_cash','scenario_distributable_cash','scenario_reserve_shortfall','excluded_research_profit','excluded_unrealized_profit','actual_distributable_capital','actual_bank_commitments','actual_funded_assets','third_party_aum','commercial_status','operational_status','forecast_inclusion','scale_mode_active','transfer_authority','required_verified_after_tax_cash','synthetic','evidence_status'];
export function validateCapital(c) {
  exact(c,capitalFields);
  if (c.schema_version !== 'qe.synthetic-reconciliation.1' || c.synthetic !== true || c.evidence_status !== 'UNVERIFIED' || c.commercial_status !== 'HOLD' || c.operational_status !== 'HOLD' || c.forecast_inclusion !== false || c.scale_mode_active !== false || c.transfer_authority !== false || c.required_verified_after_tax_cash !== '2000000.00') throw Error('Invalid QE boundary');
  for (const k of ['source_hash','treasury_hash','realized_cash_hash']) hash(c[k]);
  for (const k of ['actual_distributable_capital','actual_bank_commitments','actual_funded_assets','third_party_aum']) zero(c[k]);
  for (const k of ['scenario_available_cash','scenario_distributable_cash','scenario_reserve_shortfall']) money(c[k]);
  for (const k of ['excluded_research_profit','excluded_unrealized_profit']) money(c[k],true);
  return c;
}

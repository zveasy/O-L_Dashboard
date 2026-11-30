// Display source values verbatim; never reprice, sum periods, or invent balances.
export function readModel(bundle) {
  const v=bundle.viability, p=bundle.portfolio, c=bundle.capital;
  return {title:'O&L synthetic financial review',status:'Commercial HOLD · Operational HOLD',
    period:`${p.reporting_period} · ${p.period_months} months`,
    rows:[['Actual funded robotics assets',p.actual_funded_assets],['Hypothetical financing volume',p.hypothetical_financing_volume],
      ['Actual proprietary investments',p.proprietary_investments],['Third-party AUM',p.third_party_aum],['Actual bank commitments',p.bank_commitments],
      ['Actual operating revenue',p.operating_revenue],['Actual investment income',p.investment_income],['Actual distributable capital',p.distributable_capital],
      ['Modeled DSCR',v.payload.minimum_dscr===null?'Unavailable':`${v.payload.minimum_dscr}x`],['Modeled risk-adjusted NPV',v.payload.risk_adjusted_npv],
      ['Modeled required liquidity',v.payload.required_liquidity],['QE hypothetical distributable cash',c.scenario_distributable_cash],
      ['QE hypothetical reserve shortfall',c.scenario_reserve_shortfall],['Excluded simulated research profit',c.excluded_research_profit]],
    lineage:`Capital ${v.source_version}; portfolio ${p.source_revision}; source ${p.source_hash}`,
    notice:'Fabricated evidence · Forecast inclusion disabled · Scale Mode disabled · No transactions'};
}
function escape(value) { return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
export function renderReport(model) {
  return `<main><h1>${escape(model.title)}</h1><p>${escape(model.status)}</p><p>${escape(model.period)}</p><dl>${model.rows.map(([k,v])=>`<dt>${escape(k)}</dt><dd>${escape(v)}</dd>`).join('')}</dl><p>${escape(model.notice)}</p><small>${escape(model.lineage)}</small></main>`;
}

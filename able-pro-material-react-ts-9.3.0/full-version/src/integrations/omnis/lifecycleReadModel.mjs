// Projection only: all amounts are copied verbatim, never recomputed or pooled.
export function lifecycleReadModel(report) {
  return Object.freeze({title:'Synthetic robotics financing lifecycle',caseId:report.context.case_id,transactionId:report.context.transaction_id,borrowerId:report.context.borrower_id,manufacturerId:report.context.manufacturer_id,operatorId:report.context.operator_id,assetId:report.context.equipment_asset_id,applicationId:report.context.financing_application_id,economics:structuredClone(report.economics),history:structuredClone(report.history),riskEvents:[...report.risk_events],commercialStatus:report.commercial_status,operationalStatus:report.operational_status,actualFundedAssets:report.actual_funded_assets,notice:'Fabricated evidence; provisional source mappings; no operational approval'});
}

// A portfolio of one enrolled transaction; no invented aggregate balance or pooled cash.
// Called by the backend while authoritative disclosure consent remains locked.
export function lifecyclePortfolioModel(report) {
  return {
    schemaVersion: 'ol.lifecycle-portfolio-view.1',
    scope: 'ONE_AUTHORIZED_TRANSACTION',
    actuals: { bankCommitments: report.actual_bank_commitments, fundedAssets: report.actual_funded_assets, thirdPartyAum: report.third_party_aum, distributableCapital: report.distributable_investment_capital },
    commercialStatus: report.commercial_status, operationalStatus: report.operational_status,
    transactions: [lifecycleReadModel(report)],
    notice: 'Hypothetical transaction view; no consolidated forecast or operational approval'
  };
}

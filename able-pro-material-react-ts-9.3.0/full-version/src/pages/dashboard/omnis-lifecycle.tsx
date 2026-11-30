import React from 'react';

type LifecycleModel = {
  caseId: string;
  transactionId: string;
  borrowerId: string;
  manufacturerId: string;
  operatorId: string;
  assetId: string;
  applicationId: string;
  economics: Record<string, string>;
  history: { event_id: string; event_kind: string; scenario_branch_id: string; source_id: string; source_hash: string }[];
  riskEvents: string[];
  notice: string;
};

type EcosystemDetails = {
  capital_projection: Record<string, unknown>;
  collateral_valuation: Record<string, unknown>;
  servicing_snapshot: Record<string, unknown>;
  alternative_snapshot: Record<string, unknown>;
  offers: { offer_id: string; bank_id: string; status: string }[];
  consent: { bank_id: string; version: number; status: string };
};
function EvidenceValues({ value }: { value: unknown }) {
  if (value === null || typeof value !== 'object') return <span>{String(value)}</span>;
  return (
    <dl>
      {Object.entries(value).map(([key, item]) => (
        <React.Fragment key={key}>
          <dt>{key.replaceAll('_', ' ')}</dt>
          <dd>
            <EvidenceValues value={item} />
          </dd>
        </React.Fragment>
      ))}
    </dl>
  );
}

// Trusted backend projection only; no production route or client-side approval.
export default function OmnisLifecycle({ model, ecosystemDetails }: { model?: LifecycleModel; ecosystemDetails?: EcosystemDetails }) {
  if (!import.meta.env.DEV || !model) return <p>Commercial HOLD · Operational HOLD · No authorized synthetic lifecycle</p>;
  return (
    <main>
      <h1>Synthetic robotics financing lifecycle</h1>
      <p>Commercial HOLD · Operational HOLD · Actual funding, funded assets and AUM: $0.00</p>
      <p>{model.notice}</p>
      <h2>Authorized portfolio · one fictional transaction</h2>
      <p>Actual balances: $0.00. Values below are hypothetical scenario values.</p>
      <details>
        <summary>Transaction details: {model.transactionId}</summary>
        <dl>
          {['caseId', 'transactionId', 'borrowerId', 'manufacturerId', 'operatorId', 'assetId', 'applicationId'].map((key) => (
            <React.Fragment key={key}>
              <dt>{key}</dt>
              <dd>{String(model[key as keyof LifecycleModel])}</dd>
            </React.Fragment>
          ))}
        </dl>
        <h2>Modeled economics</h2>
        <dl>
          {Object.entries(model.economics).map(([key, value]) => (
            <React.Fragment key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </React.Fragment>
          ))}
        </dl>
        <h2>Evidence and servicing history</h2>
        <ol>
          {model.history.map((event) => (
            <li key={event.event_id}>
              {event.event_kind} · {event.scenario_branch_id} · {event.source_id} · {event.source_hash}
            </li>
          ))}
        </ol>
        <h2>Risk events</h2>
        <ul>
          {model.riskEvents.map((event, index) => (
            <li key={index}>{event}</li>
          ))}
        </ul>
        {ecosystemDetails && (
          <section>
            <h2>Conditional fictional bank offers</h2>
            <ul>
              {ecosystemDetails.offers.map((offer) => (
                <li key={offer.offer_id}>
                  {offer.bank_id} · {offer.offer_id} · {offer.status}
                </li>
              ))}
            </ul>
            <h2>Consent at authorized read</h2>
            <EvidenceValues value={ecosystemDetails.consent} />
            <h2>Hypothetical stakeholder economics and capital requirements</h2>
            <EvidenceValues value={ecosystemDetails.capital_projection} />
            <h2>Equipment valuation</h2>
            <EvidenceValues value={ecosystemDetails.collateral_valuation} />
            <h2>Performing servicing scenario</h2>
            <EvidenceValues value={ecosystemDetails.servicing_snapshot} />
            <h2>Alternative default and recovery scenario — not additive</h2>
            <EvidenceValues value={ecosystemDetails.alternative_snapshot} />
          </section>
        )}
      </details>
    </main>
  );
}

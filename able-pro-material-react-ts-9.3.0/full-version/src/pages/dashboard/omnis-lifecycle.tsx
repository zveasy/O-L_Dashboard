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

// Trusted backend projection only; no production route or client-side approval.
export default function OmnisLifecycle({ model }: { model?: LifecycleModel }) {
  if (!import.meta.env.DEV || !model) return <p>Commercial HOLD · Operational HOLD · No authorized synthetic lifecycle</p>;
  return (
    <main>
      <h1>Synthetic robotics financing lifecycle</h1>
      <p>Commercial HOLD · Operational HOLD · Actual funding, funded assets and AUM: $0.00</p>
      <p>{model.notice}</p>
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
    </main>
  );
}

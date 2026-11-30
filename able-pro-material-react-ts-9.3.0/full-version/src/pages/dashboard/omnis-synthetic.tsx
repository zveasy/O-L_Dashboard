type SyntheticReadModel = {
  title: string;
  status: string;
  period: string;
  rows: [string, string][];
  lineage: string;
  notice: string;
};

// Development-only isolated view. Data must come from the authorized backend.
// This component is a renderer, never a permission or token-validation boundary.
export default function OmnisSynthetic({ model }: { model?: SyntheticReadModel }) {
  if (!import.meta.env.DEV || model === undefined) return <p>HOLD — authorized synthetic report unavailable.</p>;
  return (
    <main>
      <h1>{model.title}</h1>
      <p>{model.status}</p>
      <p>{model.period}</p>
      <dl>
        {model.rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>{model.notice}</p>
      <small>{model.lineage}</small>
    </main>
  );
}

export default function StatCard({ title, value, hint }) {
  return (
    <div className="card stat-card">
      <p className="card-title">{title}</p>
      <h3>{value}</h3>
      {hint ? <p className="card-hint">{hint}</p> : null}
    </div>
  );
}

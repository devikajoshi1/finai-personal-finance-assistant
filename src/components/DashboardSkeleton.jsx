const CARDS = [1, 2, 3, 4];

function DashboardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <div className="stat-grid">
        {CARDS.map((n) => (
          <div key={n} className="stat-card">
            <div
              className="sk sk-line"
              style={{ width: 90 }}
            />
            <div className="sk sk-value" />
            <div
              className="sk sk-line"
              style={{ width: 120 }}
            />
          </div>
        ))}
      </div>

      <div className="dash-split">
        <div className="dash-card">
          <div className="sk sk-block" />
        </div>
        <div className="dash-card">
          <div className="sk sk-block" />
        </div>
      </div>
    </div>
  );
}

export default DashboardSkeleton;
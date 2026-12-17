
function RiskCard({ risk }) {
  if (!risk) {
    return (
      <div className="risk-card">
        <h2>Connection Risk</h2>
        <p>Enter your journey details to check the risk.</p>
      </div>
    )
  }

  const percentage = Math.max(
    0,
    Math.min(100, (risk.remainingBuffer / 60) * 100)
  )

  return (
    <div className={`risk-card ${risk.level.toLowerCase()}`}>
      <div className="risk-header">
        <h2>Connection Risk</h2>
        <span className={`risk-badge ${risk.level.toLowerCase()}`}>
          {risk.level} Risk
        </span>
      </div>

      <h1>{risk.level} Risk</h1>
      <p>{risk.message}</p>

      <div className="buffer-section">
        <div className="buffer-label">
          <span>Remaining Buffer</span>
          <strong>{risk.remainingBuffer} min</strong>
        </div>

        <div className="buffer-track">
          <div
            className={`buffer-fill ${risk.level.toLowerCase()}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="risk-details">
        <div>
          <span>Available Time</span>
          <strong>{risk.availableMinutes} min</strong>
        </div>

        <div>
          <span>Expected Delay</span>
          <strong>{risk.delay} min</strong>
        </div>

        <div>
          <span>Transfer Time</span>
          <strong>{risk.transferTime} min</strong>
        </div>
      </div>
    </div>
  )
}

export default RiskCard


function RiskCard({ risk }) {
  if (!risk) {
    return (
      <div className="risk-card">
        <h2>Connection Risk</h2>
        <p>Enter your journey details to check the risk.</p>
      </div>
    )
  }

  return (
    <div className={`risk-card ${risk.level.toLowerCase()}`}>
      <h2>Connection Risk</h2>
      <h1>{risk.level} Risk</h1>
      <p>{risk.message}</p>
      <p>Available connection time: {risk.availableMinutes} minutes</p>
    </div>
  )
}

export default RiskCard

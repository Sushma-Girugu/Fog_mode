
function JourneySummary({ journey }) {
  if (!journey) {
    return null
  }

  return (
    <div className="journey-summary">
      <h2>Journey Summary</h2>

      <div className="route">
        <h3>{journey.from}</h3>
        <span>→</span>
        <h3>{journey.to}</h3>
      </div>

      <div className="summary-details">
        <p>
          <strong>First Train:</strong> {journey.firstTrain}
        </p>

        <p>
          <strong>Connecting Train:</strong> {journey.connectingTrain}
        </p>

        <p>
          <strong>Expected Arrival:</strong> {journey.arrivalTime}
        </p>

        <p>
          <strong>Connecting Departure:</strong> {journey.departureTime}
        </p>

        <p>
          <strong>Expected Delay:</strong> {journey.expectedDelay} minutes
        </p>
      </div>
    </div>
  )
}

export default JourneySummary

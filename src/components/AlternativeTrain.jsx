
function AlternativeTrain({ trains = [] }) {
  return (
    <div className="alternative-section">
      <h2>Alternative Trains</h2>

      {trains.length === 0 ? (
        <p>No alternative trains available yet.</p>
      ) : (
        trains.map((train, index) => (
          <div className="train-item" key={index}>
            <h3>{train.name}</h3>
            <p>Departure: {train.departure}</p>
            <p>Arrival: {train.arrival}</p>
          </div>
        ))
      )}
    </div>
  )
}

export default AlternativeTrain


function JourneyForm({ onCheck }) {
  const handleSubmit = (e) => {
    e.preventDefault()

    const formData = new FormData(e.target)

    onCheck({
      from: formData.get("from"),
      to: formData.get("to"),
      firstTrain: formData.get("firstTrain"),
      connectingTrain: formData.get("connectingTrain"),
      arrivalTime: formData.get("arrivalTime"),
      departureTime: formData.get("departureTime"),
      expectedDelay: Number(formData.get("expectedDelay")),
      transferTime: Number(formData.get("transferTime")),
    })
  }

  return (
    <form className="journey-form" onSubmit={handleSubmit}>
      <h2>Plan Your Journey</h2>
      <p>Enter your train details to check connection risk.</p>

      <label>From</label>
      <input name="from" placeholder="Starting station" required />

      <label>To</label>
      <input name="to" placeholder="Destination station" required />

      <label>First Train</label>
      <input name="firstTrain" placeholder="Train name or number" required />

      <label>Connecting Train</label>
      <input name="connectingTrain" placeholder="Train name or number" required />

      <div className="time-fields">
        <div>
          <label>Expected Arrival</label>
          <input name="arrivalTime" type="time" required />
        </div>

        <div>
          <label>Connecting Departure</label>
          <input name="departureTime" type="time" required />
        </div>
      </div>

      <label>Expected Delay (minutes)</label>
      <input
        name="expectedDelay"
        type="number"
        min="0"
        defaultValue="0"
        required
      />

      <label>Minimum Station Transfer Time (minutes)</label>
      <input
        name="transferTime"
        type="number"
        min="0"
        defaultValue="15"
        required
      />

      <button type="submit">Check Connection Risk</button>
    </form>
  )
}

export default JourneyForm

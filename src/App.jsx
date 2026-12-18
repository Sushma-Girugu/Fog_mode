
import { useState } from 'react'
import './App.css'

function App() {
  const [trainNumber, setTrainNumber] = useState('12727')
  const [destination, setDestination] = useState('Vijayawada')
  const [connectingTrain, setConnectingTrain] = useState('12805')
  const [arrivalTime, setArrivalTime] = useState('10:30')
  const [departureTime, setDepartureTime] = useState('11:00')
  const [delay, setDelay] = useState(0)
  const [fogLevel, setFogLevel] = useState('low')
  const [weatherFog, setWeatherFog] = useState('low')
  const [result, setResult] = useState(null)

  // Passenger Alert History
  const [alertHistory, setAlertHistory] = useState([])
  // Sample Train Delay Data
const trainDelayData = [
  {
    number: '12727',
    name: 'Godavari Express',
    route: 'Hyderabad to Visakhapatnam',
    scheduled: '06:00 PM',
    delay: 10,
    status: 'Slight Delay'
  },
  {
    number: '12805',
    name: 'Janmabhoomi Express',
    route: 'Visakhapatnam to Secunderabad',
    scheduled: '07:30 PM',
    delay: 25,
    status: 'Delayed'
  },
  {
    number: '12740',
    name: 'Garib Rath Express',
    route: 'Visakhapatnam to Secunderabad',
    scheduled: '08:15 PM',
    delay: 0,
    status: 'On Time'
  }
]
  const fogInformation = {
    low: {
      visibility: 'Above 1000 metres',
      delay: '5 minutes',
      recommendation: 'Normal monitoring. Travel carefully.'
    },
    moderate: {
      visibility: '500 - 1000 metres',
      delay: '15 minutes',
      recommendation: 'Possible train delays. Check journey updates.'
    },
    dense: {
      visibility: 'Below 500 metres',
      delay: '30 minutes',
      recommendation: 'High fog conditions. Check train status before travelling.'
    }
  }

  function handleSearch(e) {
    e.preventDefault()

    if (!trainNumber || !destination) {
      alert('Please enter train number and destination.')
      return
    }

    setResult('search')
  }

  function calculateRisk(e) {
    e.preventDefault()

    if (!connectingTrain || !arrivalTime || !departureTime) {
      alert('Please fill in all connection details.')
      return
    }

    const arrival = arrivalTime.split(':').map(Number)
    const departure = departureTime.split(':').map(Number)

    const arrivalMinutes = arrival[0] * 60 + arrival[1]
    const departureMinutes = departure[0] * 60 + departure[1]

    const fogDelay = {
      low: 5,
      moderate: 15,
      dense: 30
    }[fogLevel]

    const totalDelay = Number(delay) + fogDelay

    let availableMinutes =
      departureMinutes - (arrivalMinutes + totalDelay)

    // Handle a connecting train scheduled after midnight
    if (availableMinutes < -720) {
      availableMinutes += 1440
    }

    let risk
    let message

    if (availableMinutes < 0) {
      risk = 'MISSED CONNECTION'
      message = 'Your first train may arrive after the connecting train departs.'
    } else if (availableMinutes < 15) {
      risk = 'HIGH RISK'
      message = 'Very little connection time is available. Be prepared.'
    } else if (availableMinutes < 30) {
      risk = 'MODERATE RISK'
      message = 'Your connection is possible, but delays may affect your journey.'
    } else {
      risk = 'SAFE'
      message = 'You have sufficient time to catch your connecting train.'
    }

    // Create new calculation result
    const newResult = {
      risk,
      message,
      availableMinutes,
      arrivalTime,
      departureTime,
      delay: Number(delay),
      fogLevel,
      fogDelay,
      totalDelay,
      connectingTrain,
      date: new Date().toLocaleString()
    }

    setResult(newResult)

    // Add latest calculation to alert history
    setAlertHistory((previous) => [newResult, ...previous])
  }

  function getRiskClass(risk) {
    if (risk === 'SAFE') return 'safe-text'
    if (risk === 'MODERATE RISK') return 'warning-text'
    return 'danger-text'
  }

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <div className="logo">🚆 Fog Mode</div>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#search">Train Search</a>
          <a href="#calculator">Risk Calculator</a>
          <a href="#delays">Train Delays</a>
          <a href="#history">Alert History</a>
          <a href="#dashboard">Dashboard</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <h1>Smart Train Connection Alert System</h1>
          <p>
            Monitor fog conditions, estimate train delays,
            and calculate the risk of missing connecting trains.
          </p>
          <a href="#calculator" className="hero-btn">
            Calculate Connection Risk
          </a>
        </div>
      </section>

      {/* Train Search */}
      <section className="search-section" id="search">
        <h2>Train Search</h2>
        <p>Enter your journey details.</p>

        <form className="search-form" onSubmit={handleSearch}>
          <div className="form-group">
            <label>Train Number</label>
            <input
              type="text"
              value={trainNumber}
              onChange={(e) => setTrainNumber(e.target.value)}
              placeholder="Enter train number"
              required
            />
          </div>

          <div className="form-group">
            <label>Destination</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Enter destination"
              required
            />
          </div>

          <button type="submit" className="search-btn">
            Search Train
          </button>
        </form>

        {result === 'search' && (
          <div className="search-result">
            <h3>Train Search Details</h3>
            <p><strong>Train:</strong> {trainNumber}</p>
            <p><strong>Destination:</strong> {destination}</p>
            <p>This is sample search information, not live train data.</p>
          </div>
        )}
      </section>

      {/* Connection Risk Calculator */}
      <section className="risk-section" id="calculator">
        <h2>Connection Risk Calculator</h2>
        <p>Calculate whether you can catch your connecting train.</p>

        <form className="risk-form" onSubmit={calculateRisk}>
          <div className="risk-input-grid">

            <div className="form-group">
  <label>Select First Train</label>

  <select
    value={trainNumber}
    onChange={(e) => {
      const selectedTrain = trainDelayData.find(
        (train) => train.number === e.target.value
      )

      if (selectedTrain) {
        setTrainNumber(selectedTrain.number)
        setDelay(selectedTrain.delay)
      }
    }}
  >
    {trainDelayData.map((train) => (
      <option key={train.number} value={train.number}>
        {train.number} - {train.name}
      </option>
    ))}
  </select>
</div>

            <div className="form-group">
              <label>Connecting Train Number</label>
              <input
                type="text"
                value={connectingTrain}
                onChange={(e) => setConnectingTrain(e.target.value)}
                placeholder="Enter connecting train"
                required
              />
            </div>

            <div className="form-group">
              <label>Scheduled Arrival Time</label>
              <input
                type="time"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Connecting Train Departure</label>
              <input
                type="time"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
            <label>Expected Train Delay (minutes)</label>
            <input
              type="number"
              value={delay}
              readOnly
            />
          </div>

            <div className="form-group">
              <label>Fog Condition</label>
              <select
                value={fogLevel}
                onChange={(e) => setFogLevel(e.target.value)}
              >
                <option value="low">Low Fog</option>
                <option value="moderate">Moderate Fog</option>
                <option value="dense">Dense Fog</option>
              </select>
            </div>

          </div>

          <button type="submit" className="calculate-btn">
            Calculate Risk
          </button>
        </form>

        {/* Risk Result */}
        {result && typeof result === 'object' && (
          <div className="risk-result">
            <span className="result-label">CONNECTION ANALYSIS</span>

            <h2 className={getRiskClass(result.risk)}>
              {result.risk}
            </h2>

            <div className="time-result">
              <div>
                <strong>{result.availableMinutes}</strong>
                <p>Available connection minutes</p>
              </div>
              <div>
                <strong>{result.totalDelay} min</strong>
                <p>Total estimated delay</p>
              </div>
            </div>

            <div className="calculation-details">
              <p><strong>Arrival:</strong> {result.arrivalTime}</p>
              <p><strong>Departure:</strong> {result.departureTime}</p>
              <p><strong>Existing train delay:</strong> {result.delay} minutes</p>
              <p><strong>Fog condition:</strong> {result.fogLevel}</p>
              <p><strong>Estimated fog delay:</strong> {result.fogDelay} minutes</p>
              <p><strong>Total delay:</strong> {result.totalDelay} minutes</p>
            </div>

            <p className="risk-message">{result.message}</p>

            {/* Passenger Connection Alert */}
            <div className="passenger-alert">
              <h3>🔔 Passenger Connection Alert</h3>

              {result.risk === 'SAFE' && (
                <p className="safe-text">
                  Your connection is safe. You have enough time to board.
                </p>
              )}

              {result.risk === 'MODERATE RISK' && (
                <p className="warning-text">
                  Caution! Keep track of your connecting train.
                </p>
              )}

              {result.risk === 'HIGH RISK' && (
                <p className="danger-text">
                  Warning! Hurry to catch your connecting train.
                </p>
              )}

              {result.risk === 'MISSED CONNECTION' && (
                <p className="danger-text">
                  Alert! You may miss your connecting train.
                </p>
              )}
            </div>

            <small>
              Note: This calculation uses sample fog delay values.
              It is not connected to live railway or weather data.
            </small>
          </div>
        )}
      </section>

      {/* Passenger Alert History */}
      <section className="history-section" id="history">
        <h2>Passenger Alert History</h2>
        <p>View your previous connection risk calculations.</p>

        <div className="history-container">
          {alertHistory.length === 0 ? (
            <p className="empty-history">
              No alerts yet. Calculate your connection risk to see alerts here.
            </p>
          ) : (
            alertHistory.map((alert, index) => (
              <div className="history-card" key={index}>
                <h3>
                  🚆 Connecting Train: {alert.connectingTrain}
                </h3>

                <p>
                  <strong>Risk:</strong>{' '}
                  <span className={getRiskClass(alert.risk)}>
                    {alert.risk}
                  </span>
                </p>

                <p>
                  <strong>Available Time:</strong>{' '}
                  {alert.availableMinutes} minutes
                </p>

                <p>
                  <strong>Fog:</strong> {alert.fogLevel}
                </p>

                <p>
                  <strong>Estimated Delay:</strong> {alert.totalDelay} minutes
                </p>

                <p>
                  <strong>Date:</strong> {alert.date}
                </p>

                <p>{alert.message}</p>
              </div>
            ))
          )}
        </div>
      </section>

{/* Train Delay Monitoring */}
<section className="train-delay-section" id="delays">
  <h2>🚆 Train Delay Monitoring</h2>
  <p>Check estimated train delays and running status.</p>

  <div className="train-delay-container">
    {trainDelayData.map((train) => (
      <div className="train-delay-card" key={train.number}>
        <h3>{train.name}</h3>

        <p>
          <strong>Train Number:</strong> {train.number}
        </p>

        <p>
          <strong>Route:</strong> {train.route}
        </p>

        <p>
          <strong>Scheduled Arrival:</strong> {train.scheduled}
        </p>

        <p>
          <strong>Expected Delay:</strong> {train.delay} minutes
        </p>

        <span
          className={
            train.delay === 0
              ? 'train-status on-time'
              : 'train-status delayed'
          }
        >
          {train.status}
        </span>
      </div>
    ))}
  </div>

  <small className="delay-note">
    Note: These are sample train records, not live railway information.
  </small>
</section>

      {/* Dashboard */}
      <section className="dashboard-section" id="dashboard">
        <h2>Live Monitoring Dashboard</h2>
        <p>Overview of the monitoring features.</p>

        <div className="dashboard-container">

          <div className="dashboard-card fog-card">
            <div className="card-icon">🌫️</div>
            <h3>Fog Conditions</h3>
            <p>Select sample fog conditions:</p>

            <select
              value={weatherFog}
              onChange={(e) => {
                setWeatherFog(e.target.value)
                setFogLevel(e.target.value)
              }}
            >
              <option value="low">Low Fog</option>
              <option value="moderate">Moderate Fog</option>
              <option value="dense">Dense Fog</option>
            </select>

            <div className="fog-dashboard-info">
              <p>
                <strong>Visibility:</strong>{' '}
                {fogInformation[weatherFog].visibility}
              </p>
              <p>
                <strong>Estimated Delay:</strong>{' '}
                {fogInformation[weatherFog].delay}
              </p>
              <p>
                <strong>Recommendation:</strong>{' '}
                {fogInformation[weatherFog].recommendation}
              </p>
            </div>

            <span className="card-status">Sample Fog Monitoring</span>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">🚆</div>
            <h3>Train Delays</h3>
            <p>
              Monitor estimated train delays and arrival times.
            </p>
            <span className="card-status">Sample Delay Monitoring</span>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">🔔</div>
            <h3>Connection Alerts</h3>
            <p>
              Identify risky connections and help passengers plan.
            </p>
            <span className="card-status">Risk Alert System</span>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 Fog Mode | Smart Train Connection Alert System</p>
        <p>Built with React.js</p>
      </footer>

    </div>
  )
}

export default App

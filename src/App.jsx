
import { useState } from 'react'
import {
  TrainFront,
  MapPin,
  CloudFog,
  Bell,
  Clock,
  AlertTriangle,
  CheckCircle,
  Search,
  Activity
} from 'lucide-react'
import './App.css'

const trains = [
  {
    number: '12727',
    name: 'Godavari Express',
    from: 'Hyderabad',
    to: 'Visakhapatnam',
    arrival: '06:00 PM',
    delay: 10,
    status: 'Slight Delay'
  },
  {
    number: '12805',
    name: 'Janmabhoomi Express',
    from: 'Visakhapatnam',
    to: 'Secunderabad',
    arrival: '07:30 PM',
    delay: 25,
    status: 'Delayed'
  },
  {
    number: '12740',
    name: 'Garib Rath Express',
    from: 'Visakhapatnam',
    to: 'Secunderabad',
    arrival: '08:15 PM',
    delay: 0,
    status: 'On Time'
  }
]

const fogInformation = {
  low: {
    label: 'Low Fog',
    visibility: '1000 - 2000 metres',
    delay: 5,
    recommendation: 'Low possibility of delays. Continue monitoring your journey.'
  },
  moderate: {
    label: 'Moderate Fog',
    visibility: '500 - 1000 metres',
    delay: 15,
    recommendation: 'Possible train delays. Check journey updates.'
  },
  dense: {
    label: 'Dense Fog',
    visibility: 'Below 500 metres',
    delay: 30,
    recommendation: 'High possibility of train delays. Allow extra connection time.'
  }
}

function App() {
  const [trainNumber, setTrainNumber] = useState('12727')
  const [destination, setDestination] = useState('Vijayawada')
  const [connectingTrain, setConnectingTrain] = useState('12805')
  const [arrivalTime, setArrivalTime] = useState('10:30')
  const [departureTime, setDepartureTime] = useState('11:00')
  const [delay, setDelay] = useState('0')
  const [fogLevel, setFogLevel] = useState('moderate')
  const [weatherFog, setWeatherFog] = useState('moderate')
  const [result, setResult] = useState(null)
  const [searchResult, setSearchResult] = useState(null)
  const [alertHistory, setAlertHistory] = useState([])

  const selectedFog = fogInformation[fogLevel]
  const dashboardFog = fogInformation[weatherFog]

  const handleSearch = () => {
    if (!trainNumber.trim() || !destination.trim()) {
      alert('Please enter train number and destination.')
      return
    }

    setSearchResult({
      trainNumber: trainNumber.trim(),
      destination: destination.trim()
    })
  }

  const calculateRisk = () => {
    if (!arrivalTime || !departureTime) {
      alert('Please enter arrival and departure times.')
      return
    }

    const [arrivalHour, arrivalMinute] = arrivalTime.split(':').map(Number)
    const [departureHour, departureMinute] = departureTime.split(':').map(Number)

    let arrival = arrivalHour * 60 + arrivalMinute
    let departure = departureHour * 60 + departureMinute

    if (departure < arrival) {
      departure += 24 * 60
    }

    const availableMinutes = departure - arrival
    const existingDelay = Math.max(0, Number(delay) || 0)
    const fogDelay = selectedFog.delay
    const totalDelay = existingDelay + fogDelay
    const remainingMinutes = availableMinutes - totalDelay

    let risk
    let message

    if (remainingMinutes < 0) {
      risk = 'MISSED CONNECTION'
      message = 'The estimated delay exceeds your available connection time.'
    } else if (remainingMinutes <= 10) {
      risk = 'HIGH RISK'
      message = 'Very little connection time is available. Be prepared.'
    } else if (remainingMinutes <= 30) {
      risk = 'MODERATE RISK'
      message = 'Your connection is possible, but delays may affect your journey.'
    } else {
      risk = 'SAFE'
      message = 'You have sufficient time for your connecting train.'
    }

    const calculation = {
      risk,
      availableMinutes: remainingMinutes,
      totalDelay,
      arrivalTime,
      departureTime,
      existingDelay,
      fog: selectedFog.label,
      fogDelay,
      message,
      connectingTrain,
      date: new Date().toLocaleString()
    }

    setResult(calculation)
    setAlertHistory(previous => [calculation, ...previous])
  }

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <div className="logo">
          <TrainFront size={25} />
          <span>Fog Mode</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#search">Train Search</a>
          <a href="#calculator">Risk Calculator</a>
          <a href="#delays">Train Delays</a>
          <a href="#history">Alert History</a>
          <a href="#dashboard">Dashboard</a>
        </div>
      </nav>

      {/* Hero */}
      <header id="home" className="hero">
        <div className="hero-content">
          <h1>Smart Train Connection Alert System</h1>
          <p>
            Monitor fog conditions, estimate train delays, and calculate
            the risk of missing connecting trains.
          </p>
          <a href="#calculator" className="hero-button">
            Calculate Connection Risk
          </a>
        </div>
      </header>

      <main className="container">

        {/* Train Search */}
        <section id="search" className="section">
          <h2>Train Search</h2>
          <p className="section-description">
            Enter your journey details.
          </p>

          <div className="form-card">
            <div className="form-group">
              <label className="icon-label">
                <TrainFront size={22} />
                <span>Train Number</span>
              </label>
              <input
                type="text"
                value={trainNumber}
                onChange={e => setTrainNumber(e.target.value)}
                placeholder="Enter train number"
              />
            </div>

            <div className="form-group">
              <label className="icon-label">
                <MapPin size={22} />
                <span>Destination</span>
              </label>
              <input
                type="text"
                value={destination}
                onChange={e => setDestination(e.target.value)}
                placeholder="Enter destination"
              />
            </div>

            <button className="primary-button" onClick={handleSearch}>
              <Search size={18} />
              Search Train
            </button>

            {searchResult && (
              <div className="search-result">
                <h3>Train Search Details</h3>
                <p><strong>Train:</strong> {searchResult.trainNumber}</p>
                <p><strong>Destination:</strong> {searchResult.destination}</p>
                <p className="sample-note">
                  This is sample search information, not live train data.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Connection Risk Calculator */}
        <section id="calculator" className="section">
          <h2>Connection Risk Calculator</h2>
          <p className="section-description">
            Calculate whether you can catch your connecting train.
          </p>

          <div className="form-card">
            <div className="form-group">
              <label>Select First Train</label>
              <select
                value={trainNumber}
                onChange={e => setTrainNumber(e.target.value)}
              >
                {trains.map(train => (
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
                onChange={e => setConnectingTrain(e.target.value)}
                placeholder="Enter connecting train number"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Scheduled Arrival Time</label>
                <input
                  type="time"
                  value={arrivalTime}
                  onChange={e => setArrivalTime(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Connecting Train Departure</label>
                <input
                  type="time"
                  value={departureTime}
                  onChange={e => setDepartureTime(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Expected Train Delay (minutes)</label>
              <input
                type="number"
                min="0"
                value={delay}
                onChange={e => setDelay(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Fog Condition</label>
              <select
                value={fogLevel}
                onChange={e => setFogLevel(e.target.value)}
              >
                <option value="low">Low Fog</option>
                <option value="moderate">Moderate Fog</option>
                <option value="dense">Dense Fog</option>
              </select>
            </div>

            <button className="primary-button" onClick={calculateRisk}>
              <Activity size={18} />
              Calculate Risk
            </button>
          </div>

          {result && (
            <div className="result-card">
              <h3>Connection Analysis</h3>

              <div className={`risk-status ${result.risk.toLowerCase().replaceAll(' ', '-')}`}>
                {result.risk}
              </div>

              <div className="result-stats">
                <div>
                  <strong>{result.availableMinutes}</strong>
                  <span>Available connection minutes</span>
                </div>
                <div>
                  <strong>{result.totalDelay} min</strong>
                  <span>Total estimated delay</span>
                </div>
              </div>

              <div className="result-details">
                <p><strong>Arrival:</strong> {result.arrivalTime}</p>
                <p><strong>Departure:</strong> {result.departureTime}</p>
                <p><strong>Existing train delay:</strong> {result.existingDelay} minutes</p>
                <p><strong>Fog condition:</strong> {result.fog.toLowerCase()}</p>
                <p><strong>Estimated fog delay:</strong> {result.fogDelay} minutes</p>
                <p><strong>Total delay:</strong> {result.totalDelay} minutes</p>
              </div>

              <p className="risk-message">{result.message}</p>

              <div className="connection-alert">
                <AlertTriangle size={22} />
                <div>
                  <h4>Passenger Connection Alert</h4>
                  <p>
                    {result.risk === 'SAFE'
                      ? 'Good news! You have enough time for your connecting train.'
                      : result.risk === 'MISSED CONNECTION'
                        ? 'Warning! Your connection may be missed.'
                        : 'Warning! Hurry to catch your connecting train.'}
                  </p>
                </div>
              </div>

              <p className="sample-note">
                Note: This calculation uses sample fog delay values.
                It is not connected to live railway or weather data.
              </p>
            </div>
          )}
        </section>

        {/* Passenger Alert History */}
        <section id="history" className="section">
          <h2>Passenger Alert History</h2>
          <p className="section-description">
            View your previous connection risk calculations.
          </p>

          {alertHistory.length === 0 ? (
            <div className="empty-state">
              No alerts yet. Calculate your connection risk to see alert history.
            </div>
          ) : (
            <div className="history-list">
              {alertHistory.map((alert, index) => (
                <div className="history-card" key={`${alert.date}-${index}`}>
                  <h3>Connecting Train: {alert.connectingTrain}</h3>
                  <p><strong>Risk:</strong> {alert.risk}</p>
                  <p><strong>Available Time:</strong> {alert.availableMinutes} minutes</p>
                  <p><strong>Fog:</strong> {alert.fog.toLowerCase()}</p>
                  <p><strong>Estimated Delay:</strong> {alert.totalDelay} minutes</p>
                  <p><strong>Date:</strong> {alert.date}</p>
                  <p className="history-message">{alert.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Train Delay Monitoring */}
        <section id="delays" className="section">
          <h2>Train Delay Monitoring</h2>
          <p className="section-description">
            Check estimated train delays and running status.
          </p>

          <div className="train-grid">
            {trains.map(train => (
              <div className="train-card" key={train.number}>
                <TrainFront size={32} className="card-icon" />
                <h3>{train.name}</h3>
                <p><strong>Train Number:</strong> {train.number}</p>
                <p><strong>Route:</strong> {train.from} to {train.to}</p>
                <p><strong>Scheduled Arrival:</strong> {train.arrival}</p>
                <p><strong>Expected Delay:</strong> {train.delay} minutes</p>
                <span className={`train-status ${train.status.toLowerCase().replaceAll(' ', '-')}`}>
                  {train.status}
                </span>
              </div>
            ))}
          </div>

          <p className="sample-note">
            Note: These are sample train records, not live railway information.
          </p>
        </section>

        {/* Live Monitoring Dashboard */}
        <section id="dashboard" className="section">
          <h2>Live Monitoring Dashboard</h2>
          <p className="section-description">
            Overview of the monitoring features.
          </p>

          <div className="dashboard-grid">

            {/* Fog Conditions */}
            <div className="dashboard-card">
              <CloudFog size={40} className="dashboard-icon" />
              <h3>Fog Conditions</h3>
              <p>Select sample fog conditions:</p>

              <div className="fog-options">
                <button
                  className={weatherFog === 'low' ? 'active' : ''}
                  onClick={() => setWeatherFog('low')}
                >
                  Low Fog
                </button>
                <button
                  className={weatherFog === 'moderate' ? 'active' : ''}
                  onClick={() => setWeatherFog('moderate')}
                >
                  Moderate Fog
                </button>
                <button
                  className={weatherFog === 'dense' ? 'active' : ''}
                  onClick={() => setWeatherFog('dense')}
                >
                  Dense Fog
                </button>
              </div>

              <p><strong>Visibility:</strong> {dashboardFog.visibility}</p>
              <p><strong>Estimated Delay:</strong> {dashboardFog.delay} minutes</p>
              <p><strong>Recommendation:</strong> {dashboardFog.recommendation}</p>

              <span className="dashboard-tag">Sample Fog Monitoring</span>
            </div>

            {/* Train Delays */}
            <div className="dashboard-card">
              <TrainFront size={40} className="dashboard-icon" />
              <h3>Train Delays</h3>
              <p>Monitor estimated train delays and arrival times.</p>
              <div className="dashboard-mini-list">
                {trains.map(train => (
                  <p key={train.number}>
                    <strong>{train.number}</strong> – {train.delay} min delay
                  </p>
                ))}
              </div>
              <span className="dashboard-tag">Sample Delay Monitoring</span>
            </div>

            {/* Connection Alerts */}
            <div className="dashboard-card">
              <Bell size={40} className="dashboard-icon" />
              <h3>Connection Alerts</h3>
              <p>Identify risky connections and help passengers plan.</p>
              <div className="dashboard-mini-list">
                <p><strong>Total Alerts:</strong> {alertHistory.length}</p>
                <p>
                  <strong>Latest Risk:</strong>{' '}
                  {alertHistory.length > 0 ? alertHistory[0].risk : 'No alerts'}
                </p>
              </div>
              <span className="dashboard-tag">Risk Alert System</span>
            </div>

          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 Fog Mode | Smart Train Connection Alert System</p>
        <p>Built with React.js</p>
      </footer>

    </div>
  )
}

export default App

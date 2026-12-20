
import { useState, useEffect } from 'react'
import {
  TrainFront,
  MapPin,
  CloudFog,
  Bell,
  AlertTriangle,
  Search,
  Activity
} from 'lucide-react'
import './App.css'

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
  const [trains, setTrains] = useState([])
  const [datasetLoading, setDatasetLoading] = useState(true)
  const [datasetError, setDatasetError] = useState('')

  // Train Search
  const [trainNumber, setTrainNumber] = useState('12727')
  const [destination, setDestination] = useState('Vijayawada')
  const [searchResult, setSearchResult] = useState(null)

  // Automatic Connection Risk Calculator
  const [selectedTrain, setSelectedTrain] = useState('12727')
  const [selectedConnectingTrain, setSelectedConnectingTrain] = useState('12805')
  const [result, setResult] = useState(null)

  // Dashboard and Alert History
  const [weatherFog, setWeatherFog] = useState('moderate')
  const [alertHistory, setAlertHistory] = useState([])

  // Load train dataset from CSV
  useEffect(() => {
    fetch('/dataset/train_data.csv')
      .then(response => {
        if (!response.ok) {
          throw new Error('Dataset file not found')
        }
        return response.text()
      })
      .then(data => {
        const rows = data.trim().split(/\r?\n/)
        const headers = rows[0].split(',').map(header => header.trim())

        const records = rows.slice(1)
          .filter(row => row.trim() !== '')
          .map(row => {
            const values = row.split(',').map(value => value.trim())

            const record = Object.fromEntries(
              headers.map((header, index) => [
                header,
                values[index] || ''
              ])
            )

            return {
              number: record.trainNumber,
              name: record.trainName,
              from: record.source,
              to: record.destination,
              arrival: record.scheduledTime,
              delay: Number(record.delayMinutes) || 0,
              fogLevel: record.fogLevel,
              visibility: record.visibility,
              status: record.status
            }
          })

        setTrains(records)
        setDatasetLoading(false)
      })
      .catch(error => {
        console.error('Dataset loading error:', error)
        setDatasetError(error.message)
        setDatasetLoading(false)
      })
  }, [])

  const dashboardFog = fogInformation[weatherFog]

  // Get selected trains from dataset
  const firstTrain = trains.find(
    train => train.number === selectedTrain
  )

  const connectingTrain = trains.find(
    train => train.number === selectedConnectingTrain
  )

  // Convert time into minutes
  const convertTimeToMinutes = time => {
    if (!time || !time.includes(':')) return null

    const [hours, minutes] = time.split(':').map(Number)

    if (
      Number.isNaN(hours) ||
      Number.isNaN(minutes) ||
      hours < 0 ||
      hours > 23 ||
      minutes < 0 ||
      minutes > 59
    ) {
      return null
    }

    return hours * 60 + minutes
  }

  // Train Search
  const handleSearch = () => {
    if (!trainNumber.trim() || !destination.trim()) {
      alert('Please enter train number and destination.')
      return
    }

    const foundTrain = trains.find(
      train => train.number === trainNumber.trim()
    )

    setSearchResult({
      trainNumber: trainNumber.trim(),
      destination: destination.trim(),
      train: foundTrain
    })
  }

  // Automatic Connection Risk Calculation
  const calculateRisk = () => {
    if (!firstTrain || !connectingTrain) {
      alert('Please select both trains.')
      return
    }

    if (firstTrain.number === connectingTrain.number) {
      alert('Please select two different trains.')
      return
    }

    // Check whether the connecting train starts
    // from the first train's destination
    if (
      firstTrain.to.toLowerCase() !==
      connectingTrain.from.toLowerCase()
    ) {
      alert(
        'The connecting train does not start from the first train destination. Please select a suitable connecting train.'
      )
      return
    }

    const arrival = convertTimeToMinutes(firstTrain.arrival)

    if (arrival === null) {
      alert('Invalid arrival time in the dataset.')
      return
    }

    // Get fog information from the first train
    const fogKey = (firstTrain.fogLevel || 'moderate').toLowerCase()
    const selectedFog = fogInformation[fogKey] || fogInformation.moderate

    // Get recorded delay from dataset
    const existingDelay = Math.max(0, firstTrain.delay)
    const fogDelay = selectedFog.delay
    const totalDelay = existingDelay + fogDelay

    // Calculate remaining connection time
    const calculateRemainingTime = train => {
      const departure = convertTimeToMinutes(train.arrival)

      if (departure === null) return null

      let available = departure - arrival

      // Assume next day if departure time is earlier
      if (available < 0) {
        available += 24 * 60
      }

      return {
        originalAvailable: available,
        remaining: available - totalDelay
      }
    }

    // Determine connection risk
    const getRisk = remaining => {
      if (remaining < 0) return 'MISSED CONNECTION'
      if (remaining <= 10) return 'HIGH RISK'
      if (remaining <= 30) return 'MODERATE RISK'
      return 'SAFE'
    }

    const connectionTime = calculateRemainingTime(connectingTrain)

    if (!connectionTime) {
      alert('Invalid connecting train time in the dataset.')
      return
    }

    const remainingMinutes = connectionTime.remaining
    const risk = getRisk(remainingMinutes)

    let message

    if (risk === 'MISSED CONNECTION') {
      message = 'The estimated delay exceeds your available connection time.'
    } else if (risk === 'HIGH RISK') {
      message = 'Very little connection time is available. Be prepared.'
    } else if (risk === 'MODERATE RISK') {
      message = 'Your connection is possible, but delays may affect your journey.'
    } else {
      message = 'You have sufficient time for your connecting train.'
    }

    // Find alternative trains from the first train's destination
    const alternatives = trains
      .filter(train =>
        train.number !== firstTrain.number &&
        train.number !== connectingTrain.number &&
        train.from.toLowerCase() === firstTrain.to.toLowerCase()
      )
      .map(train => {
        const connection = calculateRemainingTime(train)

        if (!connection) return null

        return {
          ...train,
          originalAvailableMinutes: connection.originalAvailable,
          remainingMinutes: connection.remaining,
          risk: getRisk(connection.remaining)
        }
      })
      .filter(train => train !== null)
      .sort((a, b) => b.remainingMinutes - a.remainingMinutes)

    const calculation = {
      risk,
      availableMinutes: remainingMinutes,
      originalAvailableMinutes: connectionTime.originalAvailable,
      totalDelay,
      arrivalTime: firstTrain.arrival,
      departureTime: connectingTrain.arrival,
      existingDelay,
      fog: selectedFog.label,
      fogDelay,
      message,
      firstTrainNumber: firstTrain.number,
      firstTrainName: firstTrain.name,
      connectingTrain: connectingTrain.number,
      connectingTrainName: connectingTrain.name,
      alternatives,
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
                <p><strong>Destination entered:</strong> {searchResult.destination}</p>

                {searchResult.train ? (
                  <>
                    <p><strong>Train Name:</strong> {searchResult.train.name}</p>
                    <p><strong>Route:</strong> {searchResult.train.from} to {searchResult.train.to}</p>
                    <p><strong>Scheduled Time:</strong> {searchResult.train.arrival}</p>
                    <p><strong>Delay:</strong> {searchResult.train.delay} minutes</p>
                    <p><strong>Fog Level:</strong> {searchResult.train.fogLevel}</p>
                    <p><strong>Visibility:</strong> {searchResult.train.visibility} metres</p>
                    <p><strong>Status:</strong> {searchResult.train.status}</p>
                  </>
                ) : (
                  <p>Train number not found in the sample dataset.</p>
                )}

                <p className="sample-note">
                  Dataset-based information, not live train data.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Automatic Connection Risk Calculator */}
        <section id="calculator" className="section">
          <h2>Automatic Connection Risk Calculator</h2>

          <p className="section-description">
            Select two trains. Delay and fog information will be
            automatically retrieved from the dataset.
          </p>

          <div className="form-card">

            {datasetLoading ? (
              <p>Loading train dataset...</p>
            ) : datasetError ? (
              <p className="sample-note">
                Unable to load dataset: {datasetError}
              </p>
            ) : (
              <>
                <div className="form-group">
                  <label>Select First Train</label>

                  <select
                    value={selectedTrain}
                    onChange={e => {
                      setSelectedTrain(e.target.value)
                      setResult(null)
                    }}
                  >
                    {trains.map((train, index) => (
                      <option
                        key={`${train.number}-${index}`}
                        value={train.number}
                      >
                        {train.number} - {train.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Select Connecting Train</label>

                  <select
                    value={selectedConnectingTrain}
                    onChange={e => {
                      setSelectedConnectingTrain(e.target.value)
                      setResult(null)
                    }}
                  >
                    {trains.map((train, index) => (
                      <option
                        key={`${train.number}-${index}`}
                        value={train.number}
                      >
                        {train.number} - {train.name}
                      </option>
                    ))}
                  </select>
                </div>

                {firstTrain && connectingTrain && (
                  <div className="search-result">
                    <h3>Automatically Retrieved Information</h3>

                    <p><strong>First Train:</strong> {firstTrain.name} ({firstTrain.number})</p>
                    <p><strong>Scheduled Arrival:</strong> {firstTrain.arrival}</p>
                    <p><strong>Recorded Delay:</strong> {firstTrain.delay} minutes</p>
                    <p><strong>Fog Level:</strong> {firstTrain.fogLevel}</p>
                    <p><strong>Visibility:</strong> {firstTrain.visibility} metres</p>

                    <hr />

                    <p><strong>Connecting Train:</strong> {connectingTrain.name} ({connectingTrain.number})</p>
                    <p><strong>Route:</strong> {connectingTrain.from} to {connectingTrain.to}</p>
                    <p><strong>Scheduled Departure:</strong> {connectingTrain.arrival}</p>

                    <p className="sample-note">
                      Information is retrieved automatically from the CSV dataset.
                    </p>
                  </div>
                )}

                <button
                  className="primary-button"
                  onClick={calculateRisk}
                  disabled={!firstTrain || !connectingTrain}
                >
                  <Activity size={18} />
                  Calculate Connection Risk
                </button>
              </>
            )}
          </div>

          {/* Connection Analysis */}
          {result && (
            <div className="result-card">
              <h3>Connection Analysis</h3>

              <div className={`risk-status ${result.risk.toLowerCase().replaceAll(' ', '-')}`}>
                {result.risk}
              </div>

              <div className="result-stats">
                <div>
                  <strong>{result.availableMinutes}</strong>
                  <span>Remaining connection minutes</span>
                </div>

                <div>
                  <strong>{result.totalDelay} min</strong>
                  <span>Total estimated delay</span>
                </div>
              </div>

              <div className="result-details">
                <p><strong>First Train:</strong> {result.firstTrainName} ({result.firstTrainNumber})</p>
                <p><strong>Connecting Train:</strong> {result.connectingTrainName} ({result.connectingTrain})</p>
                <p><strong>Scheduled Arrival:</strong> {result.arrivalTime}</p>
                <p><strong>Connecting Departure:</strong> {result.departureTime}</p>
                <p><strong>Original Connection Time:</strong> {result.originalAvailableMinutes} minutes</p>
                <p><strong>Recorded Train Delay:</strong> {result.existingDelay} minutes</p>
                <p><strong>Fog Condition:</strong> {result.fog}</p>
                <p><strong>Estimated Fog Delay:</strong> {result.fogDelay} minutes</p>
                <p><strong>Total Estimated Delay:</strong> {result.totalDelay} minutes</p>
                <p><strong>Remaining Connection Time:</strong> {result.availableMinutes} minutes</p>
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
                Note: This calculation uses illustrative dataset records
                and estimated fog delays. It is not connected to live
                railway or weather data.
              </p>

              {/* Smart Train Connection Suggestions */}
              <div className="search-result">
                <h3>Smart Train Connection Suggestions</h3>

                {result.alternatives.length === 0 ? (
                  <p>
                    No alternative connecting trains were found in the
                    dataset for this route.
                  </p>
                ) : (
                  <>
                    <p>
                      Alternative trains departing from {firstTrain?.to}:
                    </p>

                    {result.alternatives.map((train, index) => (
                      <div
                        className="history-card"
                        key={`${train.number}-${index}`}
                      >
                        <h4>
                          <TrainFront size={18} /> {train.name}
                        </h4>

                        <p><strong>Train Number:</strong> {train.number}</p>
                        <p><strong>Route:</strong> {train.from} to {train.to}</p>
                        <p><strong>Scheduled Departure:</strong> {train.arrival}</p>
                        <p><strong>Recorded Delay:</strong> {train.delay} minutes</p>
                        <p><strong>Fog Level:</strong> {train.fogLevel}</p>

                        <p>
                          <strong>Remaining Connection Time:</strong>{' '}
                          {train.remainingMinutes} minutes
                        </p>

                        <p>
                          <strong>Connection Risk:</strong> {train.risk}
                        </p>

                        <button
                          className="primary-button"
                          onClick={() => {
                            setSelectedConnectingTrain(train.number)
                            setResult(null)

                            document.getElementById('calculator')?.scrollIntoView({
                              behavior: 'smooth'
                            })
                          }}
                        >
                          Select This Train
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </div>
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
                  <h3>
                    {alert.firstTrainNumber} to {alert.connectingTrain}
                  </h3>

                  <p><strong>First Train:</strong> {alert.firstTrainName}</p>
                  <p><strong>Connecting Train:</strong> {alert.connectingTrainName}</p>
                  <p><strong>Risk:</strong> {alert.risk}</p>
                  <p><strong>Available Time:</strong> {alert.availableMinutes} minutes</p>
                  <p><strong>Fog:</strong> {alert.fog}</p>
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
            Check train delays using the CSV dataset.
          </p>

          {datasetLoading ? (
            <p>Loading train dataset...</p>
          ) : datasetError ? (
            <p className="sample-note">
              Unable to load dataset: {datasetError}
            </p>
          ) : (
            <>
              <p><strong>Total dataset records:</strong> {trains.length}</p>

              <div className="train-grid">
                {trains.map((train, index) => (
                  <div className="train-card" key={`${train.number}-${index}`}>
                    <TrainFront size={32} className="card-icon" />

                    <h3>{train.name}</h3>

                    <p><strong>Train Number:</strong> {train.number}</p>
                    <p><strong>Route:</strong> {train.from} to {train.to}</p>
                    <p><strong>Scheduled Time:</strong> {train.arrival}</p>
                    <p><strong>Expected Delay:</strong> {train.delay} minutes</p>
                    <p><strong>Fog Level:</strong> {train.fogLevel}</p>
                    <p><strong>Visibility:</strong> {train.visibility} metres</p>

                    <span className={`train-status ${train.status.toLowerCase().replaceAll(' ', '-')}`}>
                      {train.status}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          <p className="sample-note">
            Note: These are illustrative CSV dataset records,
            not live railway information.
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

              {datasetLoading ? (
                <p>Loading dataset...</p>
              ) : datasetError ? (
                <p>Dataset unavailable.</p>
              ) : (
                <div className="dashboard-mini-list">
                  {trains.map((train, index) => (
                    <p key={`${train.number}-${index}`}>
                      <strong>{train.number}</strong> – {train.delay} min delay
                    </p>
                  ))}
                </div>
              )}

              <span className="dashboard-tag">CSV Dataset Monitoring</span>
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
                  {alertHistory.length > 0
                    ? alertHistory[0].risk
                    : 'No alerts'}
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

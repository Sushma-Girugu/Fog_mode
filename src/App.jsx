
import { useState } from 'react'
import './App.css'

import Navbar from './components/Navbar'
import JourneyForm from './components/JourneyForm'
import RiskCard from './components/RiskCard'
import AlternativeTrain from './components/AlternativeTrain'
import JourneySummary from './components/JourneySummary'

function App() {
  const [risk, setRisk] = useState(null)
  const [trains, setTrains] = useState([])
  const [journeyDetails, setJourneyDetails] = useState(null)

  const checkRisk = (journey) => {
    // Store journey details
    setJourneyDetails(journey)

    // Convert arrival and departure times into minutes
    const arrival = journey.arrivalTime.split(':').map(Number)
    const departure = journey.departureTime.split(':').map(Number)

    const arrivalMinutes = arrival[0] * 60 + arrival[1]
    const departureMinutes = departure[0] * 60 + departure[1]

    let availableMinutes = departureMinutes - arrivalMinutes

    // Handle connection on the next day
    if (availableMinutes < 0) {
      availableMinutes += 24 * 60
    }

    // Calculate remaining connection time
    const delay = journey.expectedDelay
    const transferTime = journey.transferTime

    const remainingBuffer =
      availableMinutes - delay - transferTime

    // Classify connection risk
    let level
    let message

    if (remainingBuffer < 10) {
      level = 'High'
      message =
        'Your connection is at high risk. Consider an alternative train.'
    } else if (remainingBuffer < 30) {
      level = 'Medium'
      message =
        'Your connection is possible, but delays may cause problems.'
    } else {
      level = 'Low'
      message =
        'You have sufficient time for your connection.'
    }

    // Update risk information
    setRisk({
      level,
      message,
      availableMinutes,
      remainingBuffer,
      delay,
      transferTime
    })

    // Sample alternative trains for demonstration
    setTrains([
      {
        name: 'Alternative Express (Sample)',
        departure: '18:30',
        arrival: '21:00'
      },
      {
        name: 'Alternative Superfast (Sample)',
        departure: '19:15',
        arrival: '21:45'
      }
    ])
  }

  return (
    <>
      <Navbar />

      <main className="dashboard" id="dashboard">

        <header className="hero">
          <p className="eyebrow">
            SMART RAILWAY CONNECTION MONITOR
          </p>

          <h1>
            Never Miss Your <span>Connection.</span>
          </h1>

          <p>
            Monitor train connections and identify risky transfers
            before it's too late.
          </p>
        </header>

        <div className="dashboard-grid">

          <section id="journey">
            <JourneyForm onCheck={checkRisk} />
          </section>

          <section>
            <JourneySummary journey={journeyDetails} />

            <RiskCard risk={risk} />

            <AlternativeTrain trains={trains} />
          </section>

        </div>
      </main>
    </>
  )
}

export default App

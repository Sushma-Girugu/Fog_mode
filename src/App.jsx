
import { useState } from 'react'
import './App.css'

import Navbar from './components/Navbar'
import JourneyForm from './components/JourneyForm'
import RiskCard from './components/RiskCard'
import AlternativeTrain from './components/AlternativeTrain'

function App() {
  const [risk, setRisk] = useState(null)
  const [trains, setTrains] = useState([])

  const checkRisk = (journey) => {
    const arrival = journey.arrivalTime.split(':').map(Number)
    const departure = journey.departureTime.split(':').map(Number)

    let arrivalMinutes = arrival[0] * 60 + arrival[1]
    let departureMinutes = departure[0] * 60 + departure[1]

    let availableMinutes = departureMinutes - arrivalMinutes

    if (availableMinutes < 0) {
      availableMinutes += 24 * 60
    }

    let level
    let message

    if (availableMinutes < 30) {
      level = 'High'
      message = 'Very little time to catch your connecting train!'
    } else if (availableMinutes < 60) {
      level = 'Medium'
      message = 'Your connection is possible, but delays may cause problems.'
    } else {
      level = 'Low'
      message = 'You have sufficient time for your connection.'
    }

    setRisk({
      level,
      message,
      availableMinutes
    })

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
          <p className="eyebrow">SMART RAILWAY CONNECTION MONITOR</p>
          <h1>Never Miss Your <span>Connection.</span></h1>
          <p>Monitor train connections and identify risky transfers before it's too late.</p>
        </header>

        <div className="dashboard-grid">
          <section id="journey">
            <JourneyForm onCheck={checkRisk} />
          </section>

          <section>
            <RiskCard risk={risk} />
            <AlternativeTrain trains={trains} />
          </section>
        </div>
      </main>
    </>
  )
}

export default App

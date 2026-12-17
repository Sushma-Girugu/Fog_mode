
function Navbar() {
  return (
    <nav className="navbar">
      <div className="logo">Fog<span>Mode</span></div>

      <div className="nav-links">
        <a href="#dashboard">Dashboard</a>
        <a href="#journey">Plan Journey</a>
        <a href="#alerts">Alerts</a>
      </div>

      <div className="status">
        <span className="status-dot"></span>
        System Active
      </div>
    </nav>
  )
}

export default Navbar

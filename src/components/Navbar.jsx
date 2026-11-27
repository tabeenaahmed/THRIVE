
import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <strong>THRIVE</strong>
        <span>SMALL STEPS. BIG PROGRESS.</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/tasks">Tasks</Link>
        <Link to="/goals">Goals</Link>
        <Link to="/habits">Habits</Link>
        <Link to="/progress">Progress</Link>
      </div>

      <button className="profile-button">T</button>
    </nav>
  );
}

export default Navbar;

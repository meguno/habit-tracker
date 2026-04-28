import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Navigation.css';

function Navigation({ user, logout }) {
  return (
    <nav className="navigation">
      <div className="nav-brand">
        <Link to="/">📊 Habit Tracker</Link>
      </div>
      <div className="nav-right">
        {user && <span className="user-welcome">👤 {user.username}</span>}
        <button onClick={logout} className="btn-logout">Logout</button>
      </div>
    </nav>
  );
}

export default Navigation;
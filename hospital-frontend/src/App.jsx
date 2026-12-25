import { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation
} from 'react-router-dom';

import './App.css';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';

function Sidebar({ onLogout }) {
  const location = useLocation();

  const isActive = (path) =>
    location.pathname === path ? 'active' : '';

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">✚</div>
        <div>
          <h2>CarePlus</h2>
          <span>HOSPITAL MANAGEMENT</span>
        </div>
      </div>

      <p className="nav-heading">MAIN MENU</p>

      <nav>
        <Link to="/" className={isActive('/')}>
          <span className="nav-icon">▦</span>
          Dashboard
        </Link>
        <Link to="/patients" className={isActive('/patients')}>
          <span className="nav-icon">♙</span>
          Patients
        </Link>
        <Link to="/doctors" className={isActive('/doctors')}>
          <span className="nav-icon">✚</span>
          Doctors
        </Link>
        <Link to="/appointments" className={isActive('/appointments')}>
          <span className="nav-icon">▣</span>
          Appointments
        </Link>
      </nav>

      <div className="sidebar-bottom">
        <div className="admin-profile">
          <div className="admin-avatar">S</div>
          <div>
            <h4>Sachin</h4>
            <p>Hospital Admin</p>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
}

function App() {
  const [loggedIn, setLoggedIn] = useState(
    sessionStorage.getItem('loggedIn') === 'true'
  );

  const login = () => {
    sessionStorage.setItem('loggedIn', 'true');
    setLoggedIn(true);
  };

  const logout = () => {
    sessionStorage.removeItem('loggedIn');
    setLoggedIn(false);
  };

  return (
    <BrowserRouter>
      {!loggedIn ? (
        <Routes>
          <Route path="/login" element={<Login onLogin={login} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        <div className="app">
          <Sidebar onLogout={logout} />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/patients" element={<Patients />} />
              <Route path="/doctors" element={<Doctors />} />
              <Route path="/appointments" element={<Appointments />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
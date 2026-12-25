import { useState } from 'react';

// Demo credentials only. Anyone can read these in the browser.
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (username.trim() === ADMIN_USER && password === ADMIN_PASS) {
      onLogin();
    } else {
      setError('Wrong username or password');
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="brand-icon login-icon">✚</div>
        <h1>CarePlus</h1>
        <p>Sign in to the admin panel</p>

        {error && <div className="management-error">{error}</div>}

        <div className="form-field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type={show ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <label className="show-password">
          <input type="checkbox" checked={show} onChange={() => setShow(!show)} />
          Show password
        </label>

        <button type="submit" className="management-btn primary">
          Sign in
        </button>
      </form>
    </div>
  );
}

export default Login;
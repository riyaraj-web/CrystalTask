import { useState, useEffect } from 'react';
import { findUser, DEMO_PASSWORD, MANAGER, EMPLOYEES } from './users.js';
import Manager from './Manager.jsx';
import Employee from './Employee.jsx';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showDemo, setShowDemo] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const user = findUser(username.toLowerCase().trim());
    
    if (!user) {
      setError('Username not found');
      return;
    }

    if (password !== DEMO_PASSWORD) {
      setError('Incorrect password');
      return;
    }

    onLogin(user);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo login-logo"></div>
          <h1>Crystal People</h1>
          <p style={{ color: 'var(--muted)', marginTop: 'var(--space-sm)' }}>
            Monthly performance check-ins
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username" className="form-label">Username</label>
            <input
              id="username"
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 'var(--space-md)' }}>
            Sign in
          </button>
        </form>

        <div className="demo-accounts">
          <button 
            type="button" 
            className="demo-toggle" 
            onClick={() => setShowDemo(!showDemo)}
          >
            {showDemo ? 'Hide' : 'Show'} demo accounts
          </button>
          
          {showDemo && (
            <div className="demo-list">
              <div><strong>Manager:</strong> neha</div>
              <div><strong>Employees:</strong> {EMPLOYEES.map(e => e.username).join(', ')}</div>
              <div style={{ marginTop: 'var(--space-sm)' }}><strong>Password:</strong> crystal</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);

  // Check for existing session
  useEffect(() => {
    const stored = localStorage.getItem('crystal_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {
        localStorage.removeItem('crystal_user');
      }
    }
  }, []);

  const handleLogin = (user) => {
    localStorage.setItem('crystal_user', JSON.stringify(user));
    setUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('crystal_user');
    setUser(null);
  };

  if (!user) {
    return (
      <div className="app-container">
        <Login onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-left">
          <div className="logo"></div>
          <span className="header-title">Crystal People</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <span className="header-user">{user.name}</span>
          <button onClick={handleLogout} className="btn btn-ghost">
            Sign out
          </button>
        </div>
      </header>

      {user.id === MANAGER.id ? (
        <Manager manager={user} />
      ) : (
        <Employee employee={user} />
      )}
    </div>
  );
}

export default App;

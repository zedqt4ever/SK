import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import YouthList from './components/YouthList';
import YouthForm from './components/YouthForm';
import PrivateRoute from './components/PrivateRoute';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';

function App() {
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="App">
      {user && (
        <nav style={styles.nav}>
          <div style={styles.brand}>SK Database</div>
          <div style={styles.links}>
             <Link to="/dashboard" style={styles.link}>Dashboard</Link>
             <Link to="/list" style={styles.link}>Youth List</Link>
             <button onClick={logout} style={styles.logoutBtn}>Logout</button>
          </div>
        </nav>
      )}
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
        <Route path="/list" element={
          <PrivateRoute>
            <YouthList />
          </PrivateRoute>
        } />
        <Route path="/add" element={
          <PrivateRoute>
            <YouthForm />
          </PrivateRoute>
        } />
        <Route path="/edit/:id" element={
          <PrivateRoute>
            <YouthForm />
          </PrivateRoute>
        } />
      </Routes>
    </div>
  );
}

const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: '#343a40', color: 'white' },
  brand: { fontSize: '1.2rem', fontWeight: 'bold' },
  links: { display: 'flex', gap: '15px', alignItems: 'center' },
  link: { color: '#f8f9fa', textDecoration: 'none' },
  logoutBtn: { backgroundColor: 'transparent', border: '1px solid #f8f9fa', color: '#f8f9fa', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }
};

export default App;

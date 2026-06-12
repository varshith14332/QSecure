import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import { Login } from './pages/Login';
import MySessions from './pages/MySessions';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import { Navbar } from './components/Navbar';
import { subscribeToAuthChanges } from './services/auth';
import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (u) => {
      setUser(u);
      if (u) {
        const token = await u.getIdToken();
        localStorage.setItem("token", token);
      } else {
        localStorage.removeItem("token");
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div className="text-center p-10">Initializing Quantum Core...</div>;

  return (
    <Router>
      <Navbar />
      <div className={user ? "pt-20 pb-10 px-4 min-h-screen" : ""}>
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/" element={user ? <Home /> : <Navigate to="/login" />} />
          <Route path="/sessions" element={user ? <MySessions /> : <Navigate to="/login" />} />
          <Route path="/analytics" element={user ? <AnalyticsDashboard /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

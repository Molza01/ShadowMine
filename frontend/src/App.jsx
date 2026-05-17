import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';

import DashboardLayout from './components/layout/DashboardLayout.jsx';
import Landing       from './pages/Landing.jsx';
import Dashboard     from './pages/Dashboard.jsx';
import Game          from './pages/Game.jsx';
import Profile       from './pages/Profile.jsx';
import Leaderboard   from './pages/Leaderboard.jsx';
import Achievements  from './pages/Achievements.jsx';
import Missions      from './pages/Missions.jsx';
import Referrals     from './pages/Referrals.jsx';
import Analytics     from './pages/Analytics.jsx';

function Protected({ children }) {
  const { user, token } = useAuth();
  if (!token || !user) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route element={<Protected><DashboardLayout /></Protected>}>
        <Route path="/dashboard"    element={<Dashboard />} />
        <Route path="/game"         element={<Game />} />
        <Route path="/profile"      element={<Profile />} />
        <Route path="/leaderboard"  element={<Leaderboard />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/missions"     element={<Missions />} />
        <Route path="/referrals"    element={<Referrals />} />
        <Route path="/analytics"    element={<Analytics />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

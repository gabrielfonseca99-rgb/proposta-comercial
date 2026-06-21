
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminHome from './pages/AdminHome';
import ConsultantDashboard from './pages/ConsultantDashboard';
import UserManagement from './pages/UserManagement';
import ProposalsList from './pages/ProposalsList';
import ActivityDashboard from './pages/ActivityDashboard';
import DirectorDashboard from './pages/DirectorDashboard';
import SlidesManager from './pages/SlidesManager';
import { User, UserRole } from './types';
import { AppLayout } from './components/AppLayout';

interface ProtectedRouteProps {
  user: User | null;
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ user, allowedRoles, children }) => {
  if (!user) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />; 
  return <AppLayout user={user} onLogout={() => { localStorage.removeItem('gioppo_user_session'); window.location.reload(); }}>{children}</AppLayout>;
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  useEffect(() => {
    const storedSession = localStorage.getItem('gioppo_user_session');
    if (storedSession) {
      try {
        const parsedUser = JSON.parse(storedSession);
        setUser(parsedUser);
      } catch (e) {
        localStorage.removeItem('gioppo_user_session');
      }
    }
    setIsAuthChecking(false);
  }, []);

  if (isAuthChecking) return null;

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={!user ? <LoginPage onLogin={setUser} /> : <Navigate to={(user.role === UserRole.ADMIN || user.role === UserRole.DEVELOPER) ? "/admin/dashboard" : user.role === 'DIRETOR' ? "/director" : "/activity"} />} />
        
        <Route path="/director" element={<ProtectedRoute user={user} allowedRoles={['DIRETOR' as any]}><DirectorDashboard user={user!} /></ProtectedRoute>} />
        
        <Route path="/admin" element={<ProtectedRoute user={user} allowedRoles={[UserRole.ADMIN, UserRole.DEVELOPER]}><AdminDashboard user={user!} /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute user={user} allowedRoles={[UserRole.ADMIN, UserRole.DEVELOPER]}><AdminHome user={user!} /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute user={user} allowedRoles={[UserRole.ADMIN, UserRole.DEVELOPER, 'DIRETOR' as any]}><UserManagement currentUser={user!} /></ProtectedRoute>} />
        <Route path="/admin/slides" element={<ProtectedRoute user={user} allowedRoles={[UserRole.ADMIN, UserRole.DEVELOPER]}><SlidesManager /></ProtectedRoute>} />
        
        <Route path="/activity" element={<ProtectedRoute user={user}><ActivityDashboard user={user!} /></ProtectedRoute>} />
        
        <Route path="/consultant" element={<ProtectedRoute user={user}><ConsultantDashboard user={user!} /></ProtectedRoute>} />
      </Routes>
    </HashRouter>
  );
};

export default App;


import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminHome from './pages/AdminHome';
import ConsultantDashboard from './pages/ConsultantDashboard';
import UserManagement from './pages/UserManagement';
import ProposalsList from './pages/ProposalsList';
import RawLayout from './pages/RawLayout';
import { User, UserRole } from './types';
import { LogOut, FileInput, Users, Menu, X, FileText, Layout as LayoutIcon, LayoutDashboard, Settings } from 'lucide-react';
import { ASSETS_BASE_URL } from './constants';

interface ProtectedRouteProps {
  user: User | null;
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ user, allowedRoles, children }) => {
  if (!user) {
    return <Navigate to="/" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />; 
  }
  return <>{children}</>;
};

const NavBar = ({ user, onLogout }: { user: User, onLogout: () => void }) => {
  const location = useLocation();
  const isAdminOrDev = user.role === UserRole.ADMIN || user.role === UserRole.DEVELOPER;
  const isDev = user.role === UserRole.DEVELOPER;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMenu = () => setIsMobileMenuOpen(false);

  const isActive = (path: string) => location.pathname === path;

  // Helper de estilo para ícones de menu
  const getIconClass = (path: string) => `p-2 rounded-lg transition-all ${isActive(path) ? 'bg-bordeaux-100 text-bordeaux-800 shadow-sm ring-1 ring-bordeaux-200' : 'text-stone-500 hover:bg-stone-100 hover:text-stone-700'}`;

  return (
    <nav className="bg-white border-b border-stone-200 sticky top-0 z-50 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <img 
                src={`${ASSETS_BASE_URL}logo.png`} 
                alt="Gioppo & Conti" 
                className="h-10 w-auto object-contain"
              />
            </div>

            <div className="hidden md:flex items-center space-x-3">
              {isAdminOrDev && (
                <>
                  <Link 
                    to="/admin/dashboard" 
                    className={getIconClass('/admin/dashboard')}
                    title="Dashboard Gerencial (KPIs)"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                  </Link>

                  <Link 
                    to="/admin/users" 
                    className={getIconClass('/admin/users')}
                    title="Gestão de Usuários"
                  >
                    <Users className="w-5 h-5" />
                  </Link>

                  <Link 
                    to="/admin" 
                    className={getIconClass('/admin')}
                    title="Configurações de Preços"
                  >
                    <Settings className="w-5 h-5" />
                  </Link>
                  
                  {/* Divisor Visual */}
                  <div className="h-6 w-px bg-stone-300 mx-1"></div>
                </>
              )}
               
               <Link 
                  to="/consultant" 
                  className={`inline-flex items-center px-3 py-2 text-sm font-medium transition-colors rounded-lg ${isActive('/consultant') ? 'bg-stone-100 text-bordeaux-800' : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'}`}
                >
                  <FileInput className="w-4 h-4 mr-2" />
                  Nova Proposta
                </Link>
                
                <Link 
                  to="/proposals" 
                  className={`inline-flex items-center px-3 py-2 text-sm font-medium transition-colors rounded-lg ${isActive('/proposals') ? 'bg-stone-100 text-bordeaux-800' : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'}`}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Histórico
                </Link>

                {isDev && (
                  <Link 
                    to="/layout" 
                    className={getIconClass('/layout')}
                    title="Debug Layout"
                  >
                    <LayoutIcon className="w-5 h-5" />
                  </Link>
                )}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <span className="text-sm text-stone-600">Olá, <strong>{user.name}</strong></span>
            <button 
              onClick={onLogout}
              className="p-2 rounded-full text-stone-400 hover:text-bordeaux-700 hover:bg-stone-100 transition-colors"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center md:hidden">
            <button onClick={toggleMenu} className="p-2 rounded-md text-stone-500 hover:text-stone-700 hover:bg-stone-100">
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-white border-b border-stone-200 shadow-lg z-40">
          <div className="px-2 pt-2 pb-3 space-y-1">
             {isAdminOrDev && (
                <>
                  <Link to="/admin/dashboard" onClick={closeMenu} className="flex items-center gap-2 px-3 py-3 rounded-md text-base font-medium hover:bg-stone-50">
                    <LayoutDashboard className="w-5 h-5"/> Dashboard
                  </Link>
                  <Link to="/admin/users" onClick={closeMenu} className="flex items-center gap-2 px-3 py-3 rounded-md text-base font-medium hover:bg-stone-50">
                    <Users className="w-5 h-5"/> Usuários
                  </Link>
                  <Link to="/admin" onClick={closeMenu} className="flex items-center gap-2 px-3 py-3 rounded-md text-base font-medium hover:bg-stone-50">
                    <Settings className="w-5 h-5"/> Configurações
                  </Link>
                  <div className="border-t border-stone-100 my-2"></div>
                </>
              )}
              <Link to="/consultant" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium hover:bg-stone-50">Nova Proposta</Link>
              <Link to="/proposals" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium hover:bg-stone-50">Histórico</Link>
              {isDev && <Link to="/layout" onClick={closeMenu} className="block px-3 py-3 rounded-md text-base font-medium">Layout</Link>}
              <button onClick={() => { closeMenu(); onLogout(); }} className="w-full text-left block px-3 py-3 rounded-md text-base font-medium text-red-600 hover:bg-red-50">Sair</button>
          </div>
        </div>
      )}
    </nav>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  // Logout centralizado
  const handleLogout = () => {
    localStorage.removeItem('gioppo_user_session');
    setUser(null);
  };

  useEffect(() => {
    // 1. Restaura sessão local (UI State)
    const storedSession = localStorage.getItem('gioppo_user_session');
    if (storedSession) {
      try {
        const parsedUser = JSON.parse(storedSession);
        setUser(parsedUser);
      } catch (e) {
        console.error("Erro ao restaurar sessão", e);
        localStorage.removeItem('gioppo_user_session');
      }
    }

    setIsAuthChecking(false);
  }, []);

  if (isAuthChecking) {
    return null;
  }

  return (
    <HashRouter>
      {user && <NavBar user={user} onLogout={handleLogout} />}
      <Routes>
        <Route path="/" element={!user ? <LoginPage onLogin={setUser} /> : <Navigate to={(user.role === UserRole.ADMIN || user.role === UserRole.DEVELOPER) ? "/admin/dashboard" : "/consultant"} />} />
        
        <Route path="/admin" element={<ProtectedRoute user={user} allowedRoles={[UserRole.ADMIN, UserRole.DEVELOPER]}><AdminDashboard user={user!} /></ProtectedRoute>} />
        
        <Route path="/admin/dashboard" element={<ProtectedRoute user={user} allowedRoles={[UserRole.ADMIN, UserRole.DEVELOPER]}><AdminHome /></ProtectedRoute>} />
        
        <Route path="/admin/users" element={<ProtectedRoute user={user} allowedRoles={[UserRole.ADMIN, UserRole.DEVELOPER]}><UserManagement currentUser={user!} /></ProtectedRoute>} />
        
        <Route path="/consultant" element={<ProtectedRoute user={user}><ConsultantDashboard user={user!} /></ProtectedRoute>} />
        <Route path="/proposals" element={<ProtectedRoute user={user}><ProposalsList user={user!} /></ProtectedRoute>} />
        <Route path="/layout" element={<ProtectedRoute user={user} allowedRoles={[UserRole.DEVELOPER]}><RawLayout /></ProtectedRoute>} />
      </Routes>
    </HashRouter>
  );
};

export default App;

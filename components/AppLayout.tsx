import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, UserRole, SavedProposal } from '../types';
import { LayoutDashboard, Activity, FileInput, Settings, Users, Layout as LayoutIcon, LogOut, Sun, Moon, Bell, BellOff, ArrowRight, Camera, X, LayoutTemplate } from 'lucide-react';
import { ASSETS_BASE_URL } from '../constants';
import { getProposals } from '../services/proposalService';
import { formatCurrency } from '../utils/format';

interface AppLayoutProps {
  user: User;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ user, onLogout, children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminOrDev = user.role === UserRole.ADMIN || user.role === UserRole.DEVELOPER || user.role === 'DIRETOR';
  const isDev = user.role === UserRole.DEVELOPER;
  
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileConfig, setShowProfileConfig] = useState(false);
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  
  const [profileData, setProfileData] = useState({ name: user.name, avatarUrl: user.avatarUrl || '' });

  const handleProfileUpdate = () => {
    // Atualiza a sessão local
    const sessionStr = localStorage.getItem('gioppo_user_session');
    if (sessionStr) {
       const sessionObj = JSON.parse(sessionStr);
       sessionObj.name = profileData.name;
       sessionObj.avatarUrl = profileData.avatarUrl;
       localStorage.setItem('gioppo_user_session', JSON.stringify(sessionObj));
       window.location.reload(); // Recarrega para aplicar globalmente
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData({ ...profileData, avatarUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    // Load proposals for notifications
    const loadData = async () => {
      const res = await getProposals();
      if(res.data) setProposals(res.data);
    };
    loadData();
    
    // Configura um intervalo para checar novas
    const interval = setInterval(loadData, 60000); // 1 minuto
    return () => clearInterval(interval);
  }, []);

  const notifications = useMemo(() => {
    if (isAdminOrDev) {
      // Admins see recent proposals
      return proposals
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 10)
        .map(p => ({
          id: p.id,
          title: `Nova proposta: ${p.client_name}`,
          body: `${p.consultant_name || p.consultant_email} gerou uma proposta de ${formatCurrency(p.total_value)}.`,
          time: new Date(p.created_at).toLocaleDateString('pt-BR')
        }));
    } else {
      // Consultants see ranking
      const consultantTotals = new Map<string, {name: string, total: number}>();
      proposals.forEach(p => {
        const cEmail = p.consultant_email;
        const current = consultantTotals.get(cEmail) || { name: p.consultant_name || cEmail, total: 0 };
        current.total += Number(p.total_value || 0);
        consultantTotals.set(cEmail, current);
      });
      const ranking = Array.from(consultantTotals.entries()).sort((a, b) => b[1].total - a[1].total);
      const myRankIndex = ranking.findIndex(r => r[0] === user.email);
      
      if (myRankIndex !== -1) {
        return [{
          id: 'rank',
          title: `🏆 Você está em ${myRankIndex + 1}º lugar!`,
          body: `Seu volume acumulado é de ${formatCurrency(ranking[myRankIndex][1].total)}. Continue fechando propostas para subir no ranking!`,
          time: 'Atualizado agora'
        }];
      } else {
        return [{
          id: 'rank_empty',
          title: `Comece a vender!`,
          body: `Gere sua primeira proposta para entrar no ranking regional.`,
          time: ''
        }];
      }
    }
  }, [proposals, isAdminOrDev, user]);

  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const isActive = (path: string) => location.pathname === path;

  const NavItem = ({ to, icon: Icon, tooltip, disabled = false }: { to: string, icon: any, tooltip: string, disabled?: boolean }) => {
    const active = isActive(to);
    
    if (disabled) return null;

    return (
      <Link
        to={to}
        title={tooltip}
        className={`relative p-3 rounded-2xl flex items-center justify-center transition-all duration-200 group ${
          active 
            ? 'bg-bordeaux-600 text-white shadow-md' 
            : 'text-stone-400 hover:bg-stone-100 hover:text-stone-700'
        }`}
      >
        <Icon className={`w-6 h-6 ${active ? 'text-white' : ''}`} />
        
        {/* Tooltip on hover */}
        <div className="absolute left-full ml-4 px-2 py-1 bg-stone-800 text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
          {tooltip}
        </div>
      </Link>
    );
  };

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'dark bg-stone-900' : 'bg-stone-50'}`}>
      
      {/* Sidebar */}
      <aside className="w-24 bg-white border-r border-stone-200 flex flex-col items-center py-6 fixed h-full z-40 print:hidden dark:bg-stone-800 dark:border-stone-700">
        
        {/* Logo Container */}
          <div className="w-14 h-14 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-center mb-6 shadow-sm overflow-hidden dark:bg-stone-700 dark:border-stone-600">
          {ASSETS_BASE_URL ? (
            <img 
              src={`${ASSETS_BASE_URL}logo.png`} 
              alt="Logo" 
              className="w-10 h-10 object-contain"
            />
          ) : (
            <span className="font-bold text-stone-300">Logo</span>
          )}
          </div>

        {/* Dynamic Navigation */}
        <nav className="flex-1 flex flex-col gap-4 w-full px-4 items-center mt-8">
          <NavItem to="/director" icon={LayoutDashboard} tooltip="GCR Group" disabled={user.role !== 'DIRETOR'} />
          <NavItem to="/admin/dashboard" icon={LayoutDashboard} tooltip="Overview" disabled={user.role !== UserRole.ADMIN && user.role !== UserRole.DEVELOPER} />
          <NavItem to="/activity" icon={Activity} tooltip="Atividades e Histórico" />
          <NavItem to="/consultant" icon={FileInput} tooltip="Nova Proposta" />
          <NavItem to="/admin" icon={Settings} tooltip="Configurações" disabled={user.role !== UserRole.ADMIN && user.role !== UserRole.DEVELOPER} />
          <NavItem to="/admin/slides" icon={LayoutTemplate} tooltip="Layout da Proposta" disabled={user.role !== UserRole.ADMIN && user.role !== UserRole.DEVELOPER} />
          <NavItem to="/admin/users" icon={Users} tooltip="Usuários" disabled={!isAdminOrDev} />
        </nav>

        {/* Bottom Actions */}
        <div className="mt-auto px-4 flex w-full justify-center">
          <button 
            onClick={onLogout}
            title="Sair"
            className="p-3 rounded-2xl text-stone-400 hover:bg-red-50 hover:text-red-500 transition-colors w-full flex justify-center"
          >
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-24 flex flex-col min-h-screen overflow-hidden">
        
        {/* Header */}
        <header className="h-20 bg-white border-b border-stone-200 flex items-center justify-between px-8 sticky top-0 z-30 print:hidden dark:bg-stone-800 dark:border-stone-700">
          
          <div className="flex gap-2 items-center flex-wrap max-w-[200px] md:max-w-none">
            {user.companies?.includes('italia') && (
              <button 
                onClick={() => navigate('/consultant?company=italia')}
                title="Cidadania Italiana (Gerar Proposta)"
                className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900 border border-emerald-200 dark:border-emerald-700 flex items-center justify-center text-emerald-800 dark:text-emerald-400 font-bold text-xs cursor-pointer shadow-sm hover:scale-105 transition-transform"
              >
                ITA
              </button>
            )}
            {user.companies?.includes('portugal') && (
              <button 
                onClick={() => navigate('/consultant?company=portugal')}
                title="Cidadania Portuguesa (Gerar Proposta)"
                className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900 border border-red-200 dark:border-red-700 flex items-center justify-center text-red-800 dark:text-red-400 font-bold text-xs cursor-pointer shadow-sm hover:scale-105 transition-transform"
              >
                POR
              </button>
            )}
          </div>

          <div className="flex items-center gap-6">
            
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="text-stone-400 hover:text-stone-600 transition-colors dark:hover:text-stone-200"
            >
              {isDarkMode ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
            </button>

            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative text-stone-400 hover:text-stone-600 transition-colors dark:hover:text-stone-200"
              >
                <Bell className="w-6 h-6" />
                {notifications.length > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-stone-800"></span>}
              </button>

              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                  <div className="absolute right-0 mt-4 w-80 bg-white dark:bg-stone-800 rounded-2xl shadow-lg border border-stone-100 dark:border-stone-700 z-50 overflow-hidden animate-fade-in divide-y divide-stone-100 dark:divide-stone-700">
                    <div className="p-4 bg-stone-50 dark:bg-stone-900/50">
                      <h3 className="font-bold text-stone-900 dark:text-white">Notificações</h3>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map(n => (
                          <div key={n.id} className="p-4 hover:bg-stone-50 dark:hover:bg-stone-700/50 transition-colors">
                            <p className="text-sm font-bold text-stone-900 dark:text-white mb-1">{n.title}</p>
                            <p className="text-xs text-stone-600 dark:text-stone-400 mb-2">{n.body}</p>
                            <span className="text-[10px] text-stone-400">{n.time}</span>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center flex flex-col items-center justify-center gap-2 text-stone-400">
                          <BellOff className="w-8 h-8" />
                          <p className="text-sm">Nenhuma notificação.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="h-8 w-px bg-stone-200 dark:bg-stone-600"></div>

            <div 
              className={`flex items-center gap-3 ${isAdminOrDev ? 'cursor-pointer hover:opacity-80' : ''} transition-opacity relative`} 
              onClick={() => {
                if (isAdminOrDev) setShowProfileConfig(true);
              }}
            >
              <div className="text-right">
                <p className="text-sm font-bold text-stone-700 dark:text-stone-100">{user.name}</p>
                <p className="text-xs text-stone-500 dark:text-stone-400">{user.email}</p>
              </div>
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" className="w-10 h-10 rounded-full object-cover border border-stone-200 dark:border-stone-700" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-bordeaux-100 dark:bg-bordeaux-900 border border-bordeaux-200 dark:border-bordeaux-700 flex items-center justify-center text-bordeaux-800 dark:text-bordeaux-400 font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            
            {/* Modal de Perfil */}
            {showProfileConfig && (
              <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-stone-900 rounded-[2rem] shadow-2xl w-full max-w-md border border-stone-200 dark:border-stone-800 overflow-hidden animate-in fade-in zoom-in-95">
                  <div className="flex justify-between items-center p-6 border-b border-stone-100 dark:border-stone-800">
                    <h3 className="text-xl font-serif font-bold text-stone-900 dark:text-white">Configuração do Perfil</h3>
                    <button onClick={() => setShowProfileConfig(false)} className="text-stone-400 hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300">
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  
                  <div className="p-6 space-y-6">
                    <div className="flex flex-col items-center gap-4">
                      <div className="relative w-24 h-24 rounded-full bg-stone-100 dark:bg-stone-800 border-2 border-dashed border-stone-300 dark:border-stone-600 flex items-center justify-center overflow-hidden group">
                        {profileData.avatarUrl ? (
                          <img src={profileData.avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <Camera className="w-8 h-8 text-stone-400" />
                        )}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                           <Camera className="w-6 h-6 text-white" />
                        </div>
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </div>
                      <p className="text-sm font-medium text-stone-500 dark:text-stone-400">Clique para alterar foto</p>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Seu Nome</label>
                      <input 
                        type="text" 
                        value={profileData.name}
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        className="w-full rounded-xl border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 border text-stone-900 dark:text-white transition-colors"
                      />
                    </div>

                    <button 
                      onClick={handleProfileUpdate}
                      className="w-full py-4 bg-bordeaux-700 hover:bg-bordeaux-800 text-white rounded-2xl font-bold transition-all shadow-md mt-4"
                    >
                      Salvar Alterações
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          
        </header>

        {/* Content Wrapper */}
        <div className="flex-1 overflow-y-auto p-8 relative dark:text-white">
          {children}
        </div>
        
      </main>
    </div>
  );
};

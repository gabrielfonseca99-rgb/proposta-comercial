
import React, { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import { User } from '../types';
import { useNavigate } from 'react-router-dom';
import { ASSETS_BASE_URL } from '../constants';
import { Loader2, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const LoginPage: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // Estado para visibilidade da senha
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const navigate = useNavigate();

  // Init users no longer needed (Supabase manages this)
  useEffect(() => {
    userService.init();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      // Usuário temporário para manutenção
      if (email === 'manutencao@gioppoeconti.com.br' && password === 'manutencao123') {
         const tempUser: any = {
            id: 'manutencao-123',
            email: 'manutencao@gioppoeconti.com.br',
            name: 'Manutenção',
            role: 'DEVELOPER',
            companies: ['cidadania_italiana']
         };
         localStorage.setItem('gioppo_user_session', JSON.stringify(tempUser));
         onLogin(tempUser);
         navigate('/admin');
         return;
      }

      // Chamada assíncrona que retorna user ou error
      const { user, error: loginError } = await userService.authenticate(email, password);
      
      if (user) {
        const userData = { 
          email: user.email, 
          role: user.role, 
          name: user.name,
          id: user.id
        };

        // Salva no localStorage para persistência
        localStorage.setItem('gioppo_user_session', JSON.stringify(userData));
        
        onLogin(userData);
        
        // Redirect based on role
        if (user.role === 'DEVELOPER' || user.role === 'ADMIN') {
          navigate('/admin');
        } else {
          navigate('/consultant');
        }
      } else {
        // Tratamento de mensagens de erro
        if (loginError?.includes('Email logins are disabled')) {
           setError('Login por Email desativado.');
        } else if (loginError?.includes('Invalid login credentials')) {
           setError('Email ou senha incorretos.');
        } else {
           setError(loginError || 'Erro ao autenticar.');
        }
      }
    } catch (e: any) {
      console.error(e);
      setError('Erro de conexão ou configuração.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Por favor, informe seu email.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { success, message } = await userService.requestPasswordReset(email);
      if (success) {
        alert('Se o email estiver cadastrado, um link de recuperação será enviado.');
        setIsResetMode(false);
      } else {
        setError(message || 'Erro ao solicitar recuperação de senha.');
      }
    } catch (e: any) {
      setError('Erro ao se conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  if (isResetMode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-stone-200">
          <div className="text-center mb-8">
            <img 
              src={`${ASSETS_BASE_URL}logo.png`} 
              alt="Gioppo & Conti" 
              className="h-16 mx-auto mb-4 object-contain"
            />
            <p className="text-stone-800 font-semibold mb-2">Recuperar Senha</p>
            <p className="text-stone-500 text-sm mt-1">Digite seu e-mail para receber um link de acesso.</p>
          </div>

          <form onSubmit={handleResetPassword} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-stone-700">Email</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-stone-300 bg-stone-50 rounded-lg shadow-sm focus:outline-none focus:ring-bordeaux-500 focus:border-bordeaux-500 text-stone-900"
                placeholder="seu@email.com"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-700 text-sm text-center font-medium">{error}</p>
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-bordeaux-800 hover:bg-bordeaux-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-bordeaux-500 transition-colors disabled:opacity-70"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : 'Enviar Link'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setError(''); setIsResetMode(false); }}
              className="text-sm font-medium text-bordeaux-700 hover:text-bordeaux-800"
            >
              Voltar ao Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-stone-200">
        <div className="text-center mb-8">
          <img 
            src={`${ASSETS_BASE_URL}logo.png`} 
            alt="Gioppo & Conti" 
            className="h-16 mx-auto mb-4 object-contain"
          />
          <p className="text-stone-500 text-sm mt-1">Gerenciador de Propostas (Online)</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-stone-700">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-stone-300 bg-stone-50 rounded-lg shadow-sm focus:outline-none focus:ring-bordeaux-500 focus:border-bordeaux-500 text-stone-900"
              placeholder="seu@email.com"
            />
          </div>

          <div>
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-stone-700">Senha</label>
              <button
                type="button"
                onClick={() => { setError(''); setIsResetMode(true); }}
                className="text-xs font-medium text-bordeaux-700 hover:text-bordeaux-800"
              >
                Esqueceu a senha?
              </button>
            </div>
            <div className="relative mt-1">
              <input 
                type={showPassword ? "text" : "password"} 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="block w-full px-3 py-2 border border-stone-300 bg-stone-50 rounded-lg shadow-sm focus:outline-none focus:ring-bordeaux-500 focus:border-bordeaux-500 text-stone-900 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-stone-400 hover:text-stone-600 focus:outline-none"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-700 text-sm text-center font-medium">{error}</p>
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-bordeaux-800 hover:bg-bordeaux-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-bordeaux-500 transition-colors disabled:opacity-70"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;


import React, { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import { UserPlus, CheckCircle, AlertCircle, Trash2, Users, RefreshCw, Loader2, Info, ShieldAlert, X, Check, Terminal } from 'lucide-react';
import { User, UserRole } from '../types';

interface UserManagementProps {
  currentUser: User;
}

const UserManagement: React.FC<UserManagementProps> = ({ currentUser }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: UserRole.CONSULTANT
  });
  
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    lower: false,
    upper: false,
    number: false,
    symbol: false
  });

  const [userList, setUserList] = useState<any[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  // Validação de senha em tempo real
  useEffect(() => {
    const pwd = formData.password;
    setPasswordCriteria({
        length: pwd.length >= 8,
        lower: /[a-z]/.test(pwd),
        upper: /[A-Z]/.test(pwd),
        number: /[0-9]/.test(pwd),
        symbol: /[!@#$%^&*(),.?":{}|<>]/.test(pwd)
    });
  }, [formData.password]);

  const isPasswordValid = Object.values(passwordCriteria).every(Boolean);

  const fetchUsers = async () => {
    setIsLoadingList(true);
    setFetchError(null);
    
    const { data, error } = await userService.getAll();
    
    if (error) {
      setFetchError(error);
      setUserList([]);
    } else {
      setUserList(data);
    }
    
    setIsLoadingList(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!isPasswordValid) {
        setMessage({ type: 'error', text: 'A senha não atende aos requisitos de segurança.' });
        return;
    }

    setIsSubmitting(true);

    const result = await userService.create({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
    });

    setIsSubmitting(false);

    if (result.success) {
      setMessage({ type: 'success', text: result.message });
      setFormData({ name: '', email: '', password: '', role: UserRole.CONSULTANT });
      fetchUsers(); // Atualiza a lista imediatamente
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  const handleDelete = async (email: string) => {
      if(window.confirm(`Tem certeza que deseja remover o acesso de ${email}?`)) {
          const result = await userService.delete(email);
          if (result.success) {
              fetchUsers();
          } else {
              alert(result.message);
          }
      }
  };

  const handleRoleChange = async (email: string, newRole: string) => {
      const result = await userService.updateRole(email, newRole as UserRole);
      if(result.success) {
          fetchUsers();
      } else {
        alert(result.message);
      }
  };

  const isDeveloper = currentUser.role === UserRole.DEVELOPER;

  // Helper para renderizar item de validação
  const ValidationItem = ({ valid, text }: { valid: boolean, text: string }) => (
    <div className={`flex items-center gap-1.5 text-xs ${valid ? 'text-green-600 font-medium' : 'text-stone-400'}`}>
        {valid ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
        <span>{text}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-serif text-bordeaux-900 font-bold flex items-center gap-3">
            <Users className="w-8 h-8" />
            Gestão de Acesso do App
          </h1>
          <p className="mt-2 text-stone-600">Gerencie quem pode fazer login no sistema (Supabase).</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT: Create Form */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-stone-200 sticky top-6">
              <div className="p-4 bg-bordeaux-50 border-b border-bordeaux-100">
                <h2 className="font-bold text-bordeaux-900 flex items-center gap-2">
                  <UserPlus className="w-5 h-5" /> Novo Usuário
                </h2>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {message && (
                  <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                    {message.type === 'success' ? <CheckCircle className="w-4 h-4"/> : <AlertCircle className="w-4 h-4"/>}
                    <p>{message.text}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-stone-700">Nome</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="mt-1 block w-full rounded-md border-stone-300 bg-stone-50 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2 border text-stone-900"
                    placeholder="Ex: João da Silva"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700">Email (Login)</label>
                  <input 
                    type="email" 
                    required
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="mt-1 block w-full rounded-md border-stone-300 bg-stone-50 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2 border text-stone-900"
                    placeholder="email@gioppo.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700">Senha</label>
                  <input 
                    type="password" 
                    required
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                    className={`mt-1 block w-full rounded-md shadow-sm p-2 border text-stone-900 ${
                        formData.password && !isPasswordValid 
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                        : 'border-stone-300 focus:border-bordeaux-500 focus:ring-bordeaux-500'
                    }`}
                  />
                  
                  {/* Validação Visual de Senha */}
                  <div className="mt-3 p-3 bg-stone-50 rounded border border-stone-100 grid grid-cols-1 gap-1">
                     <p className="text-xs font-bold text-stone-500 mb-1">Requisitos de Segurança:</p>
                     <ValidationItem valid={passwordCriteria.length} text="Mínimo 8 caracteres" />
                     <ValidationItem valid={passwordCriteria.lower} text="Letra minúscula (a-z)" />
                     <ValidationItem valid={passwordCriteria.upper} text="Letra maiúscula (A-Z)" />
                     <ValidationItem valid={passwordCriteria.number} text="Número (0-9)" />
                     <ValidationItem valid={passwordCriteria.symbol} text="Símbolo (!@#$)" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700">Função</label>
                  <select
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                    className="mt-1 block w-full rounded-md border-stone-300 bg-stone-50 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2 border text-stone-900"
                  >
                    <option value={UserRole.CONSULTANT}>Consultor</option>
                    <option value={UserRole.ADMIN}>Administrador</option>
                    <option value={UserRole.DEVELOPER}>Desenvolvedor</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  disabled={isSubmitting || !isPasswordValid}
                  className="w-full flex items-center justify-center gap-2 bg-bordeaux-800 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-bordeaux-900 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><UserPlus className="w-5 h-5"/> Cadastrar</>}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT: List Users */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-stone-200 flex flex-col h-full min-h-[500px]">
              <div className="p-4 bg-stone-50 border-b border-stone-200 flex justify-between items-center">
                <h2 className="font-bold text-stone-800 flex items-center gap-2">
                  <Users className="w-5 h-5" /> Usuários Cadastrados
                </h2>
                <button 
                  onClick={fetchUsers}
                  className="p-2 text-stone-500 hover:text-bordeaux-700 hover:bg-stone-200 rounded-full transition-colors"
                  title="Atualizar Lista"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingList ? 'animate-spin' : ''}`} />
                </button>
              </div>
              
              <div className="overflow-x-auto p-0 flex-1 relative">
                <table className="min-w-full divide-y divide-stone-200">
                  <thead className="bg-stone-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Nome</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Função</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-stone-500 uppercase tracking-wider">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-stone-200">
                    {userList.map((u, idx) => (
                      <tr key={idx} className="hover:bg-stone-50 transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-stone-900">
                          {u.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500">
                          {u.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500">
                            <select 
                                value={u.role}
                                onChange={(e) => handleRoleChange(u.email, e.target.value)}
                                className={`text-xs font-medium rounded-full px-2 py-1 border-0 cursor-pointer focus:ring-2 focus:ring-bordeaux-500 ${
                                    u.role === UserRole.DEVELOPER ? 'bg-purple-100 text-purple-800' :
                                    u.role === UserRole.ADMIN ? 'bg-blue-100 text-blue-800' :
                                    'bg-stone-100 text-stone-800'
                                }`}
                            >
                                <option value={UserRole.CONSULTANT}>Consultor</option>
                                <option value={UserRole.ADMIN}>Admin</option>
                                <option value={UserRole.DEVELOPER}>Dev</option>
                            </select>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          {isDeveloper && u.email !== currentUser.email && (
                              <button 
                                onClick={() => handleDelete(u.email)}
                                className="text-red-400 hover:text-red-700 transition-colors p-2 bg-red-50 hover:bg-red-100 rounded-lg"
                                title="Excluir Usuário"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {/* Feedback de Erro ou Estado Vazio */}
                {userList.length === 0 && !isLoadingList && (
                     <div className="p-8 flex flex-col items-center justify-center h-full gap-4 text-center">
                        <div className="bg-red-50 p-4 rounded-full">
                           <ShieldAlert className="w-8 h-8 text-red-600" />
                        </div>
                        
                        <div className="max-w-md space-y-2">
                           <h3 className="font-bold text-stone-800 text-lg">
                             {fetchError ? 'Erro ao carregar dados' : 'Nenhum usuário encontrado'}
                           </h3>
                           <p className="text-sm text-stone-600">
                             {fetchError 
                               ? 'O banco de dados recusou a conexão ou a leitura dos dados.' 
                               : 'A tabela de usuários parece estar vazia ou você não tem permissão para vê-la.'}
                           </p>
                        </div>

                        {fetchError ? (
                           <div className="w-full max-w-lg text-left">
                              <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4">
                                  <p className="font-bold text-red-800 mb-1 flex items-center gap-2">
                                     <Terminal className="w-4 h-4"/> Erro Técnico:
                                  </p>
                                  <code className="text-xs text-red-700 block break-all font-mono">
                                    {fetchError}
                                  </code>
                              </div>
                              <p className="text-xs text-stone-500 text-center">
                                Tente fazer logout e login novamente para atualizar suas permissões.
                              </p>
                           </div>
                        ) : (
                          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg text-xs text-left w-full max-w-lg">
                              <p className="font-bold text-yellow-800 mb-2 flex items-center gap-2">
                                <Info className="w-4 h-4"/> Diagnóstico
                              </p>
                              <p className="text-yellow-800 mb-2">
                                  Se você rodou o SQL e ainda vê esta tela, pode ser um problema de cache de sessão. 
                                  O sistema local diz que você é <strong>{currentUser.role}</strong>, mas o banco pode não reconhecer isso.
                              </p>
                              <button 
                                onClick={() => window.location.href = '/'} 
                                className="mt-2 text-yellow-900 underline font-bold"
                              >
                                Clique aqui para refazer o Login
                              </button>
                          </div>
                        )}
                     </div>
                )}
                
                 {isLoadingList && (
                     <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                        <div className="flex flex-col items-center gap-2 text-stone-500">
                          <Loader2 className="w-8 h-8 animate-spin text-bordeaux-800"/> 
                          <span>Sincronizando...</span>
                        </div>
                     </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default UserManagement;

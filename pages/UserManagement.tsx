
import React, { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import { UserPlus, CheckCircle, AlertCircle, Trash2, Users, RefreshCw, Loader2, Info, ShieldAlert, X, Check, Terminal, Camera } from 'lucide-react';
import { User, UserRole } from '../types';

interface UserManagementProps {
  currentUser: User;
}

const UserManagement: React.FC<UserManagementProps> = ({ currentUser }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: UserRole.CONSULTANT as UserRole | 'DIRETOR',
    avatarUrl: '',
    companies: [] as string[]
  });
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setFormData({...formData, avatarUrl: reader.result as string});
          }
          reader.readAsDataURL(file);
      }
  };

  const toggleCompany = (company: string) => {
      setFormData(prev => ({
          ...prev,
          companies: prev.companies.includes(company) 
            ? prev.companies.filter(c => c !== company)
            : [...prev.companies, company]
      }));
  };
  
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
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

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
        role: formData.role,
        avatarUrl: formData.avatarUrl,
        companies: formData.companies
    });

    setIsSubmitting(false);

    if (result.success) {
      setMessage({ type: 'success', text: result.message });
      setFormData({ name: '', email: '', password: '', role: UserRole.CONSULTANT, avatarUrl: '', companies: [] });
      fetchUsers(); // Atualiza a lista imediatamente
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  const handleDelete = (email: string) => {
      setUserToDelete(email);
  };

  const confirmDelete = async () => {
      if(!userToDelete) return;
      const email = userToDelete;
      const result = await userService.delete(email);
      if (result.success) {
          setMessage({ type: 'success', text: 'Usuário removido com sucesso.' });
          fetchUsers();
      } else {
          setMessage({ type: 'error', text: result.message });
      }
      setUserToDelete(null);
  };

  const handleRoleChange = async (email: string, newRole: string) => {
      const result = await userService.updateRole(email, newRole as UserRole);
      if(result.success) {
          setMessage({ type: 'success', text: 'Função atualizada com sucesso.' });
          fetchUsers();
      } else {
          setMessage({ type: 'error', text: result.message });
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
    <div className="min-h-screen bg-stone-50 dark:bg-stone-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-serif text-stone-900 dark:text-white font-bold flex items-center gap-3">
            <Users className="w-8 h-8 text-bordeaux-800 dark:text-bordeaux-400" />
            Gestão de Acesso do App
          </h1>
          <p className="mt-2 text-stone-600 dark:text-stone-400">Gerencie quem pode fazer login no sistema (Supabase).</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT: Create Form */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-stone-800 shadow-sm rounded-[2rem] overflow-hidden border border-stone-100 dark:border-stone-700 sticky top-6">
              <div className="p-6 bg-stone-50/50 dark:bg-stone-900/50 border-b border-stone-100 dark:border-stone-700">
                <h2 className="font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-bordeaux-800 dark:text-bordeaux-400" /> Novo Usuário
                </h2>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                {message && (
                  <div className={`p-4 rounded-xl flex items-center gap-3 text-sm font-bold ${message.type === 'success' ? 'bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-800'}`}>
                    {message.type === 'success' ? <CheckCircle className="w-5 h-5"/> : <AlertCircle className="w-5 h-5"/>}
                    <p>{message.text}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-stone-300">Nome</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="mt-2 block w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 text-stone-900 dark:text-white transition-colors placeholder:text-stone-400 dark:placeholder:text-stone-600"
                    placeholder="Ex: João da Silva"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-stone-300">Email (Login)</label>
                  <input 
                    type="email" 
                    required
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="mt-2 block w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 text-stone-900 dark:text-white transition-colors placeholder:text-stone-400 dark:placeholder:text-stone-600"
                    placeholder="email@gioppo.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-stone-300">Senha</label>
                  <input 
                    type="password" 
                    required
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                    className={`mt-2 block w-full rounded-xl shadow-sm p-3 border text-stone-900 dark:text-white bg-stone-50 dark:bg-stone-900 transition-colors ${
                        formData.password && !isPasswordValid 
                        ? 'border-red-300 dark:border-red-800 focus:border-red-500 focus:ring-red-500' 
                        : 'border-stone-200 dark:border-stone-700 focus:border-bordeaux-500 focus:ring-bordeaux-500'
                    }`}
                  />
                  
                  {/* Validação Visual de Senha */}
                  <div className="mt-3 p-4 bg-white dark:bg-stone-800 rounded-xl border border-stone-100 dark:border-stone-700 grid grid-cols-1 gap-2 shadow-sm">
                     <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1">Requisitos de Segurança</p>
                     <ValidationItem valid={passwordCriteria.length} text="Mínimo 8 caracteres" />
                     <ValidationItem valid={passwordCriteria.lower} text="Letra minúscula (a-z)" />
                     <ValidationItem valid={passwordCriteria.upper} text="Letra maiúscula (A-Z)" />
                     <ValidationItem valid={passwordCriteria.number} text="Número (0-9)" />
                     <ValidationItem valid={passwordCriteria.symbol} text="Símbolo (!@#$)" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-stone-300">Foto de Perfil</label>
                  <div className="mt-2 flex items-center gap-4">
                    <div className="relative w-16 h-16 rounded-full bg-stone-100 dark:bg-stone-800 border-2 border-dashed border-stone-300 dark:border-stone-600 flex items-center justify-center overflow-hidden">
                      {formData.avatarUrl ? (
                        <img src={formData.avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-6 h-6 text-stone-400" />
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                    <span className="text-xs text-stone-500 dark:text-stone-400">
                      Clique para fazer upload
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Empresas do Grupo</label>
                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={formData.companies.includes('italia')}
                        onChange={() => toggleCompany('italia')}
                        className="w-4 h-4 text-bordeaux-600 rounded border-stone-300 focus:ring-bordeaux-500"
                      />
                      <span className="text-sm font-medium text-stone-700 dark:text-stone-300">Itália</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={formData.companies.includes('portugal')}
                        onChange={() => toggleCompany('portugal')}
                        className="w-4 h-4 text-bordeaux-600 rounded border-stone-300 focus:ring-bordeaux-500"
                      />
                      <span className="text-sm font-medium text-stone-700 dark:text-stone-300">Portugal</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-stone-300">Função</label>
                  <select
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                    className="mt-2 block w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 text-stone-900 dark:text-white transition-colors"
                  >
                    <option value={UserRole.CONSULTANT}>Consultor</option>
                    <option value={UserRole.ADMIN}>Administrador</option>
                    <option value={'DIRETOR'}>Diretor</option>
                    <option value={UserRole.DEVELOPER}>Desenvolvedor</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  disabled={isSubmitting || !isPasswordValid}
                  className="w-full flex items-center justify-center gap-2 bg-bordeaux-800 text-white px-4 py-4 rounded-xl font-bold hover:bg-bordeaux-900 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><UserPlus className="w-5 h-5"/> Cadastrar</>}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT: List Users */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-stone-800 shadow-sm rounded-[2rem] overflow-hidden border border-stone-100 dark:border-stone-700 flex flex-col h-full min-h-[500px]">
              <div className="p-6 bg-stone-50/50 dark:bg-stone-900/50 border-b border-stone-100 dark:border-stone-700 flex justify-between items-center">
                <h2 className="font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-bordeaux-800 dark:text-bordeaux-400" /> Usuários Cadastrados
                </h2>
                <button 
                  onClick={fetchUsers}
                  className="p-3 text-stone-500 dark:text-stone-400 hover:text-bordeaux-700 dark:hover:text-bordeaux-400 bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 rounded-xl transition-colors shadow-sm"
                  title="Atualizar Lista"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingList ? 'animate-spin' : ''}`} />
                </button>
              </div>
              
              <div className="overflow-x-auto p-0 flex-1 relative">
                <table className="min-w-full divide-y divide-stone-100 dark:divide-stone-700">
                  <thead className="bg-stone-50/50 dark:bg-stone-900/50">
                    <tr>
                      <th className="px-8 py-5 text-left text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Nome</th>
                      <th className="px-8 py-5 text-left text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Email</th>
                      <th className="px-8 py-5 text-left text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Função</th>
                      <th className="px-8 py-5 text-right text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-stone-800 divide-y divide-stone-100 dark:divide-stone-700/50">
                    {userList.map((u, idx) => (
                      <tr key={idx} className="hover:bg-stone-50 dark:hover:bg-stone-700/30 transition-colors group">
                        <td className="px-8 py-5 whitespace-nowrap text-sm font-bold text-stone-900 dark:text-white flex items-center gap-3">
                          {u.avatarUrl || u.avatar_url ? (
                              <img src={u.avatarUrl || u.avatar_url} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-stone-200 dark:border-stone-700" />
                          ) : (
                              <div className="w-8 h-8 rounded-full bg-stone-200 dark:bg-stone-700 flex items-center justify-center text-stone-500 text-xs">
                                  {u.name.charAt(0).toUpperCase()}
                              </div>
                          )}
                          <div className="flex flex-col">
                            <span>{u.name}</span>
                            {(u.companies || u.empresas) && (
                              <div className="flex gap-1 mt-1">
                                {(u.companies || u.empresas || []).map((c: string) => (
                                    <span key={c} className="text-[10px] px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-700 text-stone-600 dark:text-stone-400 capitalize">{c}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-8 py-5 whitespace-nowrap text-sm text-stone-500 dark:text-stone-400 font-medium">
                          {u.email}
                        </td>
                        <td className="px-8 py-5 whitespace-nowrap text-sm text-stone-500">
                            <select 
                                value={u.role}
                                onChange={(e) => handleRoleChange(u.email, e.target.value)}
                                className={`text-xs font-bold rounded-lg px-3 py-1.5 border-0 shadow-sm cursor-pointer focus:ring-2 focus:ring-bordeaux-500 outline-none appearance-none ${
                                    u.role === UserRole.DEVELOPER ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300' :
                                    u.role === 'DIRETOR' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300' :
                                    u.role === UserRole.ADMIN ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300' :
                                    'bg-stone-100 dark:bg-stone-700 text-stone-800 dark:text-stone-300'
                                }`}
                            >
                                <option value={UserRole.CONSULTANT}>Consultor</option>
                                <option value={UserRole.ADMIN}>Admin</option>
                                <option value={'DIRETOR'}>Diretor</option>
                                <option value={UserRole.DEVELOPER}>Dev</option>
                            </select>
                        </td>
                        <td className="px-8 py-5 whitespace-nowrap text-right text-sm font-medium">
                          {(isDeveloper || currentUser.role === UserRole.ADMIN) && u.email !== currentUser.email && (
                              <button 
                                onClick={() => handleDelete(u.email)}
                                className="text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors p-2.5 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-xl"
                                title="Excluir Usuário"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {/* Feedback de Erro ou Estado Vazio */}
                {userList.length === 0 && !isLoadingList && (
                     <div className="p-12 flex flex-col items-center justify-center h-full gap-4 text-center">
                        <div className="bg-red-50 dark:bg-red-900/30 p-6 rounded-full border border-red-100 dark:border-red-800/50">
                           <ShieldAlert className="w-10 h-10 text-red-600 dark:text-red-400" />
                        </div>
                        
                        <div className="max-w-md space-y-2">
                           <h3 className="font-bold text-stone-900 dark:text-white text-xl">
                             {fetchError ? 'Erro ao carregar dados' : 'Nenhum usuário encontrado'}
                           </h3>
                           <p className="text-sm font-medium text-stone-600 dark:text-stone-400">
                             {fetchError 
                               ? 'O banco de dados recusou a conexão ou a leitura dos dados.' 
                               : 'A tabela de usuários parece estar vazia ou você não tem permissão para vê-la.'}
                           </p>
                        </div>

                        {fetchError ? (
                           <div className="w-full max-w-lg text-left mt-4">
                              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 p-6 rounded-[2rem] mb-4">
                                  <p className="font-bold text-red-800 dark:text-red-400 mb-2 flex items-center gap-2">
                                     <Terminal className="w-4 h-4"/> Erro Técnico
                                  </p>
                                  <code className="text-xs text-red-700 dark:text-red-300 block break-all font-mono">
                                    {fetchError}
                                  </code>
                              </div>
                              <p className="text-sm font-bold text-stone-500 dark:text-stone-400 text-center">
                                Tente fazer logout e login novamente para atualizar suas permissões.
                              </p>
                           </div>
                        ) : (
                          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800/50 p-6 rounded-[2rem] text-sm text-left w-full max-w-lg mt-4">
                              <p className="font-bold text-yellow-800 dark:text-yellow-400 mb-2 flex items-center gap-2">
                                <Info className="w-5 h-5"/> Diagnóstico
                              </p>
                              <p className="text-yellow-800 dark:text-yellow-300 mb-4 font-medium leading-relaxed">
                                  Se você rodou o SQL e ainda vê esta tela, pode ser um problema de cache de sessão. 
                                  O sistema local diz que você é <strong className="uppercase bg-yellow-200 dark:bg-yellow-800 px-2 py-0.5 rounded">{currentUser.role}</strong>, mas o banco pode não reconhecer isso.
                              </p>
                              <button 
                                onClick={() => window.location.href = '/'} 
                                className="text-yellow-900 dark:text-yellow-200 font-bold hover:underline transition-all flex items-center gap-2"
                              >
                                Clique aqui para refazer o Login <RefreshCw className="w-4 h-4" />
                              </button>
                          </div>
                        )}
                     </div>
                )}
                
                 {isLoadingList && (
                     <div className="absolute inset-0 bg-white/80 dark:bg-stone-900/80 backdrop-blur-sm flex items-center justify-center">
                        <div className="flex flex-col items-center gap-3 text-stone-500 dark:text-stone-400">
                          <Loader2 className="w-10 h-10 animate-spin text-bordeaux-800 dark:text-bordeaux-400"/> 
                          <span className="font-bold">Sincronizando...</span>
                        </div>
                     </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-stone-800 rounded-[2rem] shadow-xl p-8 max-w-sm w-full border border-stone-100 dark:border-stone-700 m-auto text-center">
             <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 mb-4 mx-auto">
                <Trash2 className="w-6 h-6" />
             </div>
             
             <h3 className="text-xl font-serif font-bold text-stone-900 dark:text-white mb-2">Excluir Usuário</h3>
             <p className="text-stone-500 dark:text-stone-400 mb-6 font-medium">
                Tem certeza que deseja remover o acesso de <strong className="text-stone-800 dark:text-white">{userToDelete}</strong>?
             </p>
             <div className="flex flex-col gap-3">
               <button 
                 onClick={confirmDelete}
                 className="px-4 py-3 rounded-2xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-md w-full"
               >
                 Remover
               </button>
               <button 
                 onClick={() => setUserToDelete(null)}
                 className="px-4 py-3 rounded-2xl text-sm font-bold text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-stone-700 hover:bg-stone-200 dark:hover:bg-stone-600 transition-colors w-full"
               >
                 Cancelar
               </button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default UserManagement;


import { User, UserRole } from '../types';
import { API_URL } from './apiClient';

export const userService = {
  init: () => {},

  getAll: async (): Promise<{ data: any[]; error: string | null }> => {
    try {
      const response = await fetch(`${API_URL}/listar_usuarios.php`);
      const text = await response.text();
      let result;
      try {
        result = text ? JSON.parse(text) : [];
      } catch (parseError) {
        console.error("Resposta não-JSON do servidor:", text);
        return { data: [], error: "Erro de resposta do servidor." };
      }

      if (result.erro) {
        return { data: [], error: result.erro };
      }

      const mappedUsers = Array.isArray(result) ? result : [];

      // Injeta o usuário temporário na lista para visualização
      mappedUsers.push({
        name: 'Desenvolvedor Temporário',
        email: 'dev@gioppo.com',
        role: UserRole.DEVELOPER,
        id: 'dev-temp-id',
        source: 'hardcoded'
      });

      return { data: mappedUsers, error: null };
    } catch (e: any) {
      console.error("Erro ao listar usuários:", e);
      return { data: [], error: 'Erro de conexão: ' + e.message };
    }
  },

  authenticate: async (email: string, password: string): Promise<{ user: User | null; error: string | null }> => {
    // Hardcoded temporary user for development
    if (email === 'dev@gioppo.com' && password === '123456') {
      return {
        user: {
          id: 'dev-temp-id',
          email: 'dev@gioppo.com',
          name: 'Desenvolvedor Temporário',
          role: UserRole.DEVELOPER
        },
        error: null
      };
    }

    try {
      const response = await fetch(`${API_URL}/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch (e) {
        console.error("Resposta não-JSON em login:", text);
        return { user: null, error: "Erro de resposta do servidor." };
      }

      if (data.erro) {
         return { user: null, error: data.erro };
      }

      return { 
        user: {
          id: data.id,
          email: data.email,
          name: data.name || data.full_name,
          role: data.role
        }, 
        error: null 
      };
    } catch (error: any) {
      return { user: null, error: "Erro de conexão: " + error.message };
    }
  },

  create: async (user: any): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch(`${API_URL}/criar_usuario.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
      });
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch (e) {
        console.error("Resposta não-JSON em criar_usuario:", text);
        return { success: false, message: "Erro de resposta do servidor." };
      }

      if (data.erro) {
        return { success: false, message: data.erro };
      }
      return { success: true, message: 'Usuário criado com sucesso.' };
    } catch (error: any) {
       return { success: false, message: "Erro de conexão: " + error.message };
    }
  },

  updateRole: async (email: string, newRole: UserRole): Promise<{ success: boolean; message: string }> => {
    if (email === 'dev@gioppo.com') {
      return { success: false, message: 'Não é possível alterar a função do usuário temporário.' };
    }
    
    try {
      const response = await fetch(`${API_URL}/atualizar_perfil.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role: newRole })
      });
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch (e) {
        console.error("Resposta não-JSON em atualizar_perfil:", text);
        return { success: false, message: "Erro de resposta do servidor." };
      }

      if (data.erro) {
        return { success: false, message: data.erro };
      }
      return { success: true, message: 'Função atualizada com sucesso.' };
    } catch (error: any) {
       return { success: false, message: "Erro de conexão: " + error.message };
    }
  },

  delete: async (email: string): Promise<{ success: boolean; message: string }> => {
    if (email === 'dev@gioppo.com') {
      return { success: false, message: 'Não é possível remover o usuário temporário.' };
    }
    
    try {
      const response = await fetch(`${API_URL}/deletar_usuario.php`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ email })
      });
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch (e) {
        console.error("Resposta não-JSON em deletar_usuario:", text);
        return { success: false, message: "Erro de resposta do servidor." };
      }

      if (data.erro) {
        return { success: false, message: data.erro };
      }
      return { success: true, message: 'Usuário removido do sistema.' };
    } catch (error: any) {
       return { success: false, message: "Erro de conexão: " + error.message };
    }
  }
};

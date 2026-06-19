import { PricingConfig } from '../types';
import { DEFAULT_CONFIG } from '../constants';
import { API_URL } from './apiClient';

export const configService = {
  
  // LEITURA GLOBAL (GET)
  fetchConfig: async (): Promise<PricingConfig> => {
    try {
      const response = await fetch(`${API_URL}/ler_configuracoes.php`);
      const text = await response.text();
      let result;
      try {
        result = text ? JSON.parse(text) : {};
      } catch (e) {
        console.error("Resposta não-JSON em ler_configuracoes:", text);
        result = { erro: "Resposta inválida do servidor" };
      }
      
      if (result && !result.erro) {
        return {
          ...DEFAULT_CONFIG,
          ...result
        };
      }
      return DEFAULT_CONFIG;
    } catch (e) {
      console.error('Erro ao buscar configurações:', e);
      return DEFAULT_CONFIG;
    }
  },

  // ESCRITA GLOBAL (UPDATE)
  updateConfig: async (config: PricingConfig): Promise<{ success: boolean, message: string }> => {
    try {
      const response = await fetch(`${API_URL}/salvar_configuracoes.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch (e) {
        console.error("Resposta não-JSON em salvar_configuracoes:", text);
        return { success: false, message: "Resposta não-JSON do servidor." };
      }

      if (data.erro) {
        return { success: false, message: data.erro };
      }
      
      return { success: true, message: 'Configurações globais atualizadas com sucesso.' };
    } catch (e: any) {
      console.error('Erro ao salvar configurações:', e);
      return { success: false, message: 'Erro ao salvar no banco: ' + e.message };
    }
  }
};
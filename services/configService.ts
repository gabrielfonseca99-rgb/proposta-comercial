import { PricingConfig, CompanyContext } from '../types';
import { DEFAULT_CONFIG } from '../constants';
import { API_URL } from './apiClient';

export type MultiCompanyConfig = Record<CompanyContext, PricingConfig>;

export const configService = {
  
  // LEITURA (GET)
  fetchConfig: async (): Promise<MultiCompanyConfig> => {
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
      
      const defaultMapping: MultiCompanyConfig = {
        'italia': { ...DEFAULT_CONFIG },
        'portugal': { ...DEFAULT_CONFIG }
      };

      if (result && !result.erro) {
        if (result.isMultiCompany) {
           return {
             ...defaultMapping,
             ...result.companies
           };
        } else {
           // Fallback para estrutura antiga
           const legacyConfig = { ...DEFAULT_CONFIG, ...result };
           return {
             'italia': legacyConfig,
             'portugal': legacyConfig
           };
        }
      }
      return defaultMapping;
    } catch (e) {
      console.error('Erro ao buscar configurações:', e);
      return {
        'italia': { ...DEFAULT_CONFIG },
        'portugal': { ...DEFAULT_CONFIG }
      };
    }
  },

  // ESCRITA (UPDATE)
  updateConfig: async (configs: MultiCompanyConfig): Promise<{ success: boolean, message: string }> => {
    try {
      const payload = {
        isMultiCompany: true,
        companies: configs
      };

      const response = await fetch(`${API_URL}/salvar_configuracoes.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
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
      
      return { success: true, message: 'Configurações atualizadas com sucesso.' };
    } catch (e: any) {
      console.error('Erro ao salvar configurações:', e);
      return { success: false, message: 'Erro ao salvar no banco: ' + e.message };
    }
  }
};
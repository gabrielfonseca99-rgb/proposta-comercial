// /services/proposalService.ts
import { API_URL } from './apiClient';

// 1. Função para SALVAR a proposta
export const saveProposal = async (proposalData: any) => {
  try {
    // O fetch "bate na porta" do seu arquivo PHP e entrega o pacote (JSON)
    const response = await fetch(`${API_URL}/salvar_proposta.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(proposalData), 
    });

    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      console.error("Resposta não-JSON em salvar_proposta:", text);
      return { data: null, error: "Resposta não-JSON do servidor" };
    }
    
    // Se o PHP retornar algum erro, avisamos o sistema
    if (data.erro) {
      return { data: null, error: data.erro };
    }

    return { data, error: null };
  } catch (error: any) {
    return { data: null, error: "Erro de conexão: " + error.message };
  }
};

// 2. Função para LISTAR as propostas salvas
export const getProposals = async () => {
  try {
    // O fetch vai até o PHP e pede a lista de propostas
    const response = await fetch(`${API_URL}/listar_propostas.php`, {
      method: 'GET',
    });

    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : [];
    } catch (e) {
      console.error("Resposta não-JSON em listar_propostas:", text);
      return { data: null, error: "Resposta não-JSON do servidor" };
    }

    if (data.erro) {
      return { data: null, error: data.erro };
    }

    return { data, error: null };
  } catch (error: any) {
    return { data: null, error: "Erro de conexão: " + error.message };
  }
};

// 3. Função para DELETAR a proposta
export const deleteProposal = async (id: number | string) => {
  try {
    const response = await fetch(`${API_URL}/deletar_proposta.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id }),
    });

    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      console.error("Resposta não-JSON em deletar_proposta:", text);
      return { error: "Resposta não-JSON do servidor" };
    }

    if (data.erro) {
      return { error: data.erro };
    }

    return { error: null };
  } catch (error: any) {
    return { error: "Erro de conexão: " + error.message };
  }
};

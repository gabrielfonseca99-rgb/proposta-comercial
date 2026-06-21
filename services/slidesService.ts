import { CustomSlide } from '../types';
import { API_URL } from './apiClient';

export const saveSlidesData = async (slides: CustomSlide[]) => {
  try {
    const response = await fetch(`${API_URL}/salvar_layout.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ slides }),
    });
    const text = await response.text();
    try {
        return text ? JSON.parse(text) : { success: true };
    } catch (e) {
        return { success: true };
    }
  } catch (error) {
    console.error('Falha ao salvar slides da apresentação:', error);
    return { error: 'Falha na conexão com o servidor' };
  }
};

export const getSlidesData = async (): Promise<CustomSlide[]> => {
  try {
    const response = await fetch(`${API_URL}/listar_layout.php`, {
      method: 'GET',
    });
    const text = await response.text();
    if (text) {
        try {
            const parsed = JSON.parse(text);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            console.error('Falha ao processar JSON dos slides:', e);
            return [];
        }
    }
    return [];
  } catch (error) {
    console.error('Falha ao carregar slides da apresentação:', error);
    return [];
  }
};

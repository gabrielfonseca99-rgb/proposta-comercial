import { GoogleGenAI } from "@google/genai";
import { ProposalInput, ProposalTotals } from "../types";
import { formatCurrency } from "../utils/format";

export const generateSalesMessage = async (
  input: ProposalInput,
  totals: ProposalTotals,
  proposalUrl: string
): Promise<string> => {
  // Fix: Move GoogleGenAI initialization inside function to ensure it uses the latest API key from env if it changes.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    // Construct a context-rich prompt
    const servicesList = [
      input.qtyItalianMarriage > 0 ? `${input.qtyItalianMarriage}x Casamento` : '',
      input.qtyItalianBirth > 0 ? `${input.qtyItalianBirth}x Nascimento` : '',
      input.qtyApostille > 0 ? `${input.qtyApostille}x Apostilamento` : '',
      input.qtyTranslation > 0 ? `${input.qtyTranslation}x Tradução` : '',
      input.qtyShipping > 0 ? `${input.qtyShipping}x Envio` : '',
    ].filter(Boolean).join(', ');

    const paymentOptions = [
      input.payment12x.active ? input.payment12x.value : '',
      input.payment24x.active ? input.payment24x.value : '',
      input.payment36x.active ? input.payment36x.value : '',
    ].filter(Boolean).join('\n- ');

    const prompt = `
      Você é um consultor sênior de Cidadania Italiana da empresa "Gioppo & Conti".
      Seu objetivo é escrever uma mensagem de WhatsApp persuasiva, elegante e acolhedora para enviar a proposta ao cliente.

      Dados do Cliente:
      - Nome: ${input.clientName}
      - Serviços incluídos: ${servicesList || "Processo de Cidadania Completo"}
      - Data: ${input.proposalDate}

      Valores:
      - Total à vista: ${formatCurrency(totals.cashTotal)}
      - Opções de parcelamento disponíveis:
      - ${paymentOptions}

      Link da Proposta: ${proposalUrl}

      Instruções de Estilo:
      1. Comece cumprimentando o cliente pelo nome.
      2. Reforce brevemente a qualidade e segurança da Gioppo & Conti.
      3. Mencione que o planejamento personalizado está pronto.
      4. Destaque a facilidade do parcelamento (especialmente o 12x se houver).
      5. Finalize com uma chamada para ação para agendar uma conversa ou fechar o contrato.
      6. Use emojis moderados e profissionais (🇮🇹, 📄, ✨).
      7. A mensagem deve ser curta e direta, formatada para leitura rápida no celular.
    `;

    // Fix: Updated model to 'gemini-3-flash-preview' for basic text tasks and removed maxOutputTokens 
    // to follow the recommendation of avoiding it when not strictly required.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7, // Balance between creativity and professionalism
      }
    });

    // Fix: Access response.text property directly as it is not a method.
    return response.text || "Não foi possível gerar a mensagem. Tente novamente.";

  } catch (error) {
    console.error("Erro ao gerar mensagem com IA:", error);
    return "Erro ao conectar com a IA. Verifique sua chave de API ou tente novamente mais tarde.";
  }
};
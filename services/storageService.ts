import { TemplateConfig, SlideConfig } from '../types';

// CONFIG_KEY removida pois agora usamos Supabase (app_config)
const TEMPLATE_KEY = 'gioppo_layout_template_v5';

export const DEFAULT_TEMPLATE: TemplateConfig = {
  slides: [
    {
      id: 'capa',
      name: '01 - Capa Principal',
      background: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1996&auto=format&fit=crop',
      elements: [
        {
          id: 'capa-bg-vinhos',
          type: 'box',
          style: { 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '56%', 
            backgroundColor: '#9b1c1c', 
            borderRadius: 0, 
            zIndex: 1 
          }
        },
        {
          id: 'capa-logo-placeholder',
          type: 'text',
          content: 'GIOPO & CONTI\nLOGOTIPO',
          style: { 
            top: 60, 
            left: 0, 
            width: '100%', 
            fontSize: 14, 
            color: '#ffffff', 
            textAlign: 'center', 
            fontWeight: 'bold',
            zIndex: 10 
          }
        },
        {
          id: 'capa-title',
          type: 'text',
          content: 'PROPOSTA DE\nINVESTIMENTO',
          style: { 
            top: 180, 
            left: 0, 
            width: '100%', 
            fontSize: 68, 
            color: '#ffffff', 
            fontWeight: 'bold', 
            textAlign: 'center', 
            zIndex: 10 
          }
        },
        {
          id: 'capa-subtitle',
          type: 'text',
          content: 'RECONHECIMENTO DA CIDADANIA ITALIANA VIA JUDICIAL',
          style: { 
            top: 360, 
            left: 0, 
            width: '100%', 
            fontSize: 18, 
            color: 'rgba(255,255,255,0.7)', 
            fontWeight: '400', 
            textAlign: 'center', 
            zIndex: 10 
          }
        },
        {
          id: 'capa-line',
          type: 'box',
          style: {
            top: 410,
            left: '25%',
            width: '50%',
            height: 1,
            backgroundColor: 'rgba(255,255,255,0.2)',
            zIndex: 10
          }
        },
        {
          id: 'capa-welcome-label',
          type: 'text',
          content: 'SEJA BEM-VINDO(A),',
          style: { 
            top: 440, 
            left: 0, 
            width: '100%', 
            fontSize: 14, 
            color: '#ffffff', 
            textAlign: 'center', 
            fontWeight: '600',
            zIndex: 11 
          }
        },
        {
          id: 'capa-client-name',
          type: 'text',
          content: '[CLIENTE]',
          style: { 
            top: 470, 
            left: 0, 
            width: '100%', 
            fontSize: 50, 
            color: '#ffffff', 
            fontWeight: 'bold', 
            textAlign: 'center', 
            zIndex: 11 
          }
        },
        {
          id: 'capa-curve-deco',
          type: 'box',
          style: {
            top: 500,
            left: 0,
            width: 150,
            height: 150,
            backgroundColor: '#ffffff',
            borderRadius: 80,
            zIndex: 2,
            margin: -50
          }
        }
      ]
    },
    {
      id: 'quem-somos',
      name: '02 - Quem Somos',
      elements: [
        {
          id: 'qs-title',
          type: 'text',
          content: 'Por que a Gioppo & Conti',
          style: { top: 60, left: 60, fontSize: 40, color: '#9b1c1c', fontWeight: 'bold', zIndex: 5 }
        },
        {
          id: 'qs-text-main',
          type: 'text',
          content: 'Escritório boutique especializado em cidadania europeia. Nosso diferencial é a personalização e o rigor jurídico em cada etapa.\n\nConstituída por sócios cidadãos europeus, a Gioppo & Conti entende as dores e a burocracia do caminho.',
          style: { top: 160, left: 420, width: 320, fontSize: 18, color: '#444444', zIndex: 5, textAlign: 'left' }
        }
      ]
    },
    {
        id: 'investimento',
        name: '13 - Investimento',
        elements: [
          {
            id: 'inv-header',
            type: 'box',
            style: { top: 0, left: 0, width: '100%', height: 260, backgroundColor: '#9b1c1c', borderRadius: 60, zIndex: 1 }
          },
          {
            id: 'inv-title',
            type: 'text',
            content: 'Investimento',
            style: { top: 60, left: 60, fontSize: 50, color: '#ffffff', fontWeight: 'bold', zIndex: 10 }
          },
          {
            id: 'inv-cash-val',
            type: 'text',
            content: '[TOTAL_AVISTA]',
            style: { top: 260, left: 440, width: 300, fontSize: 56, color: '#9b1c1c', fontWeight: 'bold', textAlign: 'right', zIndex: 10 }
          },
          {
            id: 'inv-pay-box',
            type: 'box',
            style: { top: 620, left: 100, width: 600, height: 220, backgroundColor: '#1c1917', borderRadius: 35, zIndex: 10, padding: 30 }
          },
          {
            id: 'inv-pay-12x',
            type: 'text',
            content: 'Parcelamento em 12x:\n[VALOR_12X]',
            style: { top: 700, left: 130, width: 540, fontSize: 22, color: '#fbbf24', fontWeight: 'bold', zIndex: 11 }
          }
        ]
      },
      {
        id: 'fechamento',
        name: '14 - Fechamento',
        elements: [
            {
                id: 'end-title',
                type: 'text',
                content: 'Não deixe para depois o sonho de se tornar um cidadão italiano.',
                style: { top: 400, left: 100, width: 600, fontSize: 40, color: '#9b1c1c', fontWeight: 'bold', textAlign: 'center', zIndex: 10 }
            }
        ]
      }
  ]
};

// Pricing config methods removed - now using configService (Supabase)

export const getTemplateConfig = (): TemplateConfig => {
  try {
    const stored = localStorage.getItem(TEMPLATE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) {}
  return DEFAULT_TEMPLATE;
};

export const saveTemplateConfig = (template: TemplateConfig): void => {
  localStorage.setItem(TEMPLATE_KEY, JSON.stringify(template));
};
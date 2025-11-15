/**
 * Utilitários para formatação de pedidos
 */

import { Pedido } from '../types';

/**
 * Formata o número do pedido para exibição
 * Para iFood: mostra código de 4 dígitos + origem
 * Para outros: mostra número do pedido + origem
 */
export const formatNumeroPedido = (pedido: Pedido): string => {
  const origem = pedido.origem || 'Pedido';
  
  // Se for iFood, tenta extrair código de 4 dígitos
  if (origem.toLowerCase() === 'ifood' || origem.toLowerCase().includes('ifood')) {
    // Tenta extrair do dados_ifood
    if (pedido.dados_ifood) {
      try {
        const dadosIfood = typeof pedido.dados_ifood === 'string' 
          ? JSON.parse(pedido.dados_ifood) 
          : pedido.dados_ifood;
        
        // Procura por código curto em diferentes campos possíveis
        const codigoCurto = 
          dadosIfood.shortReference ||
          dadosIfood.short_reference ||
          dadosIfood.codigo ||
          dadosIfood.codigoCurto ||
          dadosIfood.reference?.substring(0, 4) ||
          dadosIfood.id?.substring(0, 4);
        
        if (codigoCurto && codigoCurto.length <= 4) {
          return `${codigoCurto} • ${origem}`;
        }
      } catch (e) {
        // Se não conseguir fazer parse, continua
      }
    }
    
    // Se não encontrou no dados_ifood, tenta extrair das últimas 4 posições do plataforma_pedido_id
    if (pedido.plataforma_pedido_id) {
      const codigo = pedido.plataforma_pedido_id.slice(-4);
      if (codigo.length === 4 && /^\d+$/.test(codigo)) {
        return `${codigo} • ${origem}`;
      }
    }
    
    // Se não encontrou código curto, tenta extrair do numero_pedido (últimas 4 posições se for hash)
    if (pedido.numero_pedido) {
      // Se o numero_pedido parece ser um hash (muito longo), pega as últimas 4 posições
      if (pedido.numero_pedido.length > 8) {
        const codigo = pedido.numero_pedido.slice(-4);
        if (/^\d+$/.test(codigo)) {
          return `${codigo} • ${origem}`;
        }
      } else if (pedido.numero_pedido.length <= 4) {
        // Se já é curto, usa direto
        return `${pedido.numero_pedido} • ${origem}`;
      }
    }
  }
  
  // Para outras origens ou se não encontrou código curto, mostra número do pedido + origem
  return `${pedido.numero_pedido || pedido.id.substring(0, 8)} • ${origem}`;
};


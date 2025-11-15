/**
 * Serviço de notificações em tempo real para novas entregas
 */

import { supabase } from '../config/supabase';
import { Pedido } from '../types';

export interface NotificacaoListener {
  onNovaEntrega: (pedido: Pedido) => void;
  onEntregaAtualizada: (pedido: Pedido) => void;
}

class NotificacaoService {
  private channel: any = null;
  private listeners: NotificacaoListener[] = [];
  private motoboyId: string | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private isReconnecting: boolean = false;
  private pollInterval: NodeJS.Timeout | null = null;
  private lastCheckedPedidoId: string | null = null;
  private pedidosNotificados: Set<string> = new Set(); // Rastrear pedidos já notificados

  /**
   * Inicia o serviço de notificações para um motoboy
   */
  iniciar(motoboyId: string) {
    // Prevenir múltiplas inicializações
    if (this.channel && this.motoboyId === motoboyId && !this.isReconnecting) {
      return;
    }

    // Verificar se supabase está disponível antes de iniciar
    if (!supabase || !supabase.channel) {
      console.warn('Supabase não está disponível, não é possível iniciar notificações');
      return;
    }

    this.parar();
    this.motoboyId = motoboyId;

    // Usar setTimeout para não bloquear a thread principal
    setTimeout(() => {
      try {
        // Canal Realtime para novas entregas
        this.channel = supabase
      .channel(`notificacoes-motoboy-${motoboyId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'pedidos',
        },
        async (payload: any) => {
          try {
            const novoPedido = payload.new as Pedido;
            
            if (novoPedido.status !== 'pronto' || novoPedido.motoboy_id) {
              return;
            }
            
            const { data: pedidoCompleto, error } = await supabase
              .from('pedidos')
              .select(`*, loja:lojas(id, nome, endereco, telefone)`)
              .eq('id', novoPedido.id)
              .single();

            if (error || !pedidoCompleto) return;

            this.notificarNovaEntrega(pedidoCompleto as Pedido);
          } catch (error) {
            console.error('Erro ao processar nova entrega:', error);
          }
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'pedidos',
          filter: `motoboy_id=eq.${motoboyId}`,
        },
        async (payload: any) => {
          try {
            const pedidoAtualizado = payload.new as Pedido;
            const { data: pedidoCompleto, error } = await supabase
              .from('pedidos')
              .select(`*, loja:lojas(id, nome, endereco, telefone)`)
              .eq('id', pedidoAtualizado.id)
              .single();

            if (error || !pedidoCompleto) return;

            this.listeners.forEach((listener) =>
              listener.onEntregaAtualizada(pedidoCompleto as Pedido),
            );
          } catch (error) {
            console.error('Erro ao processar entrega atualizada:', error);
          }
        },
      )
      .subscribe((status: string, err?: any) => {
        if (status === 'SUBSCRIBED') {
          if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
          }
          this.isReconnecting = false;
          this.iniciarPolling();
          return;
        }
        
        if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') && !this.isReconnecting) {
          this.isReconnecting = true;
          this.reconnectTimeout = setTimeout(() => {
            if (this.motoboyId && this.isReconnecting) {
              this.iniciar(this.motoboyId);
            }
          }, 10000);
        }
      });
      } catch (error) {
        console.error('Erro ao iniciar serviço de notificações:', error);
        // Tentar novamente após 5 segundos em caso de erro
        setTimeout(() => {
          if (this.motoboyId) {
            this.iniciar(this.motoboyId);
          }
        }, 5000);
      }
    }, 100); // Pequeno delay para não bloquear a inicialização
  }

  parar() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
    
    this.isReconnecting = false;
    
    if (this.channel) {
      supabase.removeChannel(this.channel);
      this.channel = null;
    }
    this.motoboyId = null;
    this.lastCheckedPedidoId = null;
    // NÃO limpar pedidosNotificados para manter histórico mesmo após reinicialização
  }

  /**
   * Polling como fallback quando Realtime não funciona
   */
  private iniciarPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }

    // Primeira verificação imediata
    this.verificarPedidos();

    // Verificar a cada 10 segundos
    this.pollInterval = setInterval(() => {
      this.verificarPedidos();
    }, 10000);
  }

  private async verificarPedidos() {
    if (!this.motoboyId || this.listeners.length === 0) {
      return;
    }

    try {
      const { data: pedidos, error } = await supabase
        .from('pedidos')
        .select(`*, loja:lojas(id, nome, endereco, telefone)`)
        .eq('status', 'pronto')
        .is('motoboy_id', null)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error || !pedidos || pedidos.length === 0) {
        return;
      }

      // Se é a primeira verificação, apenas salvar o ID do pedido mais recente
      if (!this.lastCheckedPedidoId) {
        this.lastCheckedPedidoId = pedidos[0].id;
        return;
      }

      // Verificar se há um pedido novo (diferente do último verificado)
      const novoPedido = pedidos.find((p) => p.id !== this.lastCheckedPedidoId);

      if (novoPedido) {
        this.lastCheckedPedidoId = novoPedido.id;
        this.notificarNovaEntrega(novoPedido as Pedido);
      }
    } catch (error) {
      console.error('Erro no polling de pedidos:', error);
    }
  }

  private async notificarNovaEntrega(pedido: Pedido) {
    if (this.listeners.length === 0) {
      return;
    }

    // Verificar se o pedido já foi notificado para este motoboy
    const chaveNotificacao = `${this.motoboyId}-${pedido.id}`;
    if (this.pedidosNotificados.has(chaveNotificacao)) {
      return; // Já foi notificado, não notificar novamente
    }

    // Verificar no banco se já foi notificado (para persistência entre reinicializações)
    try {
      const { data: notificacaoExistente } = await supabase
        .from('notificacoes_pedidos')
        .select('id')
        .eq('motoboy_id', this.motoboyId)
        .eq('pedido_id', pedido.id)
        .single();

      if (notificacaoExistente) {
        // Já foi notificado anteriormente, adicionar ao set e não notificar
        this.pedidosNotificados.add(chaveNotificacao);
        return;
      }

      // Registrar notificação no banco
      await supabase
        .from('notificacoes_pedidos')
        .insert({
          motoboy_id: this.motoboyId,
          pedido_id: pedido.id,
          notificado_em: new Date().toISOString(),
        });

      // Adicionar ao set de notificados
      this.pedidosNotificados.add(chaveNotificacao);

      // Notificar listeners
      this.listeners.forEach((listener) => {
        try {
          listener.onNovaEntrega(pedido);
        } catch (error) {
          console.error('Erro ao notificar listener:', error);
        }
      });
    } catch (error) {
      // Se a tabela não existir ou houver erro, continuar com a notificação
      // mas usar apenas o set em memória
      if (!this.pedidosNotificados.has(chaveNotificacao)) {
        this.pedidosNotificados.add(chaveNotificacao);
        this.listeners.forEach((listener) => {
          try {
            listener.onNovaEntrega(pedido);
          } catch (err) {
            console.error('Erro ao notificar listener:', err);
          }
        });
      }
    }
  }

  /**
   * Adiciona um listener para notificações
   */
  adicionarListener(listener: NotificacaoListener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  /**
   * Busca entregas disponíveis para aceitar (sem motoboy atribuído)
   */
  async buscarEntregasDisponiveis(): Promise<Pedido[]> {
    if (!this.motoboyId) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select(`*, loja:lojas(id, nome, endereco, telefone)`)
        .eq('status', 'pronto')
        .is('motoboy_id', null)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar entregas disponíveis:', error);
      return [];
    }
  }
}

export const notificacaoService = new NotificacaoService();

/**
 * Hook para gerenciar notificações de novas entregas
 */

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '../../store/authStore';
import { notificacaoService } from '../../services/notificacaoService';
import { Pedido } from '../../types';

export const useNotificacoes = () => {
  const { motoboy, initialized } = useAuthStore();
  const [novaEntrega, setNovaEntrega] = useState<Pedido | null>(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [countdown, setCountdown] = useState(5);


  useEffect(() => {
    // Aguardar inicialização completa antes de iniciar notificações
    if (!initialized || !motoboy?.id) {
      return;
    }

    // Verificar se o serviço está disponível antes de usar
    try {
      // Registrar listener antes de iniciar o serviço
      const unsubscribe = notificacaoService.adicionarListener({
        onNovaEntrega: (pedido: Pedido) => {
          setNovaEntrega(pedido);
          setMostrarModal(true);
          setCountdown(5);
        },
        onEntregaAtualizada: (pedido: Pedido) => {
          // Atualizar entrega se necessário
        },
      });
      
      // Iniciar o serviço (ele verifica internamente se Supabase está disponível)
      notificacaoService.iniciar(motoboy.id);

      // Limpar ao desmontar
      return () => {
        try {
          unsubscribe();
        } catch (error) {
          console.warn('Erro ao remover listener:', error);
        }
      };
    } catch (error) {
      console.warn('Erro ao configurar notificações:', error);
      // Retornar função vazia para não quebrar o useEffect
      return () => {};
    }
  }, [initialized, motoboy?.id]);

  // Countdown timer
  useEffect(() => {
    if (!mostrarModal) {
      setCountdown(5); // Reset countdown quando modal fecha
      return;
    }

    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [mostrarModal]); // Removido countdown das dependências para evitar loop infinito

  const aceitarEntrega = useCallback(async () => {
    if (!novaEntrega || !motoboy?.id) {
      console.error('Erro: novaEntrega ou motoboy.id não disponível');
      return;
    }

    try {
      const { supabase } = await import('../../config/supabase');
      
      // Verificar se o pedido ainda está disponível (não foi aceito por outro motoboy)
      const { data: pedidoAtual, error: checkError } = await supabase
        .from('pedidos')
        .select('id, motoboy_id, status')
        .eq('id', novaEntrega.id)
        .single();

      if (checkError) throw checkError;

      if (pedidoAtual.motoboy_id) {
        // Pedido já foi aceito por outro motoboy
        setMostrarModal(false);
        setNovaEntrega(null);
        return;
      }

      // Atualizar pedido atribuindo ao motoboy
      const { error } = await supabase
        .from('pedidos')
        .update({
          motoboy_id: motoboy.id,
          status: 'saiu_entrega',
          updated_at: new Date().toISOString(),
        })
        .eq('id', novaEntrega.id)
        .is('motoboy_id', null); // Apenas atualizar se ainda não tiver motoboy

      if (error) throw error;

      setMostrarModal(false);
      setNovaEntrega(null);
    } catch (error: any) {
      console.error('Erro ao aceitar entrega:', error);
      // Fechar modal mesmo em caso de erro
      setMostrarModal(false);
      setNovaEntrega(null);
    }
  }, [novaEntrega, motoboy?.id]);

  const recusarEntrega = useCallback(() => {
    setMostrarModal(false);
    setNovaEntrega(null);
    setCountdown(5);
  }, []);

  return {
    novaEntrega,
    mostrarModal,
    countdown,
    aceitarEntrega,
    recusarEntrega,
  };
};


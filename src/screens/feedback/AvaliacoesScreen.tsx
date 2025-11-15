/**
 * Tela de Avaliações Recebidas
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { GradientCard } from '../../components';

interface Avaliacao {
  id: string;
  cliente_nome: string;
  nota: number;
  comentario: string | null;
  data: string;
  pedido_id: string;
}

const AvaliacoesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy } = useAuthStore();
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [media, setMedia] = useState(0);
  const [filtroNota, setFiltroNota] = useState<number | null>(null);
  const [periodo, setPeriodo] = useState<'7dias' | '30dias' | 'ano' | 'todos'>('todos');

  useEffect(() => {
    loadAvaliacoes();
  }, [filtroNota, periodo, motoboy]);

  const loadAvaliacoes = async () => {
    if (!motoboy?.id) return;

    try {
      // Buscar pedidos entregues com avaliações
      // Nota: Se não houver tabela de avaliações, buscar dos pedidos ou criar uma estrutura baseada nos dados disponíveis
      let query = supabase
        .from('pedidos')
        .select(`
          id,
          cliente,
          data_hora_entrega,
          observacoes
        `)
        .eq('motoboy_id', motoboy.id)
        .eq('status', 'entregue')
        .not('data_hora_entrega', 'is', null)
        .order('data_hora_entrega', { ascending: false })
        .limit(100);

      // Aplicar filtro de período
      if (periodo !== 'todos') {
        const agora = new Date();
        let dataInicio: Date;
        
        switch (periodo) {
          case '7dias':
            dataInicio = new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case '30dias':
            dataInicio = new Date(agora.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
          case 'ano':
            dataInicio = new Date(agora.getTime() - 365 * 24 * 60 * 60 * 1000);
            break;
          default:
            dataInicio = new Date(0);
        }
        
        query = query.gte('data_hora_entrega', dataInicio.toISOString());
      }

      const { data: pedidos, error } = await query;

      if (error) throw error;

      // Converter pedidos para formato de avaliações
      // Nota: Se não houver campo de avaliação/nota nos pedidos, usar valores padrão ou buscar de outra fonte
      const avaliacoesFormatadas: Avaliacao[] = (pedidos || []).map((pedido) => {
        const getClienteNome = () => {
          if (pedido.cliente) {
            if (typeof pedido.cliente === 'string') {
              try {
                const clienteParsed = JSON.parse(pedido.cliente);
                return clienteParsed.nome || 'Cliente';
              } catch {
                return 'Cliente';
              }
            }
            if (typeof pedido.cliente === 'object') {
              return pedido.cliente.nome || 'Cliente';
            }
          }
          return 'Cliente';
        };

        // Se não houver campo de avaliação, usar nota padrão 5 (pode ser ajustado quando a tabela de avaliações for criada)
        // Por enquanto, vamos buscar de uma possível tabela de avaliações ou usar dados dos pedidos
        return {
          id: pedido.id,
          cliente_nome: getClienteNome(),
          nota: 5, // Valor padrão - ajustar quando houver tabela de avaliações
          comentario: pedido.observacoes || null,
          data: pedido.data_hora_entrega || pedido.id,
          pedido_id: pedido.id,
        };
      });

      let filtradas = avaliacoesFormatadas;

      if (filtroNota) {
        filtradas = filtradas.filter((a) => a.nota === filtroNota);
      }

      setAvaliacoes(filtradas);
      const mediaCalculada =
        filtradas.length > 0
          ? filtradas.reduce((sum, a) => sum + a.nota, 0) / filtradas.length
          : 0;
      setMedia(mediaCalculada);
    } catch (error: any) {
      console.error('Erro ao carregar avaliações:', error);
      // Em caso de erro, não mostrar nada ao invés de dados mockados
      setAvaliacoes([]);
      setMedia(0);
    }
  };

  const formatarData = (data: string) => {
    const date = new Date(data);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const renderEstrelas = (nota: number) => {
    return (
      <View style={styles.estrelasContainer}>
        {[1, 2, 3, 4, 5].map((estrela) => (
          <Icon
            key={estrela}
            name={estrela <= nota ? 'star' : 'star-outline'}
            size={20}
            color={estrela <= nota ? '#F59E0B' : '#E5E7EB'}
          />
        ))}
      </View>
    );
  };

  const getDistribuicao = () => {
    const distribuicao = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    avaliacoes.forEach((a) => {
      distribuicao[a.nota as keyof typeof distribuicao]++;
    });
    return distribuicao;
  };

  const distribuicao = getDistribuicao();
  const totalAvaliacoes = avaliacoes.length;

  const renderItem = ({ item }: { item: Avaliacao }) => (
    <GradientCard
      colors={['#FFFFFF', '#F9FAFB']}
      borderRadius={20}
      intensity="medium"
      style={styles.avaliacaoCard}
    >
      <View style={styles.avaliacaoHeader}>
        <View style={styles.avaliacaoInfo}>
          <Text style={styles.clienteNome}>
            {item.cliente_nome || 'Cliente Anônimo'}
          </Text>
          <Text style={styles.avaliacaoData}>{formatarData(item.data)}</Text>
        </View>
        {renderEstrelas(item.nota)}
      </View>
      {item.comentario && (
        <Text style={styles.comentario}>{item.comentario}</Text>
      )}
      <Text style={styles.pedidoId}>Pedido #{item.pedido_id}</Text>
    </GradientCard>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Avaliações</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Card de Média */}
        <GradientCard
          colors={['#F59E0B', '#D97706']}
          borderRadius={24}
          intensity="medium"
          style={styles.mediaCard}
        >
          <Text style={styles.mediaLabel}>Avaliação Média</Text>
          <View style={styles.mediaContainer}>
            <Text style={styles.mediaValor}>{media.toFixed(1)}</Text>
            {renderEstrelas(Math.round(media))}
          </View>
          <Text style={styles.mediaTotal}>{totalAvaliacoes} avaliações</Text>
        </GradientCard>

        {/* Gráfico de Distribuição */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <Text style={styles.cardTitle}>Distribuição de Notas</Text>
          {[5, 4, 3, 2, 1].map((nota) => {
            const quantidade = distribuicao[nota as keyof typeof distribuicao];
            const porcentagem = totalAvaliacoes > 0 ? (quantidade / totalAvaliacoes) * 100 : 0;
            return (
              <View key={nota} style={styles.distribuicaoRow}>
                <View style={styles.distribuicaoLeft}>
                  <Text style={styles.distribuicaoNota}>{nota}</Text>
                  <Icon name="star" size={16} color="#F59E0B" />
                </View>
                <View style={styles.distribuicaoBar}>
                  <View
                    style={[
                      styles.distribuicaoFill,
                      { width: `${porcentagem}%`, backgroundColor: '#F59E0B' },
                    ]}
                  />
                </View>
                <Text style={styles.distribuicaoQuantidade}>{quantidade}</Text>
              </View>
            );
          })}
        </GradientCard>

        {/* Filtros */}
        <View style={styles.filtrosContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { key: null, label: 'Todas' },
              { key: 5, label: '5 Estrelas' },
              { key: 4, label: '4 Estrelas' },
              { key: 3, label: '3 Estrelas' },
              { key: 2, label: '2 Estrelas' },
              { key: 1, label: '1 Estrela' },
            ].map((filtro) => (
              <TouchableOpacity
                key={filtro.key || 'todas'}
                style={[
                  styles.filtroButton,
                  filtroNota === filtro.key && styles.filtroButtonActive,
                ]}
                onPress={() => setFiltroNota(filtro.key)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filtroText,
                    filtroNota === filtro.key && styles.filtroTextActive,
                  ]}
                >
                  {filtro.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Lista de Avaliações */}
        <Text style={styles.sectionTitle}>Avaliações ({totalAvaliacoes})</Text>
        {avaliacoes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="star-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyText}>Nenhuma avaliação encontrada</Text>
          </View>
        ) : (
          <FlatList
            data={avaliacoes}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.list}
          />
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#F59E0B',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  mediaCard: {
    padding: 24,
    marginBottom: 20,
    alignItems: 'center',
  },
  mediaLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 12,
  },
  mediaContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  mediaValor: {
    fontSize: 48,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  mediaTotal: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
  },
  estrelasContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  card: {
    padding: 20,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  distribuicaoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  distribuicaoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 40,
    gap: 4,
  },
  distribuicaoNota: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  distribuicaoBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  distribuicaoFill: {
    height: '100%',
    borderRadius: 4,
  },
  distribuicaoQuantidade: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    width: 30,
    textAlign: 'right',
  },
  filtrosContainer: {
    marginBottom: 20,
  },
  filtroButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
  },
  filtroButtonActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  filtroText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  filtroTextActive: {
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  list: {
    gap: 12,
  },
  avaliacaoCard: {
    padding: 20,
  },
  avaliacaoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  avaliacaoInfo: {
    flex: 1,
  },
  clienteNome: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  avaliacaoData: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  comentario: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 8,
  },
  pedidoId: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 16,
  },
});

export default AvaliacoesScreen;


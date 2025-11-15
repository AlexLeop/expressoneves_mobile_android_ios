/**
 * Tela de Histórico de Pagamentos
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { GradientCard } from '../../components';

interface Pagamento {
  id: string;
  data_pagamento: string;
  valor: number;
  periodo_referencia: string;
  status: 'pago' | 'pendente' | 'processando';
  metodo_pagamento: string;
  comprovante_url?: string;
}

const HistoricoPagamentosScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy } = useAuthStore();
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<'todos' | 'pago' | 'pendente'>('todos');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPagamentos();
  }, [filtroStatus, motoboy]);

  const loadPagamentos = async () => {
    if (!motoboy?.id) return;

    setLoading(true);
    try {
      // Buscar jornadas finalizadas para calcular pagamentos
      // Nota: Se houver tabela de pagamentos específica, usar ela
      const { data: jornadas, error } = await supabase
        .from('jornadas')
        .select('*')
        .eq('motoboy_id', motoboy.id)
        .eq('status', 'finalizada')
        .order('data', { ascending: false })
        .limit(50);

      if (error) throw error;

      // Converter jornadas em pagamentos
      // Agrupar por mês para criar períodos de pagamento
      const pagamentosPorMes = new Map<string, Pagamento>();

      (jornadas || []).forEach((jornada) => {
        const dataJornada = new Date(jornada.data);
        const mesAno = `${dataJornada.getMonth() + 1}/${dataJornada.getFullYear()}`;
        const primeiroDia = new Date(dataJornada.getFullYear(), dataJornada.getMonth(), 1);
        const ultimoDia = new Date(dataJornada.getFullYear(), dataJornada.getMonth() + 1, 0);
        
        const periodoRef = `${primeiroDia.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })} - ${ultimoDia.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
        
        const valorTotal = (jornada.valor_total || jornada.valor_corridas || 0) + (jornada.valor_diaria || 0);
        
        if (pagamentosPorMes.has(mesAno)) {
          const pagamentoExistente = pagamentosPorMes.get(mesAno)!;
          pagamentoExistente.valor += valorTotal;
        } else {
          pagamentosPorMes.set(mesAno, {
            id: mesAno,
            data_pagamento: ultimoDia.toISOString(),
            valor: valorTotal,
            periodo_referencia: periodoRef,
            status: 'pago', // Assumindo que jornadas finalizadas = pagas
            metodo_pagamento: 'PIX', // Valor padrão - ajustar quando houver campo específico
          });
        }
      });

      const pagamentosArray = Array.from(pagamentosPorMes.values());

      const filtrados =
        filtroStatus === 'todos'
          ? pagamentosArray
          : pagamentosArray.filter((p) => p.status === filtroStatus);

      setPagamentos(filtrados);
    } catch (error: any) {
      console.error('Erro ao carregar pagamentos:', error);
      setPagamentos([]);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pago':
        return '#10B981';
      case 'pendente':
        return '#F59E0B';
      case 'processando':
        return '#3B82F6';
      default:
        return '#6B7280';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pago':
        return 'Pago';
      case 'pendente':
        return 'Pendente';
      case 'processando':
        return 'Processando';
      default:
        return status;
    }
  };

  const renderItem = ({ item }: { item: Pagamento }) => (
    <GradientCard
      colors={['#FFFFFF', '#F9FAFB']}
      borderRadius={20}
      intensity="medium"
      style={styles.pagamentoCard}
    >
      <View style={styles.pagamentoHeader}>
        <View style={styles.pagamentoInfo}>
          <Text style={styles.pagamentoValor}>{formatCurrency(item.valor)}</Text>
          <Text style={styles.pagamentoPeriodo}>{item.periodo_referencia}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: `${getStatusColor(item.status)}20` },
          ]}
        >
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusLabel(item.status)}
          </Text>
        </View>
      </View>
      <View style={styles.pagamentoDetails}>
        <View style={styles.detailRow}>
          <Icon name="calendar" size={16} color="#6B7280" />
          <Text style={styles.detailText}>Data: {formatDate(item.data_pagamento)}</Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="credit-card" size={16} color="#6B7280" />
          <Text style={styles.detailText}>{item.metodo_pagamento}</Text>
        </View>
      </View>
      {item.comprovante_url && (
        <TouchableOpacity style={styles.comprovanteButton}>
          <Icon name="file-document" size={16} color="#F97316" />
          <Text style={styles.comprovanteText}>Ver Comprovante</Text>
        </TouchableOpacity>
      )}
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
        <Text style={styles.headerTitle}>Pagamentos</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Filtros */}
        <View style={styles.filtrosContainer}>
          {[
            { key: 'todos', label: 'Todos' },
            { key: 'pago', label: 'Pagos' },
            { key: 'pendente', label: 'Pendentes' },
          ].map((filtro) => (
            <TouchableOpacity
              key={filtro.key}
              style={[
                styles.filtroButton,
                filtroStatus === filtro.key && styles.filtroButtonActive,
              ]}
              onPress={() => setFiltroStatus(filtro.key as any)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filtroText,
                  filtroStatus === filtro.key && styles.filtroTextActive,
                ]}
              >
                {filtro.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Resumo */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.resumoCard}
        >
          <Text style={styles.resumoTitle}>Total Recebido</Text>
          <Text style={styles.resumoValor}>
            {formatCurrency(
              pagamentos.filter((p) => p.status === 'pago').reduce((sum, p) => sum + p.valor, 0)
            )}
          </Text>
          <View style={styles.resumoStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {pagamentos.filter((p) => p.status === 'pago').length}
              </Text>
              <Text style={styles.statLabel}>Pagos</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {pagamentos.filter((p) => p.status === 'pendente').length}
              </Text>
              <Text style={styles.statLabel}>Pendentes</Text>
            </View>
          </View>
        </GradientCard>

        {/* Lista de Pagamentos */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Carregando...</Text>
          </View>
        ) : pagamentos.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="wallet-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyText}>Nenhum pagamento encontrado</Text>
          </View>
        ) : (
          <FlatList
            data={pagamentos}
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
    backgroundColor: '#10B981',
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
  filtrosContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  filtroButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  filtroButtonActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  filtroText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  filtroTextActive: {
    color: '#FFFFFF',
  },
  resumoCard: {
    padding: 20,
    marginBottom: 20,
  },
  resumoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  resumoValor: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  resumoStats: {
    flexDirection: 'row',
    gap: 24,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  list: {
    gap: 12,
  },
  pagamentoCard: {
    padding: 20,
  },
  pagamentoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  pagamentoInfo: {
    flex: 1,
  },
  pagamentoValor: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  pagamentoPeriodo: {
    fontSize: 13,
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pagamentoDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#6B7280',
  },
  comprovanteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  comprovanteText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F97316',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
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

export default HistoricoPagamentosScreen;


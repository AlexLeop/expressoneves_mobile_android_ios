/**
 * Tela de Extrato de Ganhos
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

interface Transacao {
  id: string;
  tipo: 'entrega' | 'diaria' | 'bonus' | 'desconto';
  descricao: string;
  valor: number;
  data: string;
  status: 'pago' | 'pendente';
  pedido_id?: string;
}

const ExtratoGanhosScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy } = useAuthStore();
  const [periodo, setPeriodo] = useState<'hoje' | 'semana' | 'mes' | 'anterior' | 'custom'>('mes');
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransacoes();
  }, [periodo, motoboy]);

  const loadTransacoes = async () => {
    if (!motoboy?.id) return;

    setLoading(true);
    try {
      // Calcular datas do período
      const agora = new Date();
      let dataInicio: Date;
      let dataFim = agora;

      switch (periodo) {
        case 'hoje':
          dataInicio = new Date(agora.setHours(0, 0, 0, 0));
          break;
        case 'semana':
          dataInicio = new Date(agora);
          dataInicio.setDate(dataInicio.getDate() - 7);
          break;
        case 'mes':
          dataInicio = new Date(agora.getFullYear(), agora.getMonth(), 1);
          break;
        case 'anterior':
          dataInicio = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
          dataFim = new Date(agora.getFullYear(), agora.getMonth(), 0);
          break;
        default:
          dataInicio = new Date(agora.getFullYear(), agora.getMonth(), 1);
      }

      // Buscar entregas do período
      const { data: entregas, error: entregasError } = await supabase
        .from('pedidos')
        .select('id, numero_pedido, valor_frete, created_at, status')
        .eq('motoboy_id', motoboy.id)
        .eq('status', 'entregue')
        .gte('created_at', dataInicio.toISOString())
        .lte('created_at', dataFim.toISOString())
        .order('created_at', { ascending: false });

      if (entregasError) throw entregasError;

      // Buscar diárias do período
      const { data: jornadas, error: jornadasError } = await supabase
        .from('jornadas')
        .select('id, valor_diaria, valor_corridas, valor_total, data, status')
        .eq('motoboy_id', motoboy.id)
        .eq('status', 'finalizada')
        .gte('data', dataInicio.toISOString().split('T')[0])
        .lte('data', dataFim.toISOString().split('T')[0])
        .order('data', { ascending: false });

      if (jornadasError) throw jornadasError;

      // Combinar transações
      const transacoesCombinadas: Transacao[] = [];

      // Adicionar entregas
      entregas?.forEach((entrega) => {
        transacoesCombinadas.push({
          id: entrega.id,
          tipo: 'entrega',
          descricao: `Entrega #${entrega.numero_pedido}`,
          valor: entrega.valor_frete || 0,
          data: entrega.created_at,
          status: 'pago',
          pedido_id: entrega.id,
        });
      });

      // Adicionar diárias
      jornadas?.forEach((jornada) => {
        if (jornada.valor_diaria) {
          transacoesCombinadas.push({
            id: `diaria-${jornada.id}`,
            tipo: 'diaria',
            descricao: `Diária - ${new Date(jornada.data).toLocaleDateString('pt-BR')}`,
            valor: jornada.valor_diaria,
            data: jornada.data,
            status: 'pago',
          });
        }
      });

      // Ordenar por data
      transacoesCombinadas.sort(
        (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()
      );

      setTransacoes(transacoesCombinadas);
      setTotal(transacoesCombinadas.reduce((sum, t) => sum + t.valor, 0));
    } catch (error: any) {
      console.error('Erro ao carregar transações:', error);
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

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'entrega':
        return 'package-variant';
      case 'diaria':
        return 'calendar-clock';
      case 'bonus':
        return 'gift';
      case 'desconto':
        return 'minus-circle';
      default:
        return 'currency-usd';
    }
  };

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case 'entrega':
        return '#3B82F6';
      case 'diaria':
        return '#F97316';
      case 'bonus':
        return '#10B981';
      case 'desconto':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const periodos = [
    { key: 'hoje', label: 'Hoje' },
    { key: 'semana', label: 'Esta Semana' },
    { key: 'mes', label: 'Este Mês' },
    { key: 'anterior', label: 'Mês Anterior' },
  ];

  const renderItem = ({ item }: { item: Transacao }) => (
    <View style={styles.transacaoCard}>
      <View style={[styles.transacaoIcon, { backgroundColor: `${getTipoColor(item.tipo)}15` }]}>
        <Icon name={getTipoIcon(item.tipo)} size={24} color={getTipoColor(item.tipo)} />
      </View>
      <View style={styles.transacaoContent}>
        <Text style={styles.transacaoDescricao}>{item.descricao}</Text>
        <Text style={styles.transacaoData}>
          {formatDate(item.data)} às {formatTime(item.data)}
        </Text>
      </View>
      <View style={styles.transacaoValor}>
        <Text
          style={[
            styles.transacaoValorText,
            { color: item.tipo === 'desconto' ? '#EF4444' : '#10B981' },
          ]}
        >
          {item.tipo === 'desconto' ? '-' : '+'}
          {formatCurrency(Math.abs(item.valor))}
        </Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: item.status === 'pago' ? '#10B98120' : '#F59E0B20' },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: item.status === 'pago' ? '#10B981' : '#F59E0B' },
            ]}
          >
            {item.status === 'pago' ? 'Pago' : 'Pendente'}
          </Text>
        </View>
      </View>
    </View>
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
        <Text style={styles.headerTitle}>Ganhos</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Ações Rápidas */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('HistoricoPagamentos' as never)}
          >
            <Icon name="history" size={20} color="#F97316" />
            <Text style={styles.quickActionText}>Histórico</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Relatorios' as never)}
          >
            <Icon name="chart-line" size={20} color="#F97316" />
            <Text style={styles.quickActionText}>Relatórios</Text>
          </TouchableOpacity>
        </View>

        {/* Seletor de Período */}
        <View style={styles.periodoContainer}>
          {periodos.map((p) => (
            <TouchableOpacity
              key={p.key}
              style={[styles.periodoButton, periodo === p.key && styles.periodoButtonActive]}
              onPress={() => setPeriodo(p.key as any)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.periodoText,
                  periodo === p.key && styles.periodoTextActive,
                ]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Card de Total */}
        <GradientCard
          colors={['#F97316', '#EA580C']}
          borderRadius={24}
          intensity="medium"
          style={styles.totalCard}
        >
          <Text style={styles.totalLabel}>Total do Período</Text>
          <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
          <View style={styles.totalBreakdown}>
            <View style={styles.breakdownItem}>
              <Icon name="package-variant" size={16} color="rgba(255,255,255,0.9)" />
              <Text style={styles.breakdownText}>
                {transacoes.filter((t) => t.tipo === 'entrega').length} entregas
              </Text>
            </View>
            <View style={styles.breakdownItem}>
              <Icon name="calendar-clock" size={16} color="rgba(255,255,255,0.9)" />
              <Text style={styles.breakdownText}>
                {transacoes.filter((t) => t.tipo === 'diaria').length} diárias
              </Text>
            </View>
          </View>
        </GradientCard>

        {/* Lista de Transações */}
        <View style={styles.transacoesSection}>
          <Text style={styles.sectionTitle}>Transações</Text>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Carregando...</Text>
            </View>
          ) : transacoes.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Icon name="wallet-outline" size={64} color="#9CA3AF" />
              <Text style={styles.emptyText}>Nenhuma transação encontrada</Text>
            </View>
          ) : (
            <FlatList
              data={transacoes}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>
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
    backgroundColor: '#F97316',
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
  periodoContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  periodoButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  periodoButtonActive: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  periodoText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodoTextActive: {
    color: '#FFFFFF',
  },
  totalCard: {
    padding: 24,
    marginBottom: 24,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  totalValue: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  totalBreakdown: {
    flexDirection: 'row',
    gap: 16,
  },
  breakdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  breakdownText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  transacoesSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  transacaoCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  transacaoIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  transacaoContent: {
    flex: 1,
  },
  transacaoDescricao: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  transacaoData: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  transacaoValor: {
    alignItems: 'flex-end',
  },
  transacaoValorText: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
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
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F97316',
  },
});

export default ExtratoGanhosScreen;


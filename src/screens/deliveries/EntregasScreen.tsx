/**
 * Tela de Entregas - Layout exato do design de referência
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { Pedido } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, SHADOWS } from '../../constants';
import { formatNumeroPedido } from '../../utils/pedidoUtils';

type FilterStatus = 'ativas' | 'disponiveis' | 'concluidas';

const EntregasScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy } = useAuthStore();
  const [entregas, setEntregas] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterStatus>('ativas');

  const loadEntregas = async () => {
    if (!motoboy?.id) return;

    setLoading(true);
    try {
      if (filter === 'disponiveis') {
        // Entregas disponíveis (sem motoboy)
        const { data, error } = await supabase
          .from('pedidos')
          .select(`
            *,
            loja:lojas(id, nome, endereco, telefone)
          `)
          .is('motoboy_id', null)
          .in('status', ['pronto', 'preparando', 'confirmado'])
          .order('data_hora_pedido', { ascending: false });

        if (error) throw error;
        setEntregas(data || []);
      } else if (filter === 'ativas') {
        // Entregas ativas (pendentes e em andamento)
        const { data: pendentes, error: pendentesError } = await supabase
          .from('pedidos')
          .select(`
            *,
            loja:lojas(id, nome, endereco, telefone)
          `)
          .eq('motoboy_id', motoboy.id)
          .in('status', ['pronto', 'preparando', 'confirmado'])
          .order('data_hora_pedido', { ascending: false });

        if (pendentesError) throw pendentesError;

        const { data: emAndamento, error: emAndamentoError } = await supabase
          .from('pedidos')
          .select(`
            *,
            loja:lojas(id, nome, endereco, telefone)
          `)
          .eq('motoboy_id', motoboy.id)
          .in('status', ['saiu_entrega'])
          .order('data_hora_pedido', { ascending: false });

        if (emAndamentoError) throw emAndamentoError;

        setEntregas([...(pendentes || []), ...(emAndamento || [])]);
      } else {
        // Concluídas
        const hoje = new Date().toISOString().split('T')[0];
        const { data, error } = await supabase
          .from('pedidos')
          .select(`
            *,
            loja:lojas(id, nome, endereco, telefone)
          `)
          .eq('motoboy_id', motoboy.id)
          .eq('status', 'entregue')
          .gte('data_hora_entrega', `${hoje}T00:00:00`)
          .order('data_hora_pedido', { ascending: false });

        if (error) throw error;
        setEntregas(data || []);
      }
    } catch (error: any) {
      console.error('Erro ao carregar entregas:', error);
      Alert.alert('Erro', `Erro ao carregar entregas: ${error.message || 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntregas();
  }, [motoboy, filter]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEntregas();
    setRefreshing(false);
  };

  const formatCurrency = (value: number | null) => {
    if (!value) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatEndereco = (endereco: any) => {
    if (typeof endereco === 'string') return endereco;
    if (typeof endereco === 'object' && endereco) {
      const parts = [];
      if (endereco.logradouro) parts.push(endereco.logradouro);
      if (endereco.numero) parts.push(endereco.numero);
      if (endereco.bairro) parts.push(endereco.bairro);
      if (parts.length > 0) return parts.join(', ');
      // Se for objeto mas não tem campos esperados, tenta converter para string
      return JSON.stringify(endereco);
    }
    return 'Endereço não informado';
  };

  const getClienteEndereco = (pedido: Pedido) => {
    // O cliente está armazenado como JSON no campo cliente
    if (pedido.cliente) {
      if (typeof pedido.cliente === 'string') {
        try {
          const clienteParsed = JSON.parse(pedido.cliente);
          return formatEndereco(clienteParsed.endereco || clienteParsed);
        } catch {
          return pedido.cliente;
        }
      }
      if (typeof pedido.cliente === 'object') {
        return formatEndereco(pedido.cliente.endereco || pedido.cliente);
      }
    }
    return 'Endereço não informado';
  };

  const getStatusChip = (pedido: Pedido) => {
    const isDisponivel = !pedido.motoboy_id && pedido.status === 'pronto';
    const isEmAndamento = pedido.status === 'saiu_entrega';
    const isConcluida = pedido.status === 'entregue';
    const isPendente = pedido.status === 'pronto' || pedido.status === 'preparando';

    if (isDisponivel) {
      return (
        <View style={[styles.statusChip, styles.statusChipSuccess]}>
          <Text style={[styles.statusChipText, styles.statusChipTextSuccess]}>Disponível</Text>
        </View>
      );
    }
    if (isEmAndamento) {
      return (
        <View style={[styles.statusChip, styles.statusChipInfo]}>
          <Text style={[styles.statusChipText, styles.statusChipTextInfo]}>Em Andamento</Text>
        </View>
      );
    }
    if (isPendente) {
      return (
        <View style={[styles.statusChip, styles.statusChipWarning]}>
          <Text style={[styles.statusChipText, styles.statusChipTextWarning]}>Pendente</Text>
        </View>
      );
    }
    if (isConcluida) {
      return (
        <View style={[styles.statusChip, styles.statusChipTertiary]}>
          <Text style={[styles.statusChipText, styles.statusChipTextTertiary]}>Concluída</Text>
        </View>
      );
    }
    return null;
  };

  const EntregaCard: React.FC<{ entrega: Pedido }> = ({ entrega }) => {
    const pickupAddress = formatEndereco(entrega.loja?.endereco);
    const dropoffAddress = getClienteEndereco(entrega);

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('EntregasDetalhes' as never, { pedido: entrega } as never)}
        activeOpacity={0.9}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {entrega.loja?.nome || 'Origem'}
            </Text>
            <Text style={styles.cardSubtitle} numberOfLines={1}>
              {formatNumeroPedido(entrega)}
            </Text>
          </View>
          {getStatusChip(entrega)}
        </View>

        <View style={styles.routeContainer}>
          <View style={styles.routeIndicator}>
            <View style={styles.routeDotPrimary} />
            <View style={styles.routeLine} />
            <View style={styles.routeDotSecondary} />
          </View>
          <View style={styles.routeAddresses}>
            <View style={styles.routeAddressItem}>
              <Text style={styles.routeAddressLabel}>Retirada</Text>
              <Text style={styles.routeAddressText} numberOfLines={1}>
                {pickupAddress}
              </Text>
            </View>
            <View style={styles.routeAddressItem}>
              <Text style={styles.routeAddressLabel}>Entrega</Text>
              <Text style={styles.routeAddressText} numberOfLines={1}>
                {dropoffAddress}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.cardDistance}>
            {entrega.distancia_km ? `${entrega.distancia_km} km` : 'N/A'}
          </Text>
          <Text style={styles.cardValue}>{formatCurrency(entrega.valor_frete)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const FilterButton: React.FC<{ status: FilterStatus; label: string }> = ({ status, label }) => (
    <TouchableOpacity
      onPress={() => setFilter(status)}
      style={[styles.filterButton, filter === status && styles.filterButtonActive]}
      activeOpacity={0.7}
    >
      <Text
        style={[styles.filterButtonText, filter === status && styles.filterButtonTextActive]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Minhas Entregas</Text>
        <Text style={styles.headerSubtitle}>Gerencie suas corridas ativas e disponíveis.</Text>
      </View>

      {/* Filtros */}
      <View style={styles.filtersContainer}>
        <FilterButton status="ativas" label="Ativas" />
        <FilterButton status="disponiveis" label="Disponíveis" />
        <FilterButton status="concluidas" label="Concluídas" />
      </View>

      {/* Lista */}
      <View style={styles.list}>
        {entregas.length > 0 ? (
          entregas.map((entrega) => <EntregaCard key={entrega.id} entrega={entrega} />)
        ) : (
          <View style={styles.emptyContainer}>
            <Icon name="package-variant" size={64} color={COLORS.gray[300]} />
            <Text style={styles.emptyText}>Nenhuma entrega encontrada.</Text>
            <Text style={styles.emptySubtext}>Verifique novamente mais tarde.</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.xl,
    paddingBottom: 100,
  },
  header: {
    marginBottom: SPACING.xl,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: FONT_WEIGHTS.extrabold,
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  filtersContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.gray[100],
    padding: 4,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.xl,
    gap: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.lg,
  },
  filterButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textSecondary,
  },
  filterButtonTextActive: {
    color: COLORS.white,
  },
  list: {
    gap: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
    gap: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardHeaderLeft: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  cardTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  cardSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
  },
  statusChipSuccess: {
    backgroundColor: `${COLORS.success}15`,
  },
  statusChipInfo: {
    backgroundColor: `${COLORS.info}15`,
  },
  statusChipWarning: {
    backgroundColor: `${COLORS.warning}15`,
  },
  statusChipTertiary: {
    backgroundColor: COLORS.gray[100],
  },
  statusChipText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  statusChipTextSuccess: {
    color: COLORS.success,
  },
  statusChipTextInfo: {
    color: COLORS.info,
  },
  statusChipTextWarning: {
    color: COLORS.warning,
  },
  statusChipTextTertiary: {
    color: COLORS.textTertiary,
  },
  routeContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  routeIndicator: {
    alignItems: 'center',
    paddingTop: 4,
    flexShrink: 0,
  },
  routeDotPrimary: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    borderWidth: 4,
    borderColor: `${COLORS.primary}33`,
  },
  routeLine: {
    width: 1,
    flex: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.xs,
    minHeight: 20,
  },
  routeDotSecondary: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.textSecondary,
    borderWidth: 4,
    borderColor: COLORS.gray[200],
  },
  routeAddresses: {
    flex: 1,
    gap: SPACING.sm,
  },
  routeAddressItem: {
    gap: 2,
  },
  routeAddressLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  routeAddressText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  cardDistance: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHTS.medium,
  },
  cardValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.success,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHTS.semibold,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textTertiary,
    marginTop: SPACING.xs,
  },
});

export default EntregasScreen;

/**
 * Dashboard Principal - Menu Screen
 * Layout exato do design de referência
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, SHADOWS } from '../../constants';
import { formatNumeroPedido } from '../../utils/pedidoUtils';

const { width } = Dimensions.get('window');

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    ganhosHoje: 0,
    entregas: 0,
    distancia: 0,
    tempo: '0h 0m',
  });
  const [proximaEntrega, setProximaEntrega] = useState<any>(null);

  const loadStats = async () => {
    if (!motoboy?.id) return;

    try {
      const hoje = new Date().toISOString().split('T')[0];
      
      // Buscar entregas de hoje
      const { data: entregasHoje } = await supabase
        .from('pedidos')
        .select('valor_frete, distancia_km, data_hora_pedido, data_hora_entrega')
        .eq('motoboy_id', motoboy.id)
        .eq('status', 'entregue')
        .gte('data_hora_entrega', `${hoje}T00:00:00`);

      const ganhosHoje = entregasHoje?.reduce((sum, e) => sum + (e.valor_frete || 0), 0) || 0;
      
      // Calcular distância total
      const distanciaTotal = entregasHoje?.reduce((sum, e) => sum + (e.distancia_km || 0), 0) || 0;
      
      // Calcular tempo total trabalhado
      let tempoTotalMinutos = 0;
      if (entregasHoje && entregasHoje.length > 0) {
        entregasHoje.forEach((entrega) => {
          if (entrega.data_hora_pedido && entrega.data_hora_entrega) {
            const inicio = new Date(entrega.data_hora_pedido);
            const fim = new Date(entrega.data_hora_entrega);
            const diffMs = fim.getTime() - inicio.getTime();
            const diffMinutos = Math.round(diffMs / (1000 * 60));
            tempoTotalMinutos += diffMinutos;
          }
        });
      }
      
      const horas = Math.floor(tempoTotalMinutos / 60);
      const minutos = tempoTotalMinutos % 60;
      const tempoFormatado = horas > 0 ? `${horas}h ${minutos}m` : `${minutos}m`;

      // Buscar próxima entrega
      const { data: proxima } = await supabase
        .from('pedidos')
        .select(`
          *,
          loja:lojas(id, nome, endereco, telefone)
        `)
        .eq('motoboy_id', motoboy.id)
        .in('status', ['saiu_entrega', 'pronto', 'preparando'])
        .order('data_hora_pedido', { ascending: true })
        .limit(1)
        .maybeSingle();

      setProximaEntrega(proxima);
      setStats({
        ganhosHoje: ganhosHoje,
        entregas: entregasHoje?.length || 0,
        distancia: Math.round(distanciaTotal * 10) / 10, // Arredondar para 1 casa decimal
        tempo: tempoFormatado,
      });
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  useEffect(() => {
    loadStats();
  }, [motoboy]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const QuickActionButton: React.FC<{ icon: string; label: string; onPress: () => void }> = ({
    icon,
    label,
    onPress,
  }) => (
    <TouchableOpacity onPress={onPress} style={styles.quickActionButton} activeOpacity={0.7}>
      <View style={styles.quickActionIconContainer}>
        <Icon name={icon} size={28} color={COLORS.textSecondary} />
      </View>
      <Text style={styles.quickActionLabel} numberOfLines={1}>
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
        <Text style={styles.headerTitle}>Menu</Text>
        <Text style={styles.headerSubtitle}>Acesso rápido às funcionalidades.</Text>
      </View>

      {/* Ganhos Card */}
      <View style={styles.earningsCard}>
        <View style={styles.earningsHeader}>
          <Text style={styles.earningsLabel}>Ganhos de Hoje</Text>
          {/* Badge de porcentagem removido - pode ser adicionado quando houver dados históricos para comparação */}
        </View>
        <Text style={styles.earningsValue}>{formatCurrency(stats.ganhosHoje)}</Text>
        <View style={styles.earningsStats}>
          <View style={styles.earningsStatItem}>
            <Text style={styles.earningsStatValue}>{stats.entregas}</Text>
            <Text style={styles.earningsStatLabel}>Entregas</Text>
          </View>
          <View style={styles.earningsDivider} />
          <View style={styles.earningsStatItem}>
            <Text style={styles.earningsStatValue}>{stats.distancia} km</Text>
            <Text style={styles.earningsStatLabel}>Distância</Text>
          </View>
          <View style={styles.earningsDivider} />
          <View style={styles.earningsStatItem}>
            <Text style={styles.earningsStatValue}>{stats.tempo}</Text>
            <Text style={styles.earningsStatLabel}>Tempo</Text>
          </View>
        </View>
      </View>

      {/* Ações Rápidas */}
      <View style={styles.quickActionsSection}>
        <View style={styles.quickActionsGrid}>
          <QuickActionButton
            icon="motorbike"
            label="Entregas"
            onPress={() => navigation.navigate('Entregas' as never)}
          />
          <QuickActionButton
            icon="calendar-clock"
            label="Escalas"
            onPress={() => navigation.navigate('Escalas' as never)}
          />
          <QuickActionButton
            icon="clock-time-four"
            label="Jornadas"
            onPress={() => navigation.navigate('Jornadas' as never)}
          />
          <QuickActionButton
            icon="account"
            label="Perfil"
            onPress={() => navigation.navigate('Perfil' as never)}
          />
        </View>
      </View>

      {/* Próxima Entrega */}
      {proximaEntrega && (
        <View style={styles.nextDeliverySection}>
          <View style={styles.nextDeliveryHeader}>
            <Text style={styles.nextDeliveryTitle}>Próxima Entrega</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Entregas' as never)}>
              <Text style={styles.nextDeliveryLink}>Ver todas</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.nextDeliveryCard}
            onPress={() =>
              navigation.navigate('EntregasDetalhes' as never, { pedido: proximaEntrega } as never)
            }
            activeOpacity={0.9}
          >
            <View style={styles.nextDeliveryCardHeader}>
              <View style={styles.nextDeliveryInfo}>
                <View style={styles.nextDeliveryIconContainer}>
                  <Icon name="package-variant" size={24} color={COLORS.primary} />
                </View>
                <View style={styles.nextDeliveryInfoText}>
                  <Text style={styles.nextDeliveryName} numberOfLines={1}>
                    {proximaEntrega.loja?.nome || 'Loja'}
                  </Text>
                  <Text style={styles.nextDeliveryId} numberOfLines={1}>
                    {formatNumeroPedido(proximaEntrega)}
                  </Text>
                </View>
              </View>
              <View style={styles.nextDeliveryStatusBadge}>
                <Text style={styles.nextDeliveryStatusText}>Em Rota</Text>
              </View>
            </View>
            <View style={styles.nextDeliveryDivider} />
            <View style={styles.nextDeliveryDetails}>
              <View style={styles.nextDeliveryDetailRow}>
                <Text style={styles.nextDeliveryDetailLabel}>Distância</Text>
                <Text style={styles.nextDeliveryDetailValue}>
                  {proximaEntrega.distancia_km ? `${proximaEntrega.distancia_km} km` : 'N/A'}
                </Text>
              </View>
              <View style={styles.nextDeliveryDetailRow}>
                <Text style={styles.nextDeliveryDetailLabel}>Valor</Text>
                <Text style={[styles.nextDeliveryDetailValue, styles.nextDeliveryDetailValueSuccess]}>
                  {formatCurrency(proximaEntrega.valor_frete)}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      )}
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
    gap: SPACING.xl,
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
  earningsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  earningsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  earningsLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textSecondary,
  },
  earningsBadge: {
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  earningsBadgeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.success,
  },
  earningsValue: {
    fontSize: 36,
    fontWeight: FONT_WEIGHTS.extrabold,
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },
  earningsStats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  earningsStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  earningsStatValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  earningsStatLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  earningsDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.border,
  },
  quickActionsSection: {
    marginBottom: SPACING.xl,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  quickActionButton: {
    width: (width - SPACING.xl * 2 - SPACING.md * 3) / 4,
    alignItems: 'center',
  },
  quickActionIconContainer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  quickActionLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  nextDeliverySection: {
    marginBottom: SPACING.xl,
  },
  nextDeliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  nextDeliveryTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
  },
  nextDeliveryLink: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.primary,
  },
  nextDeliveryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  nextDeliveryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  nextDeliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
    marginRight: SPACING.sm,
  },
  nextDeliveryIconContainer: {
    backgroundColor: `${COLORS.primary}15`,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  nextDeliveryInfoText: {
    flex: 1,
  },
  nextDeliveryName: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  nextDeliveryId: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  nextDeliveryStatusBadge: {
    backgroundColor: `${COLORS.info}15`,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  nextDeliveryStatusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.info,
  },
  nextDeliveryDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  nextDeliveryDetails: {
    gap: SPACING.sm,
  },
  nextDeliveryDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nextDeliveryDetailLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  nextDeliveryDetailValue: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
  },
  nextDeliveryDetailValueSuccess: {
    color: COLORS.success,
  },
});

export default DashboardScreen;

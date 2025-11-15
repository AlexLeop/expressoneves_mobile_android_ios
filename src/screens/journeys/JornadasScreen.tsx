/**
 * Tela de Jornadas - Layout exato do design de referência
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { Jornada } from '../../types';
import { IniciarJornadaModal } from '../../components';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, SHADOWS } from '../../constants';

const JornadasScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy } = useAuthStore();
  const [jornadas, setJornadas] = useState<Jornada[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalIniciarVisible, setModalIniciarVisible] = useState(false);

  const loadJornadas = async () => {
    if (!motoboy?.id) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('jornadas')
        .select(`
          *,
          loja:lojas(id, nome)
        `)
        .eq('motoboy_id', motoboy.id)
        .order('data', { ascending: false })
        .order('hora_inicio', { ascending: false })
        .limit(50);

      if (error) throw error;

      // Buscar lojas separadamente se necessário
      if (data && data.length > 0) {
        for (const jornada of data) {
          if (jornada.loja_id && (!jornada.loja || !jornada.loja.nome)) {
            try {
              const { data: lojaData } = await supabase
                .from('lojas')
                .select('id, nome')
                .eq('id', jornada.loja_id)
                .maybeSingle();

              if (lojaData) {
                jornada.loja = lojaData;
              }
            } catch (lojaErr) {
              console.error('Erro ao buscar loja:', lojaErr);
            }
          }
        }
      }

      setJornadas(data || []);
    } catch (error: any) {
      console.error('Erro ao carregar jornadas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJornadas();
  }, [motoboy]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadJornadas();
    setRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string | null) => {
    if (!dateString) return 'Agora';
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (value: number | null) => {
    if (!value) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const calcularGanhos = (jornada: Jornada) => {
    return (jornada.valor_total || jornada.valor_corridas || 0) + (jornada.valor_diaria || 0);
  };

  // Calcular km rodados para todas as jornadas de uma vez (mais eficiente)
  const calcularKmRodadosParaTodas = useCallback(async (jornadasList: Jornada[]) => {
    if (!motoboy?.id || jornadasList.length === 0) return {};

    try {
      // Buscar todas as entregas de todas as jornadas de uma vez
      const datas = jornadasList.map(j => j.data);
      const dataMin = Math.min(...datas.map(d => new Date(d).getTime()));
      const dataMax = Math.max(...datas.map(d => new Date(d).getTime()));
      
      const { data: todasEntregas } = await supabase
        .from('pedidos')
        .select('distancia_km, data_hora_pedido')
        .eq('motoboy_id', motoboy.id)
        .gte('data_hora_pedido', new Date(dataMin).toISOString().split('T')[0] + 'T00:00:00')
        .lte('data_hora_pedido', new Date(dataMax).toISOString().split('T')[0] + 'T23:59:59');

      if (!todasEntregas || todasEntregas.length === 0) return {};

      // Agrupar por data da jornada
      const kmPorJornada: Record<string, number> = {};
      
      jornadasList.forEach((jornada) => {
        const dataJornada = jornada.data;
        const entregasDaJornada = todasEntregas.filter((e) => {
          if (!e.data_hora_pedido) return false;
          const dataEntrega = new Date(e.data_hora_pedido).toISOString().split('T')[0];
          return dataEntrega === dataJornada;
        });

        const kmTotal = entregasDaJornada.reduce((sum, e) => sum + (e.distancia_km || 0), 0);
        kmPorJornada[jornada.id] = Math.round(kmTotal * 10) / 10;
      });

      return kmPorJornada;
    } catch (error) {
      console.error('Erro ao calcular km rodados:', error);
      return {};
    }
  }, [motoboy]);

  const temJornadaAtiva = jornadas.some((j) => j.status === 'ativa');
  const [kmPorJornada, setKmPorJornada] = useState<Record<string, number>>({});

  // Calcular km rodados para todas as jornadas de uma vez quando a lista mudar
  useEffect(() => {
    if (jornadas.length > 0 && motoboy?.id) {
      let cancelled = false;
      calcularKmRodadosParaTodas(jornadas).then((result) => {
        if (!cancelled) {
          setKmPorJornada(result);
        }
      });
      return () => {
        cancelled = true;
      };
    } else {
      setKmPorJornada({});
    }
  }, [jornadas.length, motoboy?.id, calcularKmRodadosParaTodas]); // Apenas quando o número de jornadas mudar

  const JornadaCard: React.FC<{ jornada: Jornada }> = ({ jornada }) => {
    const isActive = jornada.status === 'ativa';
    const ganhos = calcularGanhos(jornada);
    const kmRodados = kmPorJornada[jornada.id]?.toFixed(1) || '0.0';

    return (
      <View style={styles.jornadaCard}>
        <View style={styles.jornadaCardHeader}>
          <View>
            <Text style={styles.jornadaCardTitle} numberOfLines={1}>
              Jornada de {formatDate(jornada.data)}
            </Text>
            <Text style={styles.jornadaCardSubtitle} numberOfLines={1}>
              {formatTime(jornada.hora_inicio)} - {formatTime(jornada.hora_fim)}
            </Text>
          </View>
          <View
            style={[
              styles.jornadaCardBadge,
              isActive ? styles.jornadaCardBadgeActive : styles.jornadaCardBadgeInactive,
            ]}
          >
            <Text
              style={[
                styles.jornadaCardBadgeText,
                isActive && styles.jornadaCardBadgeTextActive,
              ]}
            >
              {isActive ? 'ATIVA' : 'FINALIZADA'}
            </Text>
          </View>
        </View>

        <View style={styles.jornadaCardDivider} />

        <View style={styles.jornadaCardStats}>
          <View style={styles.jornadaCardStatItem}>
            <Text style={[styles.jornadaCardStatValue, styles.jornadaCardStatValueSuccess]}>
              {formatCurrency(ganhos)}
            </Text>
            <Text style={styles.jornadaCardStatLabel}>Ganhos</Text>
          </View>
          <View style={styles.jornadaCardStatItem}>
            <Text style={styles.jornadaCardStatValue}>
              {jornada.entregas_realizadas || 0}
            </Text>
            <Text style={styles.jornadaCardStatLabel}>Entregas</Text>
          </View>
          <View style={styles.jornadaCardStatItem}>
            <Text style={styles.jornadaCardStatValue}>{kmRodados || '0.0'} km</Text>
            <Text style={styles.jornadaCardStatLabel}>Distância</Text>
          </View>
        </View>

        {isActive && (
          <TouchableOpacity
            style={styles.jornadaCardButton}
            onPress={() => navigation.navigate('JornadaDetalhes' as never, { jornada } as never)}
            activeOpacity={0.8}
          >
            <Text style={styles.jornadaCardButtonText}>Finalizar Jornada</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Minhas Jornadas</Text>
            <Text style={styles.headerSubtitle}>Seu histórico de trabalho.</Text>
          </View>
          {!temJornadaAtiva && (
            <TouchableOpacity
              style={styles.iniciarButton}
              onPress={() => setModalIniciarVisible(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.iniciarButtonText}>Iniciar</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Lista */}
        <View style={styles.list}>
          {jornadas
            .sort((a, b) => (a.status === 'ativa' ? -1 : 1))
            .map((jornada) => (
              <JornadaCard key={jornada.id} jornada={jornada} />
            ))}
        </View>
      </ScrollView>

      <IniciarJornadaModal
        visible={modalIniciarVisible}
        onClose={() => setModalIniciarVisible(false)}
        onConfirm={() => {
          setModalIniciarVisible(false);
          loadJornadas();
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.xl,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
  iniciarButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.lg,
    ...SHADOWS.lg,
  },
  iniciarButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.white,
  },
  list: {
    gap: SPACING.md,
  },
  jornadaCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
    gap: SPACING.md,
  },
  jornadaCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  jornadaCardTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  jornadaCardSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  jornadaCardBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  jornadaCardBadgeActive: {
    backgroundColor: COLORS.primary,
  },
  jornadaCardBadgeInactive: {
    backgroundColor: COLORS.gray[100],
  },
  jornadaCardBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textSecondary,
  },
  jornadaCardBadgeTextActive: {
    color: COLORS.white,
  },
  jornadaCardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: SPACING.sm,
  },
  jornadaCardStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: SPACING.md,
    gap: SPACING.md,
  },
  jornadaCardStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  jornadaCardStatValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  jornadaCardStatValueSuccess: {
    color: COLORS.success,
  },
  jornadaCardStatLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  jornadaCardButton: {
    backgroundColor: COLORS.error,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  jornadaCardButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.white,
  },
});

export default JornadasScreen;

/**
 * Tela de Escalas - Layout exato do design de referência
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
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { Escala, VagaEscala } from '../../types';
import { useLocation } from '../../hooks/useLocation';
import { geocodeAddress } from '../../services/mapsService';
import { calculateDistance } from '../../utils';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, SHADOWS } from '../../constants';

type FilterTab = 'disponiveis' | 'minhas_escalas';

const EscalasScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy } = useAuthStore();
  const { location } = useLocation({ enabled: true });
  const [escalas, setEscalas] = useState<Escala[]>([]);
  const [vagas, setVagas] = useState<VagaEscala[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>('disponiveis');
  const [distancias, setDistancias] = useState<Record<string, number>>({});

  const loadEscalas = async () => {
    if (!motoboy?.id) return;

    setLoading(true);
    try {
      if (activeTab === 'disponiveis') {
        // Buscar escalas disponíveis
        const { data, error } = await supabase
          .from('escalas')
          .select(`
            *,
            loja:lojas(id, nome, endereco, telefone)
          `)
          .eq('status', 'aberta')
          .order('data_escala', { ascending: true });
        
        // Filtrar escalas com vagas disponíveis no cliente
        const escalasComVagas = (data || []).filter(
          (escala) => (escala.total_vagas || 0) > (escala.vagas_preenchidas || 0)
        );

        if (error) throw error;
        setEscalas(escalasComVagas);
      } else {
        // Buscar minhas escalas (vagas aceitas)
        const { data: vagasData, error: vagasError } = await supabase
          .from('vagas_escala')
          .select(`
            *,
            escala:escalas(
              *,
              loja:lojas(id, nome, endereco, telefone)
            )
          `)
          .eq('motoboy_id', motoboy.id)
          .in('status', ['aceita', 'notificada'])
          .order('data_notificacao', { ascending: false });

        if (vagasError) throw vagasError;

        // Extrair escalas das vagas
        const escalasFromVagas = (vagasData || [])
          .map((v) => v.escala)
          .filter((e): e is Escala => e !== null && e !== undefined);

        setEscalas(escalasFromVagas);
        setVagas(vagasData || []);
      }
    } catch (error: any) {
      console.error('Erro ao carregar escalas:', error);
      Alert.alert('Erro', `Erro ao carregar escalas: ${error.message || 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEscalas();
  }, [motoboy, activeTab]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEscalas();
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

  const formatTime = (timeString: string) => {
    return timeString.substring(0, 5); // HH:MM
  };

  const formatCurrency = (value: number | null) => {
    if (!value) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Calcular distâncias reais para todas as escalas (com debounce e limitação)
  useEffect(() => {
    if (escalas.length === 0 || !location) {
      return;
    }

    let cancelled = false;

    // Debounce para evitar múltiplas execuções
    const timeoutId = setTimeout(async () => {
      if (cancelled) return;

      const novasDistancias: Record<string, number> = {};
      const formatEndereco = (endereco: any) => {
        if (typeof endereco === 'string') return endereco;
        if (typeof endereco === 'object' && endereco) {
          const parts = [];
          if (endereco.logradouro) parts.push(endereco.logradouro);
          if (endereco.numero) parts.push(endereco.numero);
          if (endereco.bairro) parts.push(endereco.bairro);
          if (endereco.cidade) parts.push(endereco.cidade);
          if (parts.length > 0) return parts.join(', ');
          return JSON.stringify(endereco);
        }
        return '';
      };

      // Limitar a 3 geocodificações por vez para evitar sobrecarga
      // Usar IDs das escalas para verificar quais já foram calculadas
      const escalasIds = escalas.map(e => e.id);
      const escalasParaCalcular = escalas
        .filter((e) => e.loja?.endereco) // Apenas as que têm endereço
        .slice(0, 3); // Máximo de 3 por vez
      
      if (escalasParaCalcular.length === 0) return;
      
      // Processar em paralelo, mas limitado
      const promessas = escalasParaCalcular.map(async (escala) => {
        if (cancelled || !escala.loja?.endereco) return;

        try {
          const enderecoLoja = formatEndereco(escala.loja.endereco);
          const coordsLoja = await geocodeAddress(enderecoLoja);
          
          if (cancelled) return;
          
          if (coordsLoja) {
            const distancia = calculateDistance(
              location.latitude,
              location.longitude,
              coordsLoja.latitude,
              coordsLoja.longitude
            );
            novasDistancias[escala.id] = Math.round(distancia * 10) / 10;
          }
        } catch (error) {
          if (!cancelled) {
            console.error(`Erro ao calcular distância para escala ${escala.id}:`, error);
          }
        }
      });

      await Promise.all(promessas);
      
      if (!cancelled && Object.keys(novasDistancias).length > 0) {
        setDistancias((prev) => ({ ...prev, ...novasDistancias }));
      }
    }, 1000); // Debounce de 1 segundo para evitar execuções muito frequentes

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [escalas.map(e => e.id).join(','), location?.latitude, location?.longitude]); // Dependências mais específicas

  const getDistancia = (escalaId: string) => {
    return distancias[escalaId]?.toFixed(1) || 'N/A';
  };

  const handleCandidatar = async (escala: Escala) => {
    if (!motoboy?.id) return;

    try {
      // Criar vaga para o motoboy
      const { error } = await supabase.from('vagas_escala').insert({
        escala_id: escala.id,
        motoboy_id: motoboy.id,
        status: 'notificada',
        ordem_prioridade: 1,
        data_notificacao: new Date().toISOString(),
      });

      if (error) throw error;
      Alert.alert('Sucesso', 'Candidatura enviada com sucesso!');
      loadEscalas();
    } catch (error: any) {
      console.error('Erro ao candidatar:', error);
      Alert.alert('Erro', 'Não foi possível candidatar-se à escala');
    }
  };

  const EscalaCard: React.FC<{ escala: Escala }> = ({ escala }) => {
    const vaga = vagas.find((v) => v.escala_id === escala.id);
    const status = vaga?.status === 'aceita' ? 'aceita' : escala.status === 'aberta' ? 'disponivel' : escala.status;

    return (
      <View style={styles.escalaCard}>
        <View style={styles.escalaCardHeader}>
          <View style={styles.escalaCardLeft}>
            <Text style={styles.escalaCardTitle} numberOfLines={1}>
              {escala.loja?.nome || 'Loja'}
            </Text>
                   <View style={styles.escalaCardDistance}>
                     <Icon name="map-marker" size={16} color={COLORS.textSecondary} />
                   <Text style={styles.escalaCardDistanceText} numberOfLines={1}>
                     {getDistancia(escala.id)} km de você
                   </Text>
                   </View>
          </View>
          <View style={styles.escalaCardRight}>
            <Text style={styles.escalaCardValue}>
              {formatCurrency(escala.valor_diaria)}
            </Text>
            <Text style={styles.escalaCardValueLabel}>Diária</Text>
          </View>
        </View>

        <View style={styles.escalaCardDivider} />

        <View style={styles.escalaCardDate}>
          <Icon name="calendar-clock" size={16} color={COLORS.textSecondary} />
          <Text style={styles.escalaCardDateText} numberOfLines={1}>
            {formatDate(escala.data_escala)} • {formatTime(escala.hora_inicio)} -{' '}
            {formatTime(escala.hora_fim)}
          </Text>
        </View>

        {status === 'disponivel' && (
          <TouchableOpacity
            style={styles.escalaCardButton}
            onPress={() => handleCandidatar(escala)}
            activeOpacity={0.8}
          >
            <Text style={styles.escalaCardButtonText}>Candidatar-se</Text>
          </TouchableOpacity>
        )}

        {status === 'aceita' && (
          <TouchableOpacity
            style={styles.escalaCardButtonCancel}
            onPress={() => Alert.alert('Cancelar', 'Funcionalidade em desenvolvimento')}
            activeOpacity={0.8}
          >
            <Text style={styles.escalaCardButtonCancelText}>Cancelar</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const TabButton: React.FC<{ tab: FilterTab; label: string }> = ({ tab, label }) => (
    <TouchableOpacity
      onPress={() => setActiveTab(tab)}
      style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
      activeOpacity={0.7}
    >
      <Text
        style={[styles.tabButtonText, activeTab === tab && styles.tabButtonTextActive]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderContent = () => {
    if (escalas.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Icon name="calendar-clock" size={64} color={COLORS.gray[300]} />
          <Text style={styles.emptyText}>Nenhuma escala encontrada.</Text>
        </View>
      );
    }

    return escalas.map((escala) => <EscalaCard key={escala.id} escala={escala} />);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Escalas</Text>
        <Text style={styles.headerSubtitle}>Encontre e gerencie seus plantões.</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TabButton tab="disponiveis" label="Disponíveis" />
        <TabButton tab="minhas_escalas" label="Minhas Escalas" />
      </View>

      {/* Lista */}
      <View style={styles.list}>{renderContent()}</View>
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
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.gray[100],
    padding: 4,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.xl,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.lg,
  },
  tabButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textSecondary,
  },
  tabButtonTextActive: {
    color: COLORS.white,
  },
  list: {
    gap: SPACING.md,
  },
  escalaCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
    gap: SPACING.md,
  },
  escalaCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  escalaCardLeft: {
    flex: 1,
  },
  escalaCardTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    flexShrink: 1,
  },
  escalaCardDistance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  escalaCardDistanceText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  escalaCardRight: {
    alignItems: 'flex-end',
  },
  escalaCardValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.success,
  },
  escalaCardValueLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  escalaCardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: SPACING.sm,
  },
  escalaCardDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  escalaCardDateText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
  },
  escalaCardButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    ...SHADOWS.lg,
  },
  escalaCardButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.white,
  },
  escalaCardButtonCancel: {
    backgroundColor: `${COLORS.error}15`,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  escalaCardButtonCancelText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.error,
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
});

export default EscalasScreen;

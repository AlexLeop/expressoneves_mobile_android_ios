/**
 * Tela de Detalhes da Jornada
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { Jornada, Pedido } from '../../types';
import { GradientCard } from '../../components';
import { formatNumeroPedido } from '../../utils/pedidoUtils';

const JornadaDetalhesScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { jornada } = (route.params as { jornada: Jornada }) || {};
  const { motoboy } = useAuthStore();
  const [entregas, setEntregas] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (jornada?.id) {
      loadEntregas();
    }
  }, [jornada]);

  const loadEntregas = async () => {
    if (!jornada?.id) return;

    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*, loja:lojas(id, nome)')
        .eq('motoboy_id', motoboy?.id)
        .gte('created_at', jornada.hora_inicio || '')
        .lte('created_at', jornada.hora_fim || new Date().toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEntregas(data || []);
    } catch (error: any) {
      console.error('Erro ao carregar entregas:', error);
    }
  };

  const calcularTempoTrabalhado = () => {
    if (!jornada?.hora_inicio) return '0h 0m';
    const inicio = new Date(jornada.hora_inicio);
    const fim = jornada.hora_fim ? new Date(jornada.hora_fim) : new Date();
    const diff = fim.getTime() - inicio.getTime();
    const horas = Math.floor(diff / 3600000);
    const minutos = Math.floor((diff % 3600000) / 60000);
    return `${horas}h ${minutos}m`;
  };

  const handleFinalizar = async () => {
    if (!jornada?.id) return;

    Alert.alert(
      'Finalizar Jornada',
      'Deseja finalizar esta jornada?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Finalizar',
          onPress: async () => {
            setLoading(true);
            try {
              const { error } = await supabase
                .from('jornadas')
                .update({
                  hora_fim: new Date().toISOString(),
                  status: 'finalizada',
                  updated_at: new Date().toISOString(),
                })
                .eq('id', jornada.id)
                .eq('motoboy_id', motoboy?.id);

              if (error) throw error;

              Alert.alert('Sucesso', 'Jornada finalizada com sucesso!', [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack(),
                },
              ]);
            } catch (error: any) {
              Alert.alert('Erro', error.message || 'Não foi possível finalizar a jornada');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const formatarData = (data: string) => {
    const date = new Date(data);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatarHorario = (data: string) => {
    const date = new Date(data);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  if (!jornada) {
    return (
      <View style={styles.container}>
        <Text>Jornada não encontrada</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            {formatarData(jornada.data)}
          </Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  jornada.status === 'ativa'
                    ? '#10B981'
                    : jornada.status === 'finalizada'
                    ? '#3B82F6'
                    : '#EF4444',
              },
            ]}
          >
            <Text style={styles.statusText}>
              {jornada.status === 'ativa'
                ? 'EM ANDAMENTO'
                : jornada.status === 'finalizada'
                ? 'FINALIZADA'
                : 'CANCELADA'}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Resumo da Jornada */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="clock-time-four" size={32} color="#F97316" />
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Tempo Trabalhado</Text>
              <Text style={styles.cardSubtitle}>{calcularTempoTrabalhado()}</Text>
            </View>
          </View>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Icon name="package-variant" size={20} color="#3B82F6" />
              <Text style={styles.infoValue}>{jornada.entregas_realizadas || 0}</Text>
              <Text style={styles.infoLabel}>Entregas</Text>
            </View>
            <View style={styles.infoItem}>
              <Icon name="currency-usd" size={20} color="#10B981" />
              <Text style={styles.infoValue}>
                {formatCurrency(jornada.valor_total || 0)}
              </Text>
              <Text style={styles.infoLabel}>Total</Text>
            </View>
          </View>
        </GradientCard>

        {/* Ganhos Detalhados */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <Text style={styles.sectionTitle}>Ganhos Detalhados</Text>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Valor Total:</Text>
            <Text style={styles.earningsValue}>
              {formatCurrency(jornada.valor_total || 0)}
            </Text>
          </View>
          {jornada.valor_diaria && (
            <View style={styles.earningsRow}>
              <Text style={styles.earningsLabel}>Diária:</Text>
              <Text style={styles.earningsValue}>
                {formatCurrency(jornada.valor_diaria)}
              </Text>
            </View>
          )}
          {jornada.valor_corridas && (
            <View style={styles.earningsRow}>
              <Text style={styles.earningsLabel}>Corridas:</Text>
              <Text style={styles.earningsValue}>
                {formatCurrency(jornada.valor_corridas)}
              </Text>
            </View>
          )}
        </GradientCard>

        {/* Horários */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="clock-outline" size={32} color="#8B5CF6" />
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Horários</Text>
            </View>
          </View>
          <View style={styles.timeRow}>
            <View style={styles.timeItem}>
              <Text style={styles.timeLabel}>Início:</Text>
              <Text style={styles.timeValue}>
                {jornada.hora_inicio ? formatarHorario(jornada.hora_inicio) : 'N/A'}
              </Text>
            </View>
            <View style={styles.timeItem}>
              <Text style={styles.timeLabel}>Fim:</Text>
              <Text style={styles.timeValue}>
                {jornada.hora_fim ? formatarHorario(jornada.hora_fim) : 'Em andamento'}
              </Text>
            </View>
          </View>
        </GradientCard>

        {/* Lista de Entregas */}
        {entregas.length > 0 && (
          <View style={styles.entregasSection}>
            <Text style={styles.sectionTitle}>Entregas da Jornada</Text>
            {entregas.map((entrega) => (
              <TouchableOpacity
                key={entrega.id}
                style={styles.entregaCard}
                onPress={() =>
                  navigation.navigate('EntregasDetalhes' as never, { pedido: entrega } as never)
                }
                activeOpacity={0.7}
              >
                <View style={styles.entregaHeader}>
                  <Text style={styles.entregaNumero} numberOfLines={1}>
                    {formatNumeroPedido(entrega)}
                  </Text>
                  <Text style={styles.entregaValor}>
                    {formatCurrency(entrega.valor_frete)}
                  </Text>
                </View>
                <Text style={styles.entregaEndereco} numberOfLines={1}>
                  {typeof entrega.cliente?.endereco === 'string'
                    ? entrega.cliente.endereco
                    : entrega.cliente?.endereco?.logradouro || 'Endereço não informado'}
                </Text>
                <Text style={styles.entregaHorario}>
                  {entrega.data_hora_entrega
                    ? formatarHorario(entrega.data_hora_entrega)
                    : 'Pendente'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Botão Finalizar (se ativa) */}
        {jornada.status === 'ativa' && (
          <TouchableOpacity
            style={styles.finalizarButton}
            onPress={handleFinalizar}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Icon name="check-circle" size={20} color="#FFFFFF" />
            <Text style={styles.finalizarButtonText}>
              {loading ? 'Finalizando...' : 'Finalizar Jornada'}
            </Text>
          </TouchableOpacity>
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
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    marginBottom: 16,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardHeaderText: {
    marginLeft: 12,
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F97316',
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  infoItem: {
    alignItems: 'center',
    gap: 8,
  },
  infoValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  earningsLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  earningsValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  timeItem: {
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  entregasSection: {
    marginTop: 8,
  },
  entregaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  entregaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entregaNumero: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  entregaValor: {
    fontSize: 16,
    fontWeight: '800',
    color: '#10B981',
  },
  entregaEndereco: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  entregaHorario: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  finalizarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    marginTop: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  finalizarButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
});

export default JornadaDetalhesScreen;


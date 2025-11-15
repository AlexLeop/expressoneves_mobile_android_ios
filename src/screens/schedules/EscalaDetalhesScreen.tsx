/**
 * Tela de Detalhes da Escala
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { Escala, VagaEscala } from '../../types';
import { GradientCard } from '../../components';

const EscalaDetalhesScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { escala, vaga } = (route.params as { escala?: Escala; vaga?: VagaEscala }) || {};
  const { motoboy } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const escalaData = escala || vaga?.escala;

  const formatarData = (data: string) => {
    const date = new Date(data);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatarHorario = (horario: string) => {
    return horario.substring(0, 5);
  };

  const calcularTempoRestante = () => {
    if (!vaga?.data_notificacao) return null;
    const agora = new Date();
    const notificacao = new Date(vaga.data_notificacao);
    const tempoLimite = escalaData?.tempo_limite_resposta_minutos || 30;
    const limite = new Date(notificacao.getTime() + tempoLimite * 60000);
    const restante = Math.max(0, Math.floor((limite.getTime() - agora.getTime()) / 1000 / 60));
    return restante;
  };

  const tempoRestante = calcularTempoRestante();

  const handleAceitar = async () => {
    if (!vaga?.id) {
      Alert.alert('Erro', 'Vaga não encontrada');
      return;
    }

    Alert.alert(
      'Confirmar Aceite',
      'Deseja aceitar esta escala?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Aceitar',
          onPress: async () => {
            setLoading(true);
            try {
              const { error } = await supabase
                .from('vagas_escala')
                .update({
                  status: 'aceita',
                  data_aceite: new Date().toISOString(),
                  data_resposta: new Date().toISOString(),
                })
                .eq('id', vaga.id)
                .eq('motoboy_id', motoboy?.id);

              if (error) throw error;

              Alert.alert('Sucesso', 'Escala aceita com sucesso!', [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack(),
                },
              ]);
            } catch (error: any) {
              Alert.alert('Erro', error.message || 'Não foi possível aceitar a escala');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleRecusar = async () => {
    if (!vaga?.id) {
      Alert.alert('Erro', 'Vaga não encontrada');
      return;
    }

    Alert.prompt(
      'Recusar Escala',
      'Informe o motivo da recusa (opcional):',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Recusar',
          onPress: async (motivo) => {
            setLoading(true);
            try {
              const { error } = await supabase
                .from('vagas_escala')
                .update({
                  status: 'recusada',
                  data_resposta: new Date().toISOString(),
                  motivo_recusa: motivo || null,
                })
                .eq('id', vaga.id)
                .eq('motoboy_id', motoboy?.id);

              if (error) throw error;

              Alert.alert('Sucesso', 'Escala recusada', [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack(),
                },
              ]);
            } catch (error: any) {
              Alert.alert('Erro', error.message || 'Não foi possível recusar a escala');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const ligarParaLoja = () => {
    if (escalaData?.loja?.telefone) {
      Linking.openURL(`tel:${escalaData.loja.telefone}`);
    } else {
      Alert.alert('Erro', 'Telefone da loja não disponível');
    }
  };

  if (!escalaData) {
    return (
      <View style={styles.container}>
        <Text>Escala não encontrada</Text>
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
          <Text style={styles.headerTitle}>{escalaData.loja?.nome || 'Escala'}</Text>
          <View style={[styles.statusBadge, { backgroundColor: '#10B981' }]}>
            <Text style={styles.statusText}>
              {vaga?.status === 'notificada' ? 'Notificada' : 'Aceita'}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Informações da Escala */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="calendar-clock" size={32} color="#F97316" />
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Data e Horário</Text>
              <Text style={styles.cardSubtitle}>
                {formatarData(escalaData.data_escala)}
              </Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Icon name="clock-outline" size={18} color="#6B7280" />
              <Text style={styles.infoText}>
                {formatarHorario(escalaData.hora_inicio)} - {formatarHorario(escalaData.hora_fim)}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Icon name="timer-outline" size={18} color="#6B7280" />
              <Text style={styles.infoText}>
                {Math.round(
                  (new Date(`2000-01-01T${escalaData.hora_fim}`).getTime() -
                    new Date(`2000-01-01T${escalaData.hora_inicio}`).getTime()) /
                    3600000
                )}{' '}
                horas
              </Text>
            </View>
          </View>
        </GradientCard>

        {/* Informações da Loja */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="store" size={32} color="#3B82F6" />
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Loja</Text>
              <Text style={styles.cardSubtitle}>{escalaData.loja?.nome || 'Loja'}</Text>
            </View>
          </View>
          {escalaData.loja?.endereco && (
            <Text style={styles.address}>
              {typeof escalaData.loja.endereco === 'string'
                ? escalaData.loja.endereco
                : `${escalaData.loja.endereco.logradouro || ''}, ${escalaData.loja.endereco.numero || ''}`}
            </Text>
          )}
          <TouchableOpacity style={styles.callButton} onPress={ligarParaLoja}>
            <Icon name="phone" size={20} color="#FFFFFF" />
            <Text style={styles.callButtonText}>Ligar para Loja</Text>
          </TouchableOpacity>
        </GradientCard>

        {/* Informações de Vaga */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="account-group" size={32} color="#8B5CF6" />
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Vagas</Text>
              <Text style={styles.cardSubtitle}>
                {escalaData.vagas_preenchidas} / {escalaData.total_vagas} preenchidas
              </Text>
            </View>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(escalaData.vagas_preenchidas / escalaData.total_vagas) * 100}%`,
                },
              ]}
            />
          </View>
        </GradientCard>

        {/* Valor da Diária */}
        {escalaData.valor_diaria && (
          <GradientCard
            colors={['#F97316', '#EA580C']}
            borderRadius={20}
            intensity="medium"
            style={styles.card}
          >
            <View style={styles.cardHeader}>
              <Icon name="currency-usd" size={32} color="#FFFFFF" />
              <View style={styles.cardHeaderText}>
                <Text style={[styles.cardTitle, { color: '#FFFFFF' }]}>Valor da Diária</Text>
                <Text style={[styles.cardSubtitle, { color: 'rgba(255, 255, 255, 0.9)' }]}>
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  }).format(escalaData.valor_diaria)}
                </Text>
              </View>
            </View>
          </GradientCard>
        )}

        {/* Tempo Restante para Resposta */}
        {vaga?.status === 'notificada' && tempoRestante !== null && tempoRestante > 0 && (
          <GradientCard
            colors={['#FFFFFF', '#F9FAFB']}
            borderRadius={20}
            intensity="medium"
            style={styles.card}
          >
            <View style={styles.timerContainer}>
              <Icon name="timer-alert" size={24} color="#F59E0B" />
              <Text style={styles.timerText}>
                {tempoRestante} minutos restantes para responder
              </Text>
            </View>
          </GradientCard>
        )}

        {/* Observações */}
        {escalaData.observacoes && (
          <GradientCard
            colors={['#FFFFFF', '#F9FAFB']}
            borderRadius={20}
            intensity="medium"
            style={styles.card}
          >
            <Text style={styles.observacoesTitle}>Observações</Text>
            <Text style={styles.observacoesText}>{escalaData.observacoes}</Text>
          </GradientCard>
        )}

        {/* Ações */}
        {vaga?.status === 'notificada' && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonReject]}
              onPress={handleRecusar}
              disabled={loading}
            >
              <Icon name="close-circle" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Recusar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonAccept]}
              onPress={handleAceitar}
              disabled={loading}
            >
              <Icon name="check-circle" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Aceitar Escala</Text>
            </TouchableOpacity>
          </View>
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
    fontSize: 14,
    color: '#6B7280',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
  },
  address: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  callButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F59E0B',
    flex: 1,
  },
  observacoesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  observacoesText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  actionButtonAccept: {
    backgroundColor: '#10B981',
  },
  actionButtonReject: {
    backgroundColor: '#EF4444',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default EscalaDetalhesScreen;


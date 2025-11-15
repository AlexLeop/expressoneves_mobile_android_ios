/**
 * Tela de Segurança e Privacidade
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { GradientCard } from '../../components';

const SegurancaScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [doisFatores, setDoisFatores] = useState(false);
  const [compartilharLocalizacao, setCompartilharLocalizacao] = useState(true);
  const [sessoes, setSessoes] = useState<any[]>([]);

  useEffect(() => {
    loadSessoes();
  }, []);

  const loadSessoes = async () => {
    try {
      // Buscar sessões ativas do Supabase Auth
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setSessoes([]);
        return;
      }

      // Obter informações da sessão atual
      const dispositivoInfo = {
        id: session.user.id,
        dispositivo: 'Dispositivo Atual', // Pode ser melhorado com DeviceInfo
        localizacao: 'Ativo',
        ultimaAtividade: session.expires_at ? new Date(session.expires_at * 1000).toISOString() : new Date().toISOString(),
        atual: true,
      };

      // Nota: Para listar todas as sessões, seria necessário uma tabela de sessões ou usar Supabase Auth Admin API
      // Por enquanto, mostrar apenas a sessão atual
      setSessoes([dispositivoInfo]);
    } catch (error) {
      console.error('Erro ao carregar sessões:', error);
      setSessoes([]);
    }
  };

  const handleDesconectarDispositivo = (id: string) => {
    Alert.alert(
      'Desconectar Dispositivo',
      'Tem certeza que deseja desconectar este dispositivo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desconectar',
          style: 'destructive',
          onPress: () => {
            setSessoes((prev) => prev.filter((s) => s.id !== id));
            Alert.alert('Sucesso', 'Dispositivo desconectado');
          },
        },
      ]
    );
  };

  const handleDesconectarTodos = () => {
    Alert.alert(
      'Desconectar Todos os Dispositivos',
      'Isso irá desconectar todos os dispositivos, exceto este. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desconectar Todos',
          style: 'destructive',
          onPress: () => {
            setSessoes((prev) => prev.filter((s) => s.atual));
            Alert.alert('Sucesso', 'Todos os dispositivos foram desconectados');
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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Segurança</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Autenticação */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="shield-lock" size={32} color="#8B5CF6" />
            <Text style={styles.cardTitle}>Autenticação</Text>
          </View>
          <View style={styles.configItem}>
            <View style={styles.configItemLeft}>
              <Icon name="two-factor-authentication" size={20} color="#6B7280" />
              <View style={styles.configText}>
                <Text style={styles.configLabel}>Autenticação de Dois Fatores (2FA)</Text>
                <Text style={styles.configDescription}>
                  Adicione uma camada extra de segurança à sua conta
                </Text>
              </View>
            </View>
            <Switch
              value={doisFatores}
              onValueChange={setDoisFatores}
              trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
              thumbColor={doisFatores ? '#FFFFFF' : '#9CA3AF'}
            />
          </View>
          {doisFatores && (
            <TouchableOpacity style={styles.configButton}>
              <Text style={styles.configButtonText}>Configurar 2FA</Text>
              <Icon name="chevron-right" size={20} color="#8B5CF6" />
            </TouchableOpacity>
          )}
        </GradientCard>

        {/* Sessões Ativas */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="devices" size={32} color="#3B82F6" />
            <Text style={styles.cardTitle}>Dispositivos Conectados</Text>
          </View>
          {sessoes.map((sessao) => (
            <View key={sessao.id} style={styles.sessaoItem}>
              <View style={styles.sessaoInfo}>
                <Icon name="cellphone" size={24} color="#3B82F6" />
                <View style={styles.sessaoDetails}>
                  <Text style={styles.sessaoDispositivo}>{sessao.dispositivo}</Text>
                  <Text style={styles.sessaoLocalizacao}>{sessao.localizacao}</Text>
                  <Text style={styles.sessaoData}>
                    Última atividade: {formatarData(sessao.ultimaAtividade)}
                  </Text>
                  {sessao.atual && (
                    <View style={styles.sessaoAtualBadge}>
                      <Text style={styles.sessaoAtualText}>Dispositivo Atual</Text>
                    </View>
                  )}
                </View>
              </View>
              {!sessao.atual && (
                <TouchableOpacity
                  onPress={() => handleDesconectarDispositivo(sessao.id)}
                  style={styles.desconectarButton}
                >
                  <Icon name="logout" size={20} color="#EF4444" />
                </TouchableOpacity>
              )}
            </View>
          ))}
          {sessoes.length > 1 && (
            <TouchableOpacity
              style={styles.desconectarTodosButton}
              onPress={handleDesconectarTodos}
            >
              <Icon name="logout-variant" size={20} color="#EF4444" />
              <Text style={styles.desconectarTodosText}>Desconectar Todos</Text>
            </TouchableOpacity>
          )}
        </GradientCard>

        {/* Privacidade */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="shield-account" size={32} color="#10B981" />
            <Text style={styles.cardTitle}>Privacidade</Text>
          </View>
          <View style={styles.configItem}>
            <View style={styles.configItemLeft}>
              <Icon name="map-marker" size={20} color="#6B7280" />
              <View style={styles.configText}>
                <Text style={styles.configLabel}>Compartilhar Localização</Text>
                <Text style={styles.configDescription}>
                  Permitir que a loja veja sua localização em tempo real
                </Text>
              </View>
            </View>
            <Switch
              value={compartilharLocalizacao}
              onValueChange={setCompartilharLocalizacao}
              trackColor={{ false: '#E5E7EB', true: '#10B981' }}
              thumbColor={compartilharLocalizacao ? '#FFFFFF' : '#9CA3AF'}
            />
          </View>
        </GradientCard>

        {/* Logs de Segurança */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="file-document" size={32} color="#F59E0B" />
            <Text style={styles.cardTitle}>Logs de Segurança</Text>
          </View>
          <TouchableOpacity style={styles.configButton}>
            <Text style={styles.configButtonText}>Ver Histórico de Atividades</Text>
            <Icon name="chevron-right" size={20} color="#F59E0B" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.configButton}>
            <Text style={styles.configButtonText}>Exportar Logs</Text>
            <Icon name="chevron-right" size={20} color="#F59E0B" />
          </TouchableOpacity>
        </GradientCard>

        {/* Backup e Recuperação */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Icon name="backup-restore" size={32} color="#6B7280" />
            <Text style={styles.cardTitle}>Backup e Recuperação</Text>
          </View>
          <TouchableOpacity style={styles.configButton}>
            <Text style={styles.configButtonText}>Fazer Backup dos Dados</Text>
            <Icon name="chevron-right" size={20} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.configButton}>
            <Text style={styles.configButtonText}>Exportar Todos os Dados</Text>
            <Icon name="chevron-right" size={20} color="#6B7280" />
          </TouchableOpacity>
        </GradientCard>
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
    backgroundColor: '#8B5CF6',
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
  card: {
    marginBottom: 16,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  configItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  configItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  configText: {
    flex: 1,
  },
  configLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  configDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  configButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  configButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  sessaoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sessaoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  sessaoDetails: {
    flex: 1,
  },
  sessaoDispositivo: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  sessaoLocalizacao: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  sessaoData: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  sessaoAtualBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#10B98120',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sessaoAtualText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  desconectarButton: {
    padding: 8,
  },
  desconectarTodosButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
    gap: 8,
  },
  desconectarTodosText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
  },
});

export default SegurancaScreen;


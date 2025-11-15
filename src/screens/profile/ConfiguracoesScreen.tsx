/**
 * Tela de Configurações Completa
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GradientCard } from '../../components';

const ConfiguracoesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { signOut } = useAuthStore();

  // Estados de configurações
  const [notificacoesEntregas, setNotificacoesEntregas] = useState(true);
  const [notificacoesEscalas, setNotificacoesEscalas] = useState(true);
  const [notificacoesLembretes, setNotificacoesLembretes] = useState(true);
  const [modoEscuro, setModoEscuro] = useState(false);
  const [economiaBateria, setEconomiaBateria] = useState(false);
  const [aceiteAutomatico, setAceiteAutomatico] = useState(false);
  const [raioMaximo, setRaioMaximo] = useState(10);

  const handleSair = () => {
    Alert.alert(
      'Sair da Conta',
      'Tem certeza que deseja sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            await signOut();
          },
        },
      ]
    );
  };

  const handleLimparCache = () => {
    Alert.alert(
      'Limpar Cache',
      'Isso irá limpar todos os dados em cache. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              Alert.alert('Sucesso', 'Cache limpo com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível limpar o cache');
            }
          },
        },
      ]
    );
  };

  const ConfigSection: React.FC<{
    title: string;
    icon: string;
    iconColor: string;
    children: React.ReactNode;
  }> = ({ title, icon, iconColor, children }) => (
    <GradientCard
      colors={['#FFFFFF', '#F9FAFB']}
      borderRadius={20}
      intensity="medium"
      style={styles.section}
    >
      <View style={styles.sectionHeader}>
        <Icon name={icon} size={24} color={iconColor} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </GradientCard>
  );

  const ConfigItem: React.FC<{
    label: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
    icon?: string;
  }> = ({ label, value, onValueChange, icon }) => (
    <View style={styles.configItem}>
      <View style={styles.configItemLeft}>
        {icon && <Icon name={icon} size={20} color="#6B7280" style={styles.configIcon} />}
        <Text style={styles.configLabel}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#E5E7EB', true: '#F97316' }}
        thumbColor={value ? '#FFFFFF' : '#9CA3AF'}
      />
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
        <Text style={styles.headerTitle}>Configurações</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Configurações Gerais */}
        <ConfigSection title="Geral" icon="cog" iconColor="#3B82F6">
          <ConfigItem
            label="Modo Escuro"
            value={modoEscuro}
            onValueChange={setModoEscuro}
            icon="theme-light-dark"
          />
          <TouchableOpacity
            style={styles.configItem}
            onPress={() => Alert.alert('Idioma', 'Português (Brasil)')}
          >
            <View style={styles.configItemLeft}>
              <Icon name="translate" size={20} color="#6B7280" style={styles.configIcon} />
              <Text style={styles.configLabel}>Idioma</Text>
            </View>
            <Text style={styles.configValue}>Português</Text>
            <Icon name="chevron-right" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </ConfigSection>

        {/* Configurações de Entrega */}
        <ConfigSection title="Entregas" icon="package-variant" iconColor="#F97316">
          <ConfigItem
            label="Aceite Automático"
            value={aceiteAutomatico}
            onValueChange={setAceiteAutomatico}
            icon="auto-fix"
          />
          <View style={styles.configItem}>
            <View style={styles.configItemLeft}>
              <Icon name="map-marker-radius" size={20} color="#6B7280" style={styles.configIcon} />
              <Text style={styles.configLabel}>Raio Máximo (km)</Text>
            </View>
            <Text style={styles.configValue}>{raioMaximo} km</Text>
          </View>
        </ConfigSection>

        {/* Configurações de GPS */}
        <ConfigSection title="GPS e Localização" icon="map-marker" iconColor="#10B981">
          <ConfigItem
            label="Modo Economia de Bateria"
            value={economiaBateria}
            onValueChange={setEconomiaBateria}
            icon="battery-saver"
          />
          <TouchableOpacity
            style={styles.configItem}
            onPress={() => Alert.alert('Intervalo', '30 segundos')}
          >
            <View style={styles.configItemLeft}>
              <Icon name="timer" size={20} color="#6B7280" style={styles.configIcon} />
              <Text style={styles.configLabel}>Intervalo de Atualização</Text>
            </View>
            <Text style={styles.configValue}>30s</Text>
            <Icon name="chevron-right" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </ConfigSection>

        {/* Configurações de Notificações */}
        <ConfigSection title="Notificações" icon="bell" iconColor="#F59E0B">
          <ConfigItem
            label="Novas Entregas"
            value={notificacoesEntregas}
            onValueChange={setNotificacoesEntregas}
            icon="package-variant"
          />
          <ConfigItem
            label="Novas Escalas"
            value={notificacoesEscalas}
            onValueChange={setNotificacoesEscalas}
            icon="calendar-clock"
          />
          <ConfigItem
            label="Lembretes"
            value={notificacoesLembretes}
            onValueChange={setNotificacoesLembretes}
            icon="clock-alert"
          />
        </ConfigSection>

        {/* Privacidade e Segurança */}
        <ConfigSection title="Privacidade e Segurança" icon="shield-lock" iconColor="#8B5CF6">
          <TouchableOpacity
            style={styles.configItem}
            onPress={() => navigation.navigate('Seguranca' as never)}
          >
            <View style={styles.configItemLeft}>
              <Icon name="security" size={20} color="#6B7280" style={styles.configIcon} />
              <Text style={styles.configLabel}>Segurança</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.configItem}
            onPress={() => Alert.alert('Permissões', 'Gerenciar permissões do app')}
          >
            <View style={styles.configItemLeft}>
              <Icon name="key" size={20} color="#6B7280" style={styles.configIcon} />
              <Text style={styles.configLabel}>Gerenciar Permissões</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </ConfigSection>

        {/* Sobre */}
        <ConfigSection title="Sobre" icon="information" iconColor="#6B7280">
          <TouchableOpacity
            style={styles.configItem}
            onPress={() => Alert.alert('Versão', '1.0.0')}
          >
            <View style={styles.configItemLeft}>
              <Icon name="information-outline" size={20} color="#6B7280" style={styles.configIcon} />
              <Text style={styles.configLabel}>Versão do App</Text>
            </View>
            <Text style={styles.configValue}>1.0.0</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.configItem}
            onPress={() => Linking.openURL('https://example.com/termos')}
          >
            <View style={styles.configItemLeft}>
              <Icon name="file-document" size={20} color="#6B7280" style={styles.configIcon} />
              <Text style={styles.configLabel}>Termos de Uso</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.configItem}
            onPress={() => Linking.openURL('https://example.com/privacidade')}
          >
            <View style={styles.configItemLeft}>
              <Icon name="shield-account" size={20} color="#6B7280" style={styles.configIcon} />
              <Text style={styles.configLabel}>Política de Privacidade</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.configItem}
            onPress={handleLimparCache}
          >
            <View style={styles.configItemLeft}>
              <Icon name="broom" size={20} color="#6B7280" style={styles.configIcon} />
              <Text style={styles.configLabel}>Limpar Cache</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </ConfigSection>

        {/* Botão Sair */}
        <TouchableOpacity style={styles.sairButton} onPress={handleSair}>
          <Icon name="logout" size={20} color="#EF4444" />
          <Text style={styles.sairButtonText}>Sair da Conta</Text>
        </TouchableOpacity>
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
    fontSize: 24,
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
  section: {
    marginBottom: 16,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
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
  },
  configIcon: {
    marginRight: 12,
  },
  configLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  configValue: {
    fontSize: 14,
    color: '#6B7280',
    marginRight: 8,
  },
  sairButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#EF4444',
    marginTop: 8,
    gap: 8,
  },
  sairButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#EF4444',
  },
});

export default ConfiguracoesScreen;


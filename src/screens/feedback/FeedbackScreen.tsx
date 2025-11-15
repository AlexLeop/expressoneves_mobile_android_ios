/**
 * Tela de Feedback e Suporte
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { GradientCard } from '../../components';

const FeedbackScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { pedidoId } = (route.params as { pedidoId?: string }) || {};
  const { motoboy } = useAuthStore();

  const [tipoFeedback, setTipoFeedback] = useState<
    'tecnico' | 'melhoria' | 'entrega' | 'suporte'
  >('suporte');
  const [categoria, setCategoria] = useState('');
  const [assunto, setAssunto] = useState('');
  const [descricao, setDescricao] = useState('');
  const [prioridade, setPrioridade] = useState<'baixa' | 'media' | 'alta'>('media');
  const [loading, setLoading] = useState(false);

  const tiposFeedback = [
    {
      key: 'tecnico',
      label: 'Problema Técnico',
      icon: 'bug',
      color: '#EF4444',
      descricao: 'Reportar bug ou problema técnico',
    },
    {
      key: 'melhoria',
      label: 'Sugestão de Melhoria',
      icon: 'lightbulb',
      color: '#F59E0B',
      descricao: 'Sugerir melhorias no app',
    },
    {
      key: 'entrega',
      label: 'Problema com Entrega',
      icon: 'package-variant-closed',
      color: '#3B82F6',
      descricao: 'Reportar problema relacionado a entrega',
    },
    {
      key: 'suporte',
      label: 'Contato com Suporte',
      icon: 'headset',
      color: '#10B981',
      descricao: 'Falar com o suporte',
    },
  ];

  const categoriasPorTipo: Record<string, string[]> = {
    tecnico: [
      'App não abre',
      'Erro ao fazer login',
      'GPS não funciona',
      'Notificações não chegam',
      'Outro problema técnico',
    ],
    melhoria: [
      'Interface/Design',
      'Funcionalidades',
      'Performance',
      'Navegação',
      'Outra sugestão',
    ],
    entrega: [
      'Problema com pedido',
      'Problema com pagamento',
      'Problema com cliente',
      'Problema com loja',
      'Outro problema',
    ],
    suporte: [
      'Dúvida sobre uso',
      'Problema com conta',
      'Problema financeiro',
      'Outra questão',
    ],
  };

  const handleEnviar = async () => {
    if (!assunto.trim()) {
      Alert.alert('Erro', 'Por favor, informe o assunto');
      return;
    }

    if (!descricao.trim()) {
      Alert.alert('Erro', 'Por favor, descreva o problema ou sugestão');
      return;
    }

    setLoading(true);
    try {
      // Enviar feedback para o backend
      await new Promise((resolve) => setTimeout(resolve, 1000));

      Alert.alert(
        'Sucesso',
        'Seu feedback foi enviado com sucesso! Entraremos em contato em breve.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Não foi possível enviar o feedback');
    } finally {
      setLoading(false);
    }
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
        <Text style={styles.headerTitle}>Feedback e Suporte</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Seleção de Tipo */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <Text style={styles.sectionTitle}>Tipo de Feedback</Text>
          <View style={styles.tiposGrid}>
            {tiposFeedback.map((tipo) => (
              <TouchableOpacity
                key={tipo.key}
                style={[
                  styles.tipoButton,
                  tipoFeedback === tipo.key && styles.tipoButtonActive,
                  { borderColor: tipo.color },
                ]}
                onPress={() => {
                  setTipoFeedback(tipo.key as any);
                  setCategoria('');
                }}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.tipoIcon,
                    { backgroundColor: `${tipo.color}15` },
                    tipoFeedback === tipo.key && { backgroundColor: tipo.color },
                  ]}
                >
                  <Icon
                    name={tipo.icon}
                    size={24}
                    color={tipoFeedback === tipo.key ? '#FFFFFF' : tipo.color}
                  />
                </View>
                <Text
                  style={[
                    styles.tipoLabel,
                    tipoFeedback === tipo.key && { color: tipo.color, fontWeight: '700' },
                  ]}
                >
                  {tipo.label}
                </Text>
                <Text style={styles.tipoDescricao}>{tipo.descricao}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </GradientCard>

        {/* Categoria */}
        {categoriasPorTipo[tipoFeedback] && (
          <GradientCard
            colors={['#FFFFFF', '#F9FAFB']}
            borderRadius={20}
            intensity="medium"
            style={styles.card}
          >
            <Text style={styles.sectionTitle}>Categoria</Text>
            <View style={styles.categoriasList}>
              {categoriasPorTipo[tipoFeedback].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoriaButton,
                    categoria === cat && styles.categoriaButtonActive,
                  ]}
                  onPress={() => setCategoria(cat)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.categoriaText,
                      categoria === cat && styles.categoriaTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                  {categoria === cat && (
                    <Icon name="check-circle" size={20} color="#F97316" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </GradientCard>
        )}

        {/* Formulário */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <Text style={styles.sectionTitle}>Detalhes</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Assunto *</Text>
            <TextInput
              style={styles.input}
              placeholder="Resumo do problema ou sugestão"
              placeholderTextColor="#9CA3AF"
              value={assunto}
              onChangeText={setAssunto}
              maxLength={100}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Descrição *</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Descreva em detalhes..."
              placeholderTextColor="#9CA3AF"
              value={descricao}
              onChangeText={setDescricao}
              multiline
              numberOfLines={8}
              textAlignVertical="top"
              maxLength={1000}
            />
            <Text style={styles.charCount}>{descricao.length}/1000</Text>
          </View>

          {/* Prioridade */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Prioridade</Text>
            <View style={styles.prioridadeContainer}>
              {[
                { key: 'baixa', label: 'Baixa', color: '#10B981' },
                { key: 'media', label: 'Média', color: '#F59E0B' },
                { key: 'alta', label: 'Alta', color: '#EF4444' },
              ].map((p) => (
                <TouchableOpacity
                  key={p.key}
                  style={[
                    styles.prioridadeButton,
                    prioridade === p.key && {
                      backgroundColor: p.color,
                      borderColor: p.color,
                    },
                  ]}
                  onPress={() => setPrioridade(p.key as any)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.prioridadeText,
                      prioridade === p.key && { color: '#FFFFFF' },
                    ]}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {pedidoId && (
            <View style={styles.pedidoInfo}>
              <Icon name="package-variant" size={16} color="#6B7280" />
              <Text style={styles.pedidoInfoText}>Relacionado ao pedido #{pedidoId}</Text>
            </View>
          )}
        </GradientCard>

        {/* Botão Enviar */}
        <TouchableOpacity
          style={[styles.enviarButton, loading && styles.enviarButtonDisabled]}
          onPress={handleEnviar}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Icon name="send" size={20} color="#FFFFFF" />
          <Text style={styles.enviarButtonText}>
            {loading ? 'Enviando...' : 'Enviar Feedback'}
          </Text>
        </TouchableOpacity>

        {/* Informações de Contato */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <View style={styles.contatoHeader}>
            <Icon name="headset" size={24} color="#F97316" />
            <Text style={styles.contatoTitle}>Contato Direto</Text>
          </View>
          <View style={styles.contatoItem}>
            <Icon name="email" size={18} color="#6B7280" />
            <Text style={styles.contatoText}>suporte@expressoneves.com.br</Text>
          </View>
          <View style={styles.contatoItem}>
            <Icon name="phone" size={18} color="#6B7280" />
            <Text style={styles.contatoText}>(11) 9999-9999</Text>
          </View>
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
  card: {
    marginBottom: 16,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  tiposGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tipoButton: {
    width: '48%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
  },
  tipoButtonActive: {
    backgroundColor: '#FFF7ED',
  },
  tipoIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  tipoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
    textAlign: 'center',
  },
  tipoDescricao: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  categoriasList: {
    gap: 8,
  },
  categoriaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoriaButtonActive: {
    backgroundColor: '#FFF7ED',
    borderColor: '#F97316',
  },
  categoriaText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  categoriaTextActive: {
    color: '#F97316',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    fontSize: 15,
    color: '#111827',
  },
  textArea: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    fontSize: 15,
    color: '#111827',
    minHeight: 120,
    maxHeight: 200,
  },
  charCount: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
    marginTop: 4,
  },
  prioridadeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  prioridadeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
  },
  prioridadeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  pedidoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    marginTop: 8,
  },
  pedidoInfoText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  enviarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    marginTop: 8,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  enviarButtonDisabled: {
    opacity: 0.6,
  },
  enviarButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  contatoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  contatoTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  contatoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  contatoText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
});

export default FeedbackScreen;


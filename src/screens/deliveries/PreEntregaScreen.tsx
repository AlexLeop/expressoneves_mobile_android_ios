/**
 * Tela de Checklist Pré-Entrega (inspirada no design moderno)
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { ChecklistCard } from '../../components';

const PreEntregaScreen: React.FC = () => {
  const navigation = useNavigation();
  const [checklist, setChecklist] = useState({
    telefoneCarregado: false,
    combustivelSuficiente: false,
    dinheiroTroco: false,
    bolsaTermica: false,
  });

  const toggleItem = (key: keyof typeof checklist) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allChecked = Object.values(checklist).every((item) => item === true);

  const checklistItems = [
    {
      key: 'telefoneCarregado' as const,
      icon: 'battery-charging',
      title: 'Telefone Carregado',
      description: 'Verifique a bateria',
      color: '#F97316',
      isActive: !checklist.telefoneCarregado,
    },
    {
      key: 'combustivelSuficiente' as const,
      icon: 'gas-station',
      title: 'Combustível Suficiente',
      description: 'Verifique o tanque',
      color: '#10B981',
    },
    {
      key: 'dinheiroTroco' as const,
      icon: 'cash-multiple',
      title: 'Dinheiro para Troco',
      description: 'Tenha troco disponível',
      color: '#3B82F6',
    },
    {
      key: 'bolsaTermica' as const,
      icon: 'bag-personal',
      title: 'Bolsa Térmica',
      description: 'Mantenha o alimento quente',
      color: '#8B5CF6',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Antes de Começar</Text>
          <Text style={styles.subtitle}>
            Certifique-se de que está pronto para a entrega!
          </Text>
        </View>
      </View>

      {/* Checklist Grid */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {checklistItems.map((item, index) => (
            <ChecklistCard
              key={item.key}
              icon={item.icon}
              title={item.title}
              description={item.description}
              checked={checklist[item.key]}
              onPress={() => toggleItem(item.key)}
              color={item.color}
              isActive={index === 0 && !checklist.telefoneCarregado}
            />
          ))}
        </View>

        {/* Dica adicional */}
        <View style={styles.tipCard}>
          <Icon name="lightbulb-on" size={24} color="#F97316" />
          <Text style={styles.tipText}>
            Complete todos os itens para garantir uma entrega segura e eficiente
          </Text>
        </View>
      </ScrollView>

      {/* Botão de Ação */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.startButton,
            !allChecked && styles.startButtonDisabled,
          ]}
          onPress={() => {
            if (allChecked) {
              navigation.navigate('Dashboard' as never);
            }
          }}
          disabled={!allChecked}
        >
          <Text style={styles.startButtonText}>Começar Entregas</Text>
          <Icon name="arrow-right" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  headerContent: {
    marginLeft: 0,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF7ED',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 5,
  },
  startButton: {
    backgroundColor: '#F97316',
    borderRadius: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  startButtonDisabled: {
    backgroundColor: '#D1D5DB',
    shadowOpacity: 0,
    elevation: 0,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});

export default PreEntregaScreen;


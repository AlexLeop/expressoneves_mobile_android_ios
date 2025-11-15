/**
 * Tela de Relatórios e Gráficos
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { GradientCard } from '../../components';

const RelatoriosScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy } = useAuthStore();
  const [periodo, setPeriodo] = useState<'7dias' | '30dias' | '3meses' | 'ano'>('30dias');
  const [metricas, setMetricas] = useState({
    totalEntregas: 0,
    taxaSucesso: 0,
    tempoMedio: 0,
    ganhoMedio: 0,
    kmMedio: 0,
  });

  useEffect(() => {
    loadMetricas();
  }, [periodo, motoboy]);

  const loadMetricas = async () => {
    if (!motoboy?.id) return;

    try {
      // Calcular datas
      const agora = new Date();
      let dataInicio: Date;

      switch (periodo) {
        case '7dias':
          dataInicio = new Date(agora);
          dataInicio.setDate(dataInicio.getDate() - 7);
          break;
        case '30dias':
          dataInicio = new Date(agora);
          dataInicio.setDate(dataInicio.getDate() - 30);
          break;
        case '3meses':
          dataInicio = new Date(agora);
          dataInicio.setMonth(dataInicio.getMonth() - 3);
          break;
        case 'ano':
          dataInicio = new Date(agora.getFullYear(), 0, 1);
          break;
        default:
          dataInicio = new Date(agora);
          dataInicio.setDate(dataInicio.getDate() - 30);
      }

      // Buscar entregas
      const { data: entregas, error } = await supabase
        .from('pedidos')
        .select('id, valor_frete, distancia_km, status, created_at')
        .eq('motoboy_id', motoboy.id)
        .gte('created_at', dataInicio.toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      const entregasConcluidas = entregas?.filter((e) => e.status === 'entregue') || [];
      const totalEntregas = entregasConcluidas.length;
      const totalGanhos = entregasConcluidas.reduce((sum, e) => sum + (e.valor_frete || 0), 0);
      const totalKm = entregasConcluidas.reduce((sum, e) => sum + (e.distancia_km || 0), 0);

      // Calcular tempo médio real
      let tempoTotalMinutos = 0;
      let entregasComTempo = 0;
      
      entregasConcluidas.forEach((entrega) => {
        if (entrega.data_hora_pedido && entrega.data_hora_entrega) {
          const inicio = new Date(entrega.data_hora_pedido);
          const fim = new Date(entrega.data_hora_entrega);
          const diffMs = fim.getTime() - inicio.getTime();
          const diffMinutos = Math.round(diffMs / (1000 * 60));
          if (diffMinutos > 0) {
            tempoTotalMinutos += diffMinutos;
            entregasComTempo++;
          }
        }
      });
      
      const tempoMedio = entregasComTempo > 0 ? Math.round(tempoTotalMinutos / entregasComTempo) : 0;

      setMetricas({
        totalEntregas,
        taxaSucesso: entregas?.length ? (totalEntregas / entregas.length) * 100 : 0,
        tempoMedio: tempoMedio,
        ganhoMedio: totalEntregas ? totalGanhos / totalEntregas : 0,
        kmMedio: totalEntregas ? totalKm / totalEntregas : 0,
      });
    } catch (error: any) {
      console.error('Erro ao carregar métricas:', error);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const periodos = [
    { key: '7dias', label: '7 Dias' },
    { key: '30dias', label: '30 Dias' },
    { key: '3meses', label: '3 Meses' },
    { key: 'ano', label: 'Este Ano' },
  ];

  const MetricCard: React.FC<{
    icon: string;
    iconColor: string;
    title: string;
    value: string | number;
    subtitle?: string;
  }> = ({ icon, iconColor, title, value, subtitle }) => (
    <GradientCard
      colors={['#FFFFFF', '#F9FAFB']}
      borderRadius={20}
      intensity="medium"
      style={styles.metricCard}
    >
      <View style={[styles.metricIcon, { backgroundColor: `${iconColor}15` }]}>
        <Icon name={icon} size={28} color={iconColor} />
      </View>
      <Text style={styles.metricTitle}>{title}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      {subtitle && <Text style={styles.metricSubtitle}>{subtitle}</Text>}
    </GradientCard>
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
        <Text style={styles.headerTitle}>Relatórios</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Seletor de Período */}
        <View style={styles.periodoContainer}>
          {periodos.map((p) => (
            <TouchableOpacity
              key={p.key}
              style={[styles.periodoButton, periodo === p.key && styles.periodoButtonActive]}
              onPress={() => setPeriodo(p.key as any)}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.periodoText, periodo === p.key && styles.periodoTextActive]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Métricas */}
        <View style={styles.metricsGrid}>
          <MetricCard
            icon="package-variant"
            iconColor="#3B82F6"
            title="Total de Entregas"
            value={metricas.totalEntregas}
            subtitle="entregas realizadas"
          />
          <MetricCard
            icon="check-circle"
            iconColor="#10B981"
            title="Taxa de Sucesso"
            value={`${metricas.taxaSucesso.toFixed(1)}%`}
            subtitle="entregas concluídas"
          />
          <MetricCard
            icon="clock-time-four"
            iconColor="#F97316"
            title="Tempo Médio"
            value={`${metricas.tempoMedio} min`}
            subtitle="por entrega"
          />
          <MetricCard
            icon="currency-usd"
            iconColor="#10B981"
            title="Ganho Médio"
            value={formatCurrency(metricas.ganhoMedio)}
            subtitle="por entrega"
          />
          <MetricCard
            icon="map-marker-distance"
            iconColor="#8B5CF6"
            title="KM Médio"
            value={`${metricas.kmMedio.toFixed(1)} km`}
            subtitle="por entrega"
          />
        </View>

        {/* Gráficos Placeholder */}
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.chartCard}
        >
          <Text style={styles.chartTitle}>Gráfico de Entregas</Text>
          <View style={styles.chartPlaceholder}>
            <Icon name="chart-line" size={64} color="#9CA3AF" />
            <Text style={styles.chartPlaceholderText}>
              Gráfico será implementado com biblioteca de gráficos
            </Text>
          </View>
        </GradientCard>

        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.chartCard}
        >
          <Text style={styles.chartTitle}>Gráfico de Ganhos</Text>
          <View style={styles.chartPlaceholder}>
            <Icon name="chart-bar" size={64} color="#9CA3AF" />
            <Text style={styles.chartPlaceholderText}>
              Gráfico será implementado com biblioteca de gráficos
            </Text>
          </View>
        </GradientCard>

        {/* Botão Exportar */}
        <TouchableOpacity style={styles.exportButton}>
          <Icon name="file-export" size={20} color="#FFFFFF" />
          <Text style={styles.exportButtonText}>Exportar Relatório</Text>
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
    backgroundColor: '#3B82F6',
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
  periodoContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  periodoButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  periodoButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  periodoText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodoTextActive: {
    color: '#FFFFFF',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  metricCard: {
    width: '48%',
    padding: 16,
    alignItems: 'center',
  },
  metricIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
    textAlign: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  metricSubtitle: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  chartCard: {
    padding: 20,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  chartPlaceholder: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  chartPlaceholderText: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 12,
    textAlign: 'center',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    marginTop: 8,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  exportButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
});

export default RelatoriosScreen;


/**
 * Tela de Mapa - Layout exato do design de referência
 */

import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  Animated,
  ImageBackground,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { useLocation } from '../../hooks/useLocation';
import { supabase } from '../../config/supabase';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, SHADOWS } from '../../constants';

const MapaScreen: React.FC = () => {
  const { motoboy, updateDisponibilidade, initialized } = useAuthStore();
  // Só habilitar GPS após inicialização completa e se houver motoboy
  const { location, error: locationError, loading: locationLoading } = useLocation({
    enabled: initialized && !!motoboy?.id,
    updateInterval: 30000,
  });
  const [disponivel, setDisponivel] = useState(motoboy?.ativo ?? false);
  const [updating, setUpdating] = useState(false);
  const [ganhosHoje, setGanhosHoje] = useState(0);
  const mapRef = useRef<MapView>(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Atualizar disponibilidade quando motoboy mudar
  useEffect(() => {
    if (motoboy) {
      setDisponivel(motoboy.ativo ?? false);
    }
  }, [motoboy]);

  // Carregar ganhos de hoje
  useEffect(() => {
    const loadGanhos = async () => {
      if (!motoboy?.id) return;

      try {
        const hoje = new Date().toISOString().split('T')[0];
        const { data: entregasHoje } = await supabase
          .from('pedidos')
          .select('valor_frete')
          .eq('motoboy_id', motoboy.id)
          .eq('status', 'entregue')
          .gte('data_hora_entrega', `${hoje}T00:00:00`);

        const ganhos = entregasHoje?.reduce((sum, e) => sum + (e.valor_frete || 0), 0) || 0;
        setGanhosHoje(ganhos);
      } catch (error) {
        console.error('Erro ao carregar ganhos:', error);
      }
    };

    loadGanhos();
  }, [motoboy]);

  // Centralizar mapa na localização
  useEffect(() => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000,
      );
    }
  }, [location]);

  const toggleDisponibilidade = async () => {
    if (!motoboy?.id) {
      Alert.alert('Erro', 'Motoboy não encontrado');
      return;
    }

    setUpdating(true);
    const novoStatus = !disponivel;

    // Animação do botão
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    try {
      const { error } = await supabase
        .from('motoboys')
        .update({
          ativo: novoStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', motoboy.id);

      if (error) throw error;

      setDisponivel(novoStatus);
      updateDisponibilidade(novoStatus);
      await useAuthStore.getState().loadMotoboy();
    } catch (error: any) {
      console.error('Erro ao atualizar disponibilidade:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o status');
    } finally {
      setUpdating(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Coordenadas padrão (Niterói)
  const defaultRegion = {
    latitude: -22.9068,
    longitude: -43.1729,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  const currentRegion = location
    ? {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : defaultRegion;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Mapa */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={currentRegion}
          region={location ? currentRegion : defaultRegion}
          showsUserLocation={!!location}
          showsMyLocationButton={false}
          followsUserLocation={false}
          loadingEnabled={false}
          mapType="standard"
        >
          {location && (
            <Marker
              coordinate={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              title="Minha Localização"
            >
              <View
                style={[
                  styles.markerContainer,
                  { backgroundColor: disponivel ? COLORS.success : COLORS.textSecondary },
                ]}
              >
                <Icon name="motorbike" size={32} color={COLORS.white} />
              </View>
            </Marker>
          )}
        </MapView>
      </View>

      {/* Header - Card de Ganhos e Botão Refresh */}
      <View style={styles.header}>
        <View style={styles.earningsCard}>
          <Text style={styles.earningsLabel}>Ganhos de Hoje</Text>
          <Text style={styles.earningsValue}>{formatCurrency(ganhosHoje)}</Text>
        </View>
        <TouchableOpacity style={styles.refreshButton} activeOpacity={0.8}>
          <Icon name="refresh" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Botão de Disponibilidade */}
      <View style={styles.availabilityContainer}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={[
              styles.availabilityButton,
              { backgroundColor: disponivel ? COLORS.success : COLORS.textSecondary },
              updating && styles.availabilityButtonDisabled,
            ]}
            onPress={toggleDisponibilidade}
            disabled={updating}
            activeOpacity={0.8}
          >
            <Text style={styles.availabilityButtonText}>
              {disponivel ? 'LIVRE' : 'INDISPONÍVEL'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  mapContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  header: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.md,
    zIndex: 10,
  },
  earningsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    ...SHADOWS.lg,
  },
  earningsLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  earningsValue: {
    fontSize: FONT_SIZES.xl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.primary,
  },
  refreshButton: {
    backgroundColor: COLORS.surface,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
  },
  availabilityContainer: {
    position: 'absolute',
    bottom: 96,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  availabilityButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 9999,
    ...SHADOWS.xl,
  },
  availabilityButtonDisabled: {
    opacity: 0.6,
  },
  availabilityButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  markerContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: COLORS.white,
    ...SHADOWS.xl,
  },
});

export default MapaScreen;

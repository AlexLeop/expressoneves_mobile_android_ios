/**
 * Tela de Detalhes da Entrega - Layout EXATO do design de referência
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Image,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { supabase } from '../../config/supabase';
import { Pedido } from '../../types';
import { SlideButton } from '../../components';
import { getRoute, geocodeAddress, RouteCoordinates } from '../../services/mapsService';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, SHADOWS } from '../../constants';

const { width, height } = Dimensions.get('window');

const EntregasDetalhesScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  
  // Tratamento seguro dos parâmetros
  let pedido: Pedido | null = null;
  try {
    const params = route.params as any;
    pedido = params?.pedido || null;
  } catch (error) {
    console.error('Erro ao obter pedido dos parâmetros:', error);
  }

  const [loading, setLoading] = useState(false);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [routeCoordinates, setRouteCoordinates] = useState<RouteCoordinates[]>([]);
  const [lojaCoords, setLojaCoords] = useState<RouteCoordinates>({
    latitude: -22.9068,
    longitude: -43.1729,
  });
  const [clienteCoords, setClienteCoords] = useState<RouteCoordinates>({
    latitude: -22.9078,
    longitude: -43.1739,
  });
  const mapRef = useRef<MapView>(null);
  const loadingRef = useRef(false);

  const formatCurrency = (value: number | null) => {
    if (!value) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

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
    return 'Endereço não informado';
  };

  const getClienteEndereco = () => {
    if (!pedido) return 'Endereço não informado';
    if (pedido.cliente) {
      if (typeof pedido.cliente === 'string') {
        try {
          const clienteParsed = JSON.parse(pedido.cliente);
          return formatEndereco(clienteParsed.endereco || clienteParsed);
        } catch {
          return pedido.cliente;
        }
      }
      if (typeof pedido.cliente === 'object') {
        return formatEndereco(pedido.cliente.endereco || pedido.cliente);
      }
    }
    return 'Endereço não informado';
  };

  // Carregar coordenadas e rota
  useEffect(() => {
    if (pedido?.id && !loadingRef.current) {
      loadCoordinatesAndRoute();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedido?.id]);

  const loadCoordinatesAndRoute = async () => {
    if (loadingRef.current || !pedido) return;
    
    loadingRef.current = true;
    setLoadingRoute(true);
    
    try {
      // Geocodificar endereços
      const lojaEndereco = formatEndereco(pedido.loja?.endereco);
      const clienteEndereco = getClienteEndereco();

      const [lojaCoordsResult, clienteCoordsResult] = await Promise.all([
        geocodeAddress(lojaEndereco),
        geocodeAddress(clienteEndereco),
      ]);

      if (lojaCoordsResult) {
        setLojaCoords(lojaCoordsResult);
      }
      if (clienteCoordsResult) {
        setClienteCoords(clienteCoordsResult);
      }

      // Obter rota apenas se tiver coordenadas válidas
      if (lojaCoordsResult && clienteCoordsResult) {
        const route = await getRoute(lojaCoordsResult, clienteCoordsResult);
        setRouteCoordinates(route);

        // Ajustar mapa para mostrar toda a rota (com delay para evitar travamento)
        setTimeout(() => {
          if (mapRef.current && route.length > 0) {
            mapRef.current.fitToCoordinates(route, {
              edgePadding: {
                top: 100,
                right: 50,
                bottom: 300,
                left: 50,
              },
              animated: true,
            });
          }
        }, 500);
      }
    } catch (error) {
      console.error('Erro ao carregar coordenadas:', error);
    } finally {
      loadingRef.current = false;
      setLoadingRoute(false);
    }
  };

  const getClienteNome = () => {
    if (!pedido) return 'Cliente';
    if (pedido.cliente) {
      if (typeof pedido.cliente === 'string') {
        try {
          const clienteParsed = JSON.parse(pedido.cliente);
          return clienteParsed.nome || 'Cliente';
        } catch {
          return 'Cliente';
        }
      }
      if (typeof pedido.cliente === 'object') {
        return pedido.cliente.nome || 'Cliente';
      }
    }
    return 'Cliente';
  };

  const getClienteTelefone = () => {
    if (!pedido) return null;
    if (pedido.cliente) {
      if (typeof pedido.cliente === 'string') {
        try {
          const clienteParsed = JSON.parse(pedido.cliente);
          return clienteParsed.telefone;
        } catch {
          return null;
        }
      }
      if (typeof pedido.cliente === 'object') {
        return pedido.cliente.telefone;
      }
    }
    return null;
  };

  const getClienteAvatar = () => {
    if (!pedido) return null;
    if (pedido.cliente) {
      if (typeof pedido.cliente === 'string') {
        try {
          const clienteParsed = JSON.parse(pedido.cliente);
          return clienteParsed.avatarUrl || clienteParsed.avatar_url;
        } catch {
          return null;
        }
      }
      if (typeof pedido.cliente === 'object') {
        return pedido.cliente.avatarUrl || pedido.cliente.avatar_url;
      }
    }
    return null;
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleViewRoute = () => {
    // Não redireciona para app externo - apenas ajusta o mapa para mostrar a rota
    if (mapRef.current && routeCoordinates.length > 0) {
      mapRef.current.fitToCoordinates(routeCoordinates, {
        edgePadding: {
          top: 100,
          right: 50,
          bottom: 300,
          left: 50,
        },
        animated: true,
      });
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('pedidos')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
          ...(newStatus === 'entregue' && {
            data_hora_entrega: new Date().toISOString(),
          }),
        })
        .eq('id', pedido.id);

      if (error) throw error;

      Alert.alert('Sucesso', 'Status atualizado com sucesso');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao atualizar status');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const getRetirarAte = () => {
    if (pedido?.data_hora_pedido) {
      const pedidoDate = new Date(pedido.data_hora_pedido);
      pedidoDate.setMinutes(pedidoDate.getMinutes() + 15);
      return formatTime(pedidoDate.toISOString());
    }
    return formatTime(new Date().toISOString());
  };

  const getTempoEstimado = () => {
    if (pedido?.distancia_km) {
      return Math.round(pedido.distancia_km * 5);
    }
    return 15;
  };

  // Verificar se pedido existe antes de renderizar
  if (!pedido) {
    return (
      <View style={styles.container}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Background Map */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={{
            latitude: lojaCoords.latitude,
            longitude: lojaCoords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
          showsUserLocation={false}
          showsMyLocationButton={false}
          onMapReady={() => {
            // Mapa pronto, pode ajustar visualização se necessário
          }}
        >
          <Marker coordinate={lojaCoords} title={pedido.loja?.nome || 'Loja'}>
            <View style={[styles.markerContainer, styles.markerLoja]}>
              <Icon name="store" size={24} color={COLORS.white} />
            </View>
          </Marker>
          <Marker coordinate={clienteCoords} title={getClienteNome()}>
            <View style={[styles.markerContainer, styles.markerCliente]}>
              <Icon name="map-marker" size={24} color={COLORS.white} />
            </View>
          </Marker>
          {routeCoordinates.length > 0 && (
            <Polyline
              coordinates={routeCoordinates}
              strokeColor={COLORS.primary}
              strokeWidth={4}
            />
          )}
        </MapView>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Bottom Sheet */}
      <View style={styles.bottomSheet}>
        <View style={styles.handle} />
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Info */}
          <View style={styles.headerInfo}>
            <View style={styles.headerInfoLeft}>
              <Text style={styles.headerInfoTitle}>Retirar até {getRetirarAte()}</Text>
              <Text style={styles.headerInfoSubtitle}>
                {pedido.itens?.length || 0} itens • {getTempoEstimado()} min total
              </Text>
            </View>
            <Text style={styles.headerInfoValue}>{formatCurrency(pedido.valor_frete)}</Text>
          </View>

          {/* Retirada */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Retirada</Text>
            <View style={styles.locationCard}>
              <View style={styles.locationInfo}>
                <View style={styles.locationIconContainer}>
                  <Icon name="store" size={32} color={COLORS.primary} />
                </View>
                <View style={styles.locationDetails}>
                  <Text style={styles.locationName} numberOfLines={1}>
                    {pedido.loja?.nome || 'Loja'}
                  </Text>
                  <Text style={styles.locationAddress} numberOfLines={2}>
                    {formatEndereco(pedido.loja?.endereco)}
                  </Text>
                </View>
              </View>
              {pedido.loja?.telefone && (
                <TouchableOpacity
                  style={styles.phoneButton}
                  onPress={() => handleCall(pedido.loja!.telefone!)}
                  activeOpacity={0.8}
                >
                  <Icon name="phone" size={24} color={COLORS.primary} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Entrega */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Entrega</Text>
            <View style={styles.locationCard}>
              <View style={styles.locationInfo}>
                {getClienteAvatar() ? (
                  <Image
                    source={{ uri: getClienteAvatar()! }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <View style={styles.avatarContainer}>
                    <Icon name="account-circle" size={48} color={COLORS.primary} />
                  </View>
                )}
                <View style={styles.locationDetails}>
                  <Text style={styles.locationName} numberOfLines={1}>
                    {getClienteNome()}
                  </Text>
                  <Text style={styles.locationAddress} numberOfLines={2}>
                    {getClienteEndereco()}
                  </Text>
                </View>
              </View>
              {getClienteTelefone() && (
                <TouchableOpacity
                  style={styles.phoneButtonSuccess}
                  onPress={() => handleCall(getClienteTelefone()!)}
                  activeOpacity={0.8}
                >
                  <Icon name="phone" size={24} color={COLORS.white} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Botão Ver Rota */}
          <TouchableOpacity style={styles.mapButton} onPress={handleViewRoute} activeOpacity={0.8}>
            <Icon name="map-marker" size={20} color={COLORS.textPrimary} />
            <Text style={styles.mapButtonText}>Ver Rota no Mapa</Text>
          </TouchableOpacity>

          {/* Itens do Pedido */}
          {pedido.itens && pedido.itens.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Itens do Pedido ({pedido.itens.length})
              </Text>
              <View style={styles.itemsList}>
                {pedido.itens.map((item: any, index: number) => (
                  <View key={index} style={styles.itemCard}>
                    <View style={styles.itemCheckbox}>
                      <Icon name="check" size={16} color={COLORS.white} />
                    </View>
                    <Text style={styles.itemText}>
                      {item.quantidade || 1}x {item.nome || `Item ${index + 1}`}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Action Footer */}
        <View style={styles.footer}>
          {pedido.status === 'pronto' && (
            <SlideButton
              text="Deslize Após Retirada"
              onSlideComplete={() => handleUpdateStatus('saiu_entrega')}
              icon="check"
              disabled={loading}
            />
          )}
          {pedido.status === 'saiu_entrega' && (
            <SlideButton
              text="Deslize Após Entrega"
              onSlideComplete={() => handleUpdateStatus('entregue')}
              icon="check"
              disabled={loading}
            />
          )}
        </View>
      </View>
    </View>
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
  markerContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  markerLoja: {
    backgroundColor: COLORS.primary,
  },
  markerCliente: {
    backgroundColor: COLORS.info,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 56,
    paddingHorizontal: SPACING.md,
    zIndex: 10,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: height * 0.85,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    ...SHADOWS.xl,
  },
  handle: {
    width: 48,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.xl,
    paddingBottom: SPACING.md,
    gap: SPACING.xl,
  },
  headerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerInfoLeft: {
    flex: 1,
  },
  headerInfoTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  headerInfoSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  headerInfoValue: {
    fontSize: 28,
    fontWeight: FONT_WEIGHTS.extrabold,
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  section: {
    gap: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
  },
  locationCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.xl,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.sm,
  },
  locationIconContainer: {
    marginRight: SPACING.md,
  },
  avatarContainer: {
    marginRight: SPACING.md,
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: SPACING.md,
  },
  locationDetails: {
    flex: 1,
  },
  locationName: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  locationAddress: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  phoneButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: `${COLORS.primary}33`,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  phoneButtonSuccess: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    paddingVertical: 14,
    borderRadius: BORDER_RADIUS.lg,
    gap: SPACING.sm,
  },
  mapButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
  },
  itemsList: {
    gap: SPACING.sm,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  itemCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  itemText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.textPrimary,
  },
  footer: {
    padding: SPACING.xl,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});

export default EntregasDetalhesScreen;

/**
 * Tela de Navegação GPS em Tempo Real
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Linking,
  Alert,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useLocation } from '../../hooks/useLocation';
import { Pedido } from '../../types';
import { GradientCard } from '../../components';
import { getRoute, geocodeAddress, RouteCoordinates } from '../../services/mapsService';

const { width, height } = Dimensions.get('window');

const NavegacaoGPSScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { pedido } = (route.params as { pedido: Pedido }) || {};
  const { location } = useLocation({ enabled: true });
  const mapRef = useRef<MapView>(null);

  const [direcao, setDirecao] = useState<string>('');
  const [tempoRestante, setTempoRestante] = useState<string>('15 min');
  const [distanciaRestante, setDistanciaRestante] = useState<number>(0);
  const [horarioChegada, setHorarioChegada] = useState<string>('');
  const [routeCoordinates, setRouteCoordinates] = useState<RouteCoordinates[]>([]);
  const [lojaCoords, setLojaCoords] = useState<RouteCoordinates>({
    latitude: -23.5505,
    longitude: -46.6333,
  });
  const [clienteCoords, setClienteCoords] = useState<RouteCoordinates>({
    latitude: -23.5632,
    longitude: -46.6544,
  });
  const loadingCoordsRef = useRef(false);

  // Carregar coordenadas e rota
  useEffect(() => {
    if (pedido?.id && !loadingCoordsRef.current) {
      loadCoordinatesAndRoute();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedido?.id]);

  const loadCoordinatesAndRoute = async () => {
    if (loadingCoordsRef.current) return;
    
    loadingCoordsRef.current = true;
    
    try {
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
        if (pedido?.cliente) {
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
    } catch (error) {
      console.error('Erro ao carregar coordenadas:', error);
    } finally {
      loadingCoordsRef.current = false;
    }
  };

  const routeLoadingRef = useRef(false);
  
  useEffect(() => {
    if (location && clienteCoords.latitude !== -23.5632 && !routeLoadingRef.current) {
      routeLoadingRef.current = true;
      
      // Calcular distância e tempo
      const distancia = calcularDistancia(
        location.coords.latitude,
        location.coords.longitude,
        clienteCoords.latitude,
        clienteCoords.longitude
      );
      setDistanciaRestante(distancia);
      setTempoRestante(`${Math.round(distancia * 2)} min`);

      // Calcular horário de chegada
      const agora = new Date();
      agora.setMinutes(agora.getMinutes() + Math.round(distancia * 2));
      setHorarioChegada(agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));

      // Obter rota (com debounce para evitar múltiplas chamadas)
      const timeoutId = setTimeout(() => {
        getRoute(
          { latitude: location.coords.latitude, longitude: location.coords.longitude },
          clienteCoords,
        ).then((route) => {
          setRouteCoordinates(route);
          routeLoadingRef.current = false;
        }).catch(() => {
          routeLoadingRef.current = false;
        });
      }, 1000);

      return () => {
        clearTimeout(timeoutId);
        routeLoadingRef.current = false;
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.coords?.latitude, location?.coords?.longitude, clienteCoords.latitude, clienteCoords.longitude]);

  const calcularDistancia = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Raio da Terra em km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const abrirNavegacao = () => {
    // Não redireciona para app externo - ajusta o mapa para mostrar a rota
    if (mapRef.current && location) {
      mapRef.current.fitToCoordinates(
        [
          { latitude: location.coords.latitude, longitude: location.coords.longitude },
          clienteCoords,
        ],
        {
          edgePadding: { top: 100, right: 50, bottom: 100, left: 50 },
          animated: true,
        },
      );
    }
  };

  const atualizarStatus = async (status: string) => {
    // Implementar atualização de status no backend
    Alert.alert('Sucesso', `Status atualizado para: ${status}`);
  };

  if (!pedido) {
    return (
      <View style={styles.container}>
        <Text>Nenhuma entrega selecionada</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Mapa em tela cheia */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: location?.coords.latitude || lojaCoords.latitude,
          longitude: location?.coords.longitude || lojaCoords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
        showsMyLocationButton={false}
        followsUserLocation
      >
        {/* Marcador da loja */}
        <Marker
          coordinate={lojaCoords}
          title="Loja"
          description={pedido.loja?.nome || 'Loja'}
        >
          <View style={styles.markerLoja}>
            <Icon name="store" size={24} color="#FFFFFF" />
          </View>
        </Marker>

        {/* Marcador do cliente */}
        <Marker
          coordinate={clienteCoords}
          title="Cliente"
          description={pedido.cliente?.nome || 'Cliente'}
        >
          <View style={styles.markerCliente}>
            <Icon name="map-marker" size={32} color="#FFFFFF" />
          </View>
        </Marker>

        {/* Rota */}
        {routeCoordinates.length > 0 ? (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#F97316"
            strokeWidth={4}
          />
        ) : location ? (
          <Polyline
            coordinates={[
              { latitude: location.coords.latitude, longitude: location.coords.longitude },
              clienteCoords,
            ]}
            strokeColor="#F97316"
            strokeWidth={4}
          />
        ) : null}
      </MapView>

      {/* Barra superior com instruções */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color="#111827" />
        </TouchableOpacity>
        <View style={styles.instructionContainer}>
          <Icon name="navigation" size={20} color="#F97316" />
          <Text style={styles.instruction}>{direcao || 'Siga em frente'}</Text>
        </View>
        <TouchableOpacity style={styles.audioButton}>
          <Icon name="volume-high" size={24} color="#111827" />
        </TouchableOpacity>
      </View>

      {/* Barra inferior com informações */}
      <View style={styles.bottomBar}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Icon name="clock-outline" size={18} color="#6B7280" />
            <Text style={styles.infoValue}>{tempoRestante}</Text>
          </View>
          <View style={styles.infoItem}>
            <Icon name="map-marker-distance" size={18} color="#6B7280" />
            <Text style={styles.infoValue}>{distanciaRestante.toFixed(1)} km</Text>
          </View>
          <View style={styles.infoItem}>
            <Icon name="clock-time-four" size={18} color="#6B7280" />
            <Text style={styles.infoValue}>{horarioChegada}</Text>
          </View>
        </View>
        <Text style={styles.address} numberOfLines={1}>
          {typeof pedido.cliente?.endereco === 'string'
            ? pedido.cliente.endereco
            : pedido.cliente?.endereco?.logradouro || 'Endereço não informado'}
        </Text>
        <TouchableOpacity style={styles.navigateButton} onPress={abrirNavegacao}>
          <Icon name="navigation" size={20} color="#FFFFFF" />
          <Text style={styles.navigateButtonText}>Abrir Navegação</Text>
        </TouchableOpacity>
      </View>

      {/* Botões de ação rápida */}
      <View style={styles.actionButtons}>
        {pedido.status === 'pronto' && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => atualizarStatus('saiu_entrega')}
          >
            <Icon name="truck-delivery" size={20} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Saiu para Entrega</Text>
          </TouchableOpacity>
        )}
        {pedido.status === 'saiu_entrega' && (
          <>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => atualizarStatus('chegou_destino')}
            >
              <Icon name="map-marker-check" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Chegou no Destino</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonSuccess]}
              onPress={() => atualizarStatus('entregue')}
            >
              <Icon name="check-circle" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Entregue</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  map: {
    width: width,
    height: height,
  },
  topBar: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginHorizontal: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  backButton: {
    marginRight: 12,
    padding: 8,
  },
  instructionContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  instruction: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  audioButton: {
    padding: 8,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  address: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    textAlign: 'center',
  },
  navigateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F97316',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  navigateButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  actionButtons: {
    position: 'absolute',
    bottom: 200,
    right: 16,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  actionButtonSuccess: {
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  markerLoja: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  markerCliente: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
});

export default NavegacaoGPSScreen;


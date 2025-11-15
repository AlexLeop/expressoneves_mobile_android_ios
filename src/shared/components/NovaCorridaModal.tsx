/**
 * Modal de Nova Corrida - Layout exato do design de referência
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Pedido } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, SHADOWS } from '../../constants';

const { width, height } = Dimensions.get('window');

interface NovaCorridaModalProps {
  visible: boolean;
  pedido: Pedido | null;
  onAccept: () => void;
  onReject: () => void;
  countdown?: number;
}

const NovaCorridaModal: React.FC<NovaCorridaModalProps> = ({
  visible,
  pedido,
  onAccept,
  onReject,
  countdown = 5,
}) => {
  const [currentCountdown, setCurrentCountdown] = useState(countdown);
  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      setCurrentCountdown(countdown);
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 10,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  useEffect(() => {
    if (visible && currentCountdown > 0) {
      const timer = setTimeout(() => {
        setCurrentCountdown(currentCountdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (visible && currentCountdown === 0) {
      onReject();
    }
  }, [visible, currentCountdown, onReject]);

  useEffect(() => {
    if (visible) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [visible]);

  // NUNCA retornar null - sempre retornar um Modal válido (mesmo que invisível)
  // Isso evita o erro "Cannot add a null child view to a ViewGroup"
  if (!pedido) {
    return (
      <Modal
        visible={false}
        transparent={true}
        animationType="none"
        onRequestClose={() => {}}
      >
        <View style={{ width: 0, height: 0, opacity: 0 }} />
      </Modal>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const calcularValorPorKm = () => {
    if (pedido.distancia_km && pedido.distancia_km > 0) {
      return (pedido.valor_frete || 0) / pedido.distancia_km;
    }
    return 0;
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

  const getParadas = () => {
    let paradas = 1; // Sempre tem pelo menos a entrega
    if (pedido.tem_retorno) paradas += 1; // + retorno
    return paradas;
  };

  // Construir rota no formato do layout de referência
  const getRoute = () => {
    const route = [];
    
    // Retirada (Loja)
    route.push({
      type: 'pickup',
      name: pedido.loja?.nome || 'Loja',
      address: pedido.loja?.endereco 
        ? formatEndereco(pedido.loja.endereco)
        : 'Endereço não informado',
    });
    
    // Entrega (Cliente)
    route.push({
      type: 'dropoff',
      name: 'Entrega',
      address: getClienteEndereco(),
    });
    
    // Retorno (se houver)
    if (pedido.tem_retorno) {
      route.push({
        type: 'return',
        name: 'Retorno',
        address: pedido.loja?.endereco 
          ? formatEndereco(pedido.loja.endereco)
          : 'Endereço não informado',
      });
    }
    
    return route;
  };

  return (
    <Modal 
      visible={visible} 
      transparent 
      animationType="none" 
      onRequestClose={onReject}
      presentationStyle="overFullScreen"
      statusBarTranslucent={true}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <Animated.View
          style={[
            styles.modalContainer,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Conteúdo Principal */}
          <View style={styles.content}>
            {/* Header com Valor */}
            <View style={styles.header}>
              <Text style={styles.valorTotal}>
                {formatCurrency(pedido.valor_frete || 0)}
              </Text>
              <View style={styles.badgeValorKm}>
                <Text style={styles.valorKm}>
                  {formatCurrency(calcularValorPorKm())} por km
                </Text>
              </View>
            </View>

            {/* Informações de Distância e Paradas */}
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Icon name="flag" size={16} color={COLORS.textSecondary} />
                <Text style={styles.infoText}>
                  {pedido.distancia_km ? `${pedido.distancia_km} Km` : 'N/A'}
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Icon name="map-marker" size={16} color={COLORS.textSecondary} />
                <Text style={styles.infoText}>{getParadas()} paradas</Text>
              </View>
            </View>

            {/* Rota */}
            <View style={styles.routeContainer}>
              {getRoute().map((stop, index) => {
                const isLast = index === getRoute().length - 1;
                const getIconName = () => {
                  if (stop.type === 'pickup') return 'store';
                  if (stop.type === 'return') return 'flag';
                  return 'map-marker';
                };
                
                return (
                  <View key={index} style={styles.routeStep}>
                    <View style={styles.routeIconColumn}>
                      <View style={styles.routeIconCircle}>
                        <Icon 
                          name={getIconName()} 
                          size={20} 
                          color={COLORS.textSecondary} 
                        />
                      </View>
                      {!isLast && (
                        <View style={styles.routeLineContainer}>
                          {Array.from({ length: 4 }).map((_, i) => (
                            <View key={i} style={styles.routeLineDot} />
                          ))}
                        </View>
                      )}
                    </View>
                    <View style={styles.routeContent}>
                      <Text style={styles.routeName}>
                        {stop.name}
                      </Text>
                      <Text style={styles.routeAddress} numberOfLines={2}>
                        {stop.address}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Footer com Ações */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={onReject}
              activeOpacity={0.8}
            >
              <Icon name="close" size={28} color={COLORS.error} />
              <Text style={styles.actionButtonText}>Recusar</Text>
            </TouchableOpacity>

            <View style={styles.countdownContainer}>
              <View style={styles.countdownIcons}>
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <Icon name="chevron-double-left" size={20} color={COLORS.error} />
                </Animated.View>
                <View style={styles.countdownCircle}>
                  <Icon name="motorbike" size={32} color={COLORS.textPrimary} />
                </View>
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <Icon name="chevron-double-right" size={20} color={COLORS.success} />
                </Animated.View>
              </View>
              <Text style={styles.countdownText}>{currentCountdown}</Text>
            </View>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={onAccept}
              activeOpacity={0.8}
            >
              <Icon name="check" size={28} color={COLORS.success} />
              <Text style={[styles.actionButtonText, styles.actionButtonTextSuccess]}>
                Aceitar
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    zIndex: 9999,
    elevation: 9999,
  },
  modalContainer: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    maxWidth: width,
    width: '100%',
    zIndex: 10000,
    elevation: 10000,
  },
  content: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  header: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  valorTotal: {
    fontSize: 36,
    fontWeight: FONT_WEIGHTS.extrabold,
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  badgeValorKm: {
    backgroundColor: COLORS.warningBg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  valorKm: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.warningText,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xxl,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textSecondary,
  },
  routeContainer: {
    paddingTop: SPACING.sm,
  },
  routeStep: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  routeIconColumn: {
    alignItems: 'center',
    marginRight: SPACING.md,
    flexShrink: 0,
  },
  routeIconCircle: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.full,
    padding: SPACING.xs,
  },
  routeContent: {
    flex: 1,
    paddingBottom: SPACING.md,
  },
  routeName: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
    textTransform: 'capitalize',
    marginBottom: SPACING.xs,
  },
  routeAddress: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  routeLineContainer: {
    width: 2,
    flex: 1,
    minHeight: 20,
    marginVertical: SPACING.xs,
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 2,
  },
  routeLineDot: {
    width: 2,
    height: 3,
    backgroundColor: COLORS.border,
    borderRadius: 1,
  },
  footer: {
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionButton: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  actionButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.error,
  },
  actionButtonTextSuccess: {
    color: COLORS.success,
  },
  countdownContainer: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  countdownIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  countdownCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  countdownText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
  },
});

export default NovaCorridaModal;

/**
 * Barra de informações compacta (inspirada no design de apps de entrega)
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface InfoBarProps {
  time?: string;
  address?: string;
  distance?: string;
  timeLabel?: string;
  onRoutePress?: () => void;
}

const InfoBar: React.FC<InfoBarProps> = ({
  time,
  address,
  distance,
  timeLabel,
  onRoutePress,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {time && (
          <View style={styles.infoItem}>
            <Icon name="clock-outline" size={16} color="#FFFFFF" />
            <Text style={styles.infoText}>{time}</Text>
          </View>
        )}
        {address && (
          <View style={styles.infoItem}>
            <Icon name="map-marker" size={16} color="#FFFFFF" />
            <Text style={styles.infoText} numberOfLines={1}>
              {address}
            </Text>
          </View>
        )}
        {distance && (
          <View style={styles.infoItem}>
            <Icon name="map-marker-distance" size={16} color="#FFFFFF" />
            <Text style={styles.infoText}>{distance}</Text>
          </View>
        )}
        {timeLabel && (
          <View style={styles.infoItem}>
            <Text style={styles.infoText}>{timeLabel}</Text>
          </View>
        )}
      </View>
      {onRoutePress && (
        <View style={styles.routeButton}>
          <Icon name="routes" size={20} color="#FFFFFF" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#111827',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  routeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default InfoBar;


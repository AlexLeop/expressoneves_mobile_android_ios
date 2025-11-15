/**
 * Card de checklist moderno (inspirado no design de apps de entrega)
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface ChecklistCardProps {
  icon: string;
  title: string;
  description?: string;
  checked: boolean;
  onPress: () => void;
  color?: string;
  isActive?: boolean;
}

const ChecklistCard: React.FC<ChecklistCardProps> = ({
  icon,
  title,
  description,
  checked,
  onPress,
  color = '#F97316',
  isActive = false,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        isActive && { backgroundColor: color, borderColor: color },
        checked && styles.cardChecked,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.iconContainer,
          (isActive || checked) && { backgroundColor: 'rgba(255, 255, 255, 0.2)' },
        ]}
      >
        <Icon
          name={checked ? 'check-circle' : icon}
          size={32}
          color={isActive || checked ? '#FFFFFF' : color}
        />
      </View>
      <Text
        style={[
          styles.title,
          (isActive || checked) && styles.titleChecked,
        ]}
      >
        {title}
      </Text>
      {description && (
        <Text
          style={[
            styles.description,
            (isActive || checked) && styles.descriptionChecked,
          ]}
        >
          {description}
        </Text>
      )}
      {checked && (
        <View style={styles.checkBadge}>
          <Icon name="check" size={16} color="#FFFFFF" />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    minHeight: 140,
    position: 'relative',
  },
  cardChecked: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FEF3E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginTop: 8,
  },
  titleChecked: {
    color: '#FFFFFF',
  },
  description: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
  },
  descriptionChecked: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  checkBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ChecklistCard;


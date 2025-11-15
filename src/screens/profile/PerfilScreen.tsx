/**
 * Tela de Perfil - Layout exato do design de referência
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, SHADOWS } from '../../constants';

const PerfilScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy, signOut } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Sair', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  const ProfileMenuItem: React.FC<{
    label: string;
    value?: string;
    icon: string;
    onPress?: () => void;
  }> = ({ label, value, icon, onPress }) => (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuItemIconContainer}>
        <Icon name={icon} size={24} color={COLORS.textSecondary} />
      </View>
      <View style={styles.menuItemContent}>
            <Text style={styles.menuItemLabel} numberOfLines={1}>
              {label}
            </Text>
            {value && (
              <Text style={styles.menuItemValue} numberOfLines={1}>
                {value}
              </Text>
            )}
      </View>
      <Icon name="chevron-right" size={20} color={COLORS.textTertiary} />
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {motoboy?.avatar_url ? (
            <Image source={{ uri: motoboy.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Icon name="account" size={40} color={COLORS.textSecondary} />
            </View>
          )}
          <TouchableOpacity style={styles.avatarEditButton} activeOpacity={0.8}>
            <Icon name="pencil" size={16} color={COLORS.white} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerInfo}>
            <Text style={styles.headerName} numberOfLines={1}>
              {motoboy?.nome || 'Motoboy'}
            </Text>
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedBadgeText}>Conta Verificada</Text>
          </View>
        </View>
      </View>

      {/* Seção Conta */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>CONTA</Text>
        <View style={styles.menuCard}>
          <ProfileMenuItem
            label="Dados Pessoais"
            icon="account"
            onPress={() => navigation.navigate('Configuracoes' as never)}
          />
          <View style={styles.menuDivider} />
          <ProfileMenuItem
            label="Dados do Veículo"
            value={motoboy?.veiculo?.placa || 'Moto XYZ-1234'}
            icon="motorbike"
            onPress={() => navigation.navigate('Configuracoes' as never)}
          />
          <View style={styles.menuDivider} />
          <ProfileMenuItem
            label="Documentos"
            icon="file-document"
            onPress={() => navigation.navigate('Configuracoes' as never)}
          />
          <View style={styles.menuDivider} />
          <ProfileMenuItem
            label="Dados Bancários"
            icon="credit-card"
            onPress={() => navigation.navigate('Configuracoes' as never)}
          />
        </View>
      </View>

      {/* Seção APP */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>APP</Text>
        <View style={styles.menuCard}>
          <ProfileMenuItem
            label="Configurações"
            icon="cog"
            onPress={() => navigation.navigate('Configuracoes' as never)}
          />
          <View style={styles.menuDivider} />
          <ProfileMenuItem
            label="Alterar Senha"
            icon="key"
            onPress={() => navigation.navigate('Seguranca' as never)}
          />
        </View>
      </View>

      {/* Botão Sair */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutButtonText}>Sair da Conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.xl,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.xxl,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    ...SHADOWS.lg,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
  },
  avatarEditButton: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: COLORS.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
    ...SHADOWS.md,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    flexShrink: 1,
  },
  verifiedBadge: {
    alignSelf: 'flex-start',
  },
  verifiedBadgeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.success,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textTertiary,
    paddingHorizontal: SPACING.sm,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  menuCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    gap: SPACING.md,
  },
  menuItemIconContainer: {
    backgroundColor: COLORS.gray[100],
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  menuItemValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  menuDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.md,
  },
  logoutButton: {
    backgroundColor: `${COLORS.error}15`,
    paddingVertical: 14,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xxl,
  },
  logoutButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.error,
  },
});

export default PerfilScreen;

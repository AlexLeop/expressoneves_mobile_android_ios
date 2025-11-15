/**
 * Tela de Login
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button, Input } from '../../components';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants';
import { GradientCard } from '../../components';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { signIn } = useAuthStore();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      await signIn(email.trim(), password);
      // Navegação será feita automaticamente pelo App.tsx
    } catch (error: any) {
      Alert.alert(
        'Erro ao fazer login',
        error.message || 'Credenciais inválidas. Verifique e tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header com gradiente */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Icon name="motorbike" size={64} color={COLORS.white} />
            </View>
          </View>
          <Text style={styles.title}>Expresso Neves</Text>
          <Text style={styles.subtitle}>Aplicativo do Motoboy</Text>
        </View>

        {/* Card de Login */}
        <GradientCard
          colors={[COLORS.white, COLORS.gray[50]]}
          borderRadius={BORDER_RADIUS.xxl}
          intensity="medium"
          style={styles.loginCard}
        >
          <View style={styles.form}>
            <Input
              label="E-mail"
              placeholder="seu@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              leftIcon="email"
              editable={!loading}
            />

            <Input
              label="Senha"
              placeholder="Digite sua senha"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              leftIcon="lock"
              editable={!loading}
            />

            <Button
              title={loading ? 'Entrando...' : 'Entrar'}
              onPress={handleLogin}
              variant="primary"
              size="lg"
              loading={loading}
              disabled={loading}
              fullWidth
              icon="login"
              style={styles.loginButton}
            />

            <Button
              title="Esqueci minha senha"
              onPress={() => navigation.navigate('RecuperarSenha' as never)}
              variant="ghost"
              size="md"
              style={styles.forgotPassword}
            />
          </View>
        </GradientCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[50],
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.xl,
    paddingTop: SPACING.xxxl * 2,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xxxl,
  },
  logoContainer: {
    marginBottom: SPACING.lg,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  title: {
    fontSize: FONT_SIZES.xxxl + 4,
    fontWeight: FONT_WEIGHTS.extrabold,
    color: COLORS.gray[900],
    marginTop: SPACING.lg,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.gray[600],
    marginTop: SPACING.sm,
    fontWeight: FONT_WEIGHTS.medium,
  },
  loginCard: {
    marginTop: SPACING.xl,
  },
  form: {
    width: '100%',
  },
  loginButton: {
    marginTop: SPACING.md,
  },
  forgotPassword: {
    marginTop: SPACING.lg,
  },
});

export default LoginScreen;


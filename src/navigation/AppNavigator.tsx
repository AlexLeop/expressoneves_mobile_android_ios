/**
 * Navegação principal do aplicativo (autenticado)
 */

import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Telas - Importações organizadas por categoria
import {
  // Main
  MapaScreen,
  DashboardScreen,
  NotificacoesScreen,
  // Deliveries
  EntregasScreen,
  EntregasDetalhesScreen,
  PreEntregaScreen,
  NavegacaoGPSScreen,
  ProblemaEntregaScreen,
  // Schedules
  EscalasScreen,
  EscalaDetalhesScreen,
  // Journeys
  JornadasScreen,
  JornadaDetalhesScreen,
  // Profile
  PerfilScreen,
  ConfiguracoesScreen,
  SegurancaScreen,
  // Financial
  ExtratoGanhosScreen,
  HistoricoPagamentosScreen,
  RelatoriosScreen,
  // Communication
  ChatLojScreen,
  // Feedback
  AvaliacoesScreen,
  FeedbackScreen,
} from '../screens';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack de Entregas
const EntregasStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="EntregasList"
      component={EntregasScreen}
      options={{ title: 'Entregas' }}
    />
    <Stack.Screen
      name="EntregasDetalhes"
      component={EntregasDetalhesScreen}
      options={{ title: 'Detalhes da Entrega' }}
    />
    <Stack.Screen
      name="PreEntrega"
      component={PreEntregaScreen}
      options={{ title: 'Antes de Começar' }}
    />
    <Stack.Screen
      name="NavegacaoGPS"
      component={NavegacaoGPSScreen}
      options={{ title: 'Navegação GPS' }}
    />
    <Stack.Screen
      name="ProblemaEntrega"
      component={ProblemaEntregaScreen}
      options={{ title: 'Reportar Problema' }}
    />
  </Stack.Navigator>
);

// Stack de Escalas
const EscalasStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="EscalasList"
      component={EscalasScreen}
      options={{ title: 'Escalas' }}
    />
    <Stack.Screen
      name="EscalaDetalhes"
      component={EscalaDetalhesScreen}
      options={{ title: 'Detalhes da Escala' }}
    />
  </Stack.Navigator>
);

// Stack de Jornadas
const JornadasStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="JornadasList"
      component={JornadasScreen}
      options={{ title: 'Jornadas' }}
    />
    <Stack.Screen
      name="JornadaDetalhes"
      component={JornadaDetalhesScreen}
      options={{ title: 'Detalhes da Jornada' }}
    />
  </Stack.Navigator>
);

// Stack de Menu (Dashboard)
const MenuStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="MenuMain"
      component={DashboardScreen}
      options={{ title: 'Menu' }}
    />
  </Stack.Navigator>
);

// Stack de Perfil
const PerfilStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="PerfilMain"
      component={PerfilScreen}
      options={{ title: 'Perfil' }}
    />
    <Stack.Screen
      name="Configuracoes"
      component={ConfiguracoesScreen}
      options={{ title: 'Configurações' }}
    />
    <Stack.Screen
      name="Notificacoes"
      component={NotificacoesScreen}
      options={{ title: 'Notificações' }}
    />
    <Stack.Screen
      name="ExtratoGanhos"
      component={ExtratoGanhosScreen}
      options={{ title: 'Extrato de Ganhos' }}
    />
    <Stack.Screen
      name="HistoricoPagamentos"
      component={HistoricoPagamentosScreen}
      options={{ title: 'Histórico de Pagamentos' }}
    />
    <Stack.Screen
      name="Relatorios"
      component={RelatoriosScreen}
      options={{ title: 'Relatórios' }}
    />
    <Stack.Screen
      name="Seguranca"
      component={SegurancaScreen}
      options={{ title: 'Segurança' }}
    />
    <Stack.Screen
      name="ChatLoja"
      component={ChatLojScreen}
      options={{ title: 'Chat com Loja' }}
    />
    <Stack.Screen
      name="Avaliacoes"
      component={AvaliacoesScreen}
      options={{ title: 'Avaliações' }}
    />
    <Stack.Screen
      name="Feedback"
      component={FeedbackScreen}
      options={{ title: 'Feedback e Suporte' }}
    />
  </Stack.Navigator>
);

// Navegação principal por tabs (com Mapa como primeira tela, mas sem aparecer na bottom nav)
const AppNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F97316',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          paddingBottom: 8,
          paddingTop: 8,
          height: 80,
          borderTopWidth: 1,
          borderTopColor: '#EFF0F2',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 24,
          elevation: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
      }}
    >
      <Tab.Screen
        name="Mapa"
        component={MapaScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="map" size={size} color={color} />
          ),
          tabBarLabel: 'Mapa',
          tabBarButton: (props: BottomTabBarButtonProps) => {
            // Usar TouchableOpacity padrão mas ocultá-lo completamente
            // Isso garante que sempre retornamos um componente válido, nunca null
            // O React Navigation espera um componente que aceite as props padrão
            // Garantir que children nunca seja null
            const safeChildren = props.children || <View />;
            return (
              <TouchableOpacity
                {...props}
                style={[
                  props.style,
                  {
                    position: 'absolute',
                    width: 0,
                    height: 0,
                    opacity: 0,
                    overflow: 'hidden',
                    pointerEvents: 'none',
                  },
                ]}
                disabled={true}
                activeOpacity={1}
              >
                {safeChildren}
              </TouchableOpacity>
            );
          },
        }}
      />
      <Tab.Screen
        name="Entregas"
        component={EntregasStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="motorbike" size={size} color={color} />
          ),
          tabBarLabel: 'Entregas',
        }}
      />
      <Tab.Screen
        name="Escalas"
        component={EscalasStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="calendar-clock" size={size} color={color} />
          ),
          tabBarLabel: 'Escalas',
        }}
      />
      <Tab.Screen
        name="Menu"
        component={MenuStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="view-dashboard" size={size} color={color} />
          ),
          tabBarLabel: 'Menu',
        }}
      />
      <Tab.Screen
        name="Jornadas"
        component={JornadasStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="clock-time-four" size={size} color={color} />
          ),
          tabBarLabel: 'Jornadas',
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={PerfilStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="account" size={size} color={color} />
          ),
          tabBarLabel: 'Perfil',
        }}
      />
    </Tab.Navigator>
  );
};

export default AppNavigator;


/**
 * Tela de Notificações Centralizada
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { GradientCard } from '../../components';

interface Notificacao {
  id: string;
  tipo: 'entrega' | 'escala' | 'sistema' | 'mensagem';
  titulo: string;
  mensagem: string;
  data: string;
  lida: boolean;
  dados?: any;
}

const NotificacoesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { motoboy } = useAuthStore();
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filtro, setFiltro] = useState<'todas' | 'entrega' | 'escala' | 'sistema' | 'mensagem'>(
    'todas'
  );

  const loadNotificacoes = async () => {
    if (!motoboy?.id) return;

    try {
      // Buscar notificações do Supabase
      // Nota: Se não houver tabela de notificações, criar uma ou buscar de eventos relacionados
      const { data: notificacoesData, error } = await supabase
        .from('notificacoes')
        .select('*')
        .eq('motoboy_id', motoboy.id)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        // Se a tabela não existir, criar notificações baseadas em eventos reais
        console.warn('Tabela de notificações não encontrada, criando baseadas em eventos:', error);
        
        // Buscar eventos recentes que podem gerar notificações
        const { data: pedidosRecentes } = await supabase
          .from('pedidos')
          .select('id, status, data_hora_pedido')
          .eq('motoboy_id', motoboy.id)
          .in('status', ['pronto', 'preparando'])
          .order('data_hora_pedido', { ascending: false })
          .limit(5);

        const notificacoesBaseadasEmEventos: Notificacao[] = (pedidosRecentes || []).map((pedido) => ({
          id: `pedido-${pedido.id}`,
          tipo: 'entrega' as const,
          titulo: 'Nova Entrega Disponível',
          mensagem: `Pedido #${pedido.id} está pronto para retirada`,
          data: pedido.data_hora_pedido || new Date().toISOString(),
          lida: false,
          dados: { pedido_id: pedido.id },
        }));

        setNotificacoes(notificacoesBaseadasEmEventos);
        return;
      }

      const notificacoesFormatadas: Notificacao[] = (notificacoesData || []).map((notif: any) => ({
        id: notif.id,
        tipo: notif.tipo || 'sistema',
        titulo: notif.titulo || notif.title || 'Notificação',
        mensagem: notif.mensagem || notif.message || '',
        data: notif.created_at || notif.data,
        lida: notif.lida || false,
        dados: notif.dados || notif.data,
      }));

      setNotificacoes(notificacoesFormatadas);
    } catch (error: any) {
      console.error('Erro ao carregar notificações:', error);
      setNotificacoes([]);
    }
  };

  useEffect(() => {
    loadNotificacoes();
  }, [motoboy]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotificacoes();
    setRefreshing(false);
  };

  const marcarComoLida = async (id: string) => {
    setNotificacoes((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, lida: true } : notif))
    );
  };

  const marcarTodasComoLidas = () => {
    setNotificacoes((prev) => prev.map((notif) => ({ ...notif, lida: true })));
  };

  const getIcon = (tipo: string) => {
    switch (tipo) {
      case 'entrega':
        return 'package-variant';
      case 'escala':
        return 'calendar-clock';
      case 'sistema':
        return 'information';
      case 'mensagem':
        return 'message-text';
      default:
        return 'bell';
    }
  };

  const getIconColor = (tipo: string) => {
    switch (tipo) {
      case 'entrega':
        return '#3B82F6';
      case 'escala':
        return '#F97316';
      case 'sistema':
        return '#6B7280';
      case 'mensagem':
        return '#10B981';
      default:
        return '#9CA3AF';
    }
  };

  const formatarData = (data: string) => {
    const date = new Date(data);
    const agora = new Date();
    const diff = agora.getTime() - date.getTime();
    const minutos = Math.floor(diff / 60000);
    const horas = Math.floor(minutos / 60);
    const dias = Math.floor(horas / 24);

    if (minutos < 1) return 'Agora';
    if (minutos < 60) return `${minutos} min atrás`;
    if (horas < 24) return `${horas}h atrás`;
    if (dias < 7) return `${dias} dias atrás`;
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  const notificacoesFiltradas = notificacoes.filter(
    (notif) => filtro === 'todas' || notif.tipo === filtro
  );

  const renderItem = ({ item }: { item: Notificacao }) => (
    <TouchableOpacity
      style={[styles.notificacaoCard, !item.lida && styles.notificacaoNaoLida]}
      onPress={() => {
        marcarComoLida(item.id);
        // Navegar para tela relacionada baseada no tipo
        if (item.tipo === 'entrega') {
          navigation.navigate('Entregas' as never);
        } else if (item.tipo === 'escala') {
          navigation.navigate('Escalas' as never);
        }
      }}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${getIconColor(item.tipo)}15` }]}>
        <Icon name={getIcon(item.tipo)} size={24} color={getIconColor(item.tipo)} />
      </View>
      <View style={styles.notificacaoContent}>
        <View style={styles.notificacaoHeader}>
          <Text style={styles.notificacaoTitulo}>{item.titulo}</Text>
          {!item.lida && <View style={styles.pontoNaoLida} />}
        </View>
        <Text style={styles.notificacaoMensagem} numberOfLines={2}>
          {item.mensagem}
        </Text>
        <Text style={styles.notificacaoData}>{formatarData(item.data)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notificações</Text>
        {notificacoes.some((n) => !n.lida) && (
          <TouchableOpacity onPress={marcarTodasComoLidas} style={styles.marcarTodasButton}>
            <Text style={styles.marcarTodasText}>Marcar todas como lidas</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filtros */}
      <View style={styles.filtrosContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtros}>
          {[
            { key: 'todas', label: 'Todas', icon: 'bell' },
            { key: 'entrega', label: 'Entregas', icon: 'package-variant' },
            { key: 'escala', label: 'Escalas', icon: 'calendar-clock' },
            { key: 'sistema', label: 'Sistema', icon: 'information' },
            { key: 'mensagem', label: 'Mensagens', icon: 'message-text' },
          ].map((filtroItem) => (
            <TouchableOpacity
              key={filtroItem.key}
              style={[
                styles.filtroButton,
                filtro === filtroItem.key && styles.filtroButtonActive,
              ]}
              onPress={() => setFiltro(filtroItem.key as any)}
            >
              <Icon
                name={filtroItem.icon}
                size={16}
                color={filtro === filtroItem.key ? '#FFFFFF' : '#6B7280'}
              />
              <Text
                style={[
                  styles.filtroText,
                  filtro === filtroItem.key && styles.filtroTextActive,
                ]}
              >
                {filtroItem.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={notificacoesFiltradas}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="bell-off" size={64} color="#9CA3AF" />
            <Text style={styles.emptyText}>Nenhuma notificação encontrada</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  marcarTodasButton: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  marcarTodasText: {
    fontSize: 14,
    color: '#F97316',
    fontWeight: '600',
  },
  filtrosContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filtros: {
    paddingHorizontal: 20,
  },
  filtroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
    gap: 6,
  },
  filtroButtonActive: {
    backgroundColor: '#F97316',
  },
  filtroText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  filtroTextActive: {
    color: '#FFFFFF',
  },
  list: {
    padding: 20,
  },
  notificacaoCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  notificacaoNaoLida: {
    borderColor: '#F97316',
    borderWidth: 2,
    backgroundColor: '#FFF7ED',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notificacaoContent: {
    flex: 1,
  },
  notificacaoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificacaoTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  pontoNaoLida: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F97316',
    marginLeft: 8,
  },
  notificacaoMensagem: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
    lineHeight: 20,
  },
  notificacaoData: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 16,
  },
});

export default NotificacoesScreen;


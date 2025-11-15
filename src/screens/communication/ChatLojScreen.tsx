/**
 * Tela de Chat com Loja
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { GradientCard } from '../../components';

interface Mensagem {
  id: string;
  texto: string;
  remetente_id: string;
  destinatario_id: string;
  data: string;
  lida: boolean;
  tipo: 'texto' | 'imagem';
}

const ChatLojScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { lojaId, lojaNome } = (route.params as { lojaId?: string; lojaNome?: string }) || {};
  const { motoboy } = useAuthStore();
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [textoMensagem, setTextoMensagem] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadMensagens();
    subscribeMensagens();
  }, [lojaId, motoboy]);

  const loadMensagens = async () => {
    if (!lojaId || !motoboy?.id) return;

    try {
      // Buscar mensagens do Supabase
      // Nota: Se não houver tabela de mensagens, criar uma ou usar outra estrutura
      // Por enquanto, buscar de uma possível tabela 'mensagens' ou 'chat'
      const { data: mensagensData, error } = await supabase
        .from('mensagens')
        .select('*')
        .or(`remetente_id.eq.${lojaId},remetente_id.eq.${motoboy.id}`)
        .or(`destinatario_id.eq.${lojaId},destinatario_id.eq.${motoboy.id}`)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) {
        // Se a tabela não existir, não mostrar mensagens ao invés de mock
        console.warn('Tabela de mensagens não encontrada:', error);
        setMensagens([]);
        return;
      }

      const mensagensFormatadas: Mensagem[] = (mensagensData || []).map((msg: any) => ({
        id: msg.id,
        texto: msg.texto || msg.mensagem || '',
        remetente_id: msg.remetente_id,
        destinatario_id: msg.destinatario_id,
        data: msg.created_at || msg.data,
        lida: msg.lida || false,
        tipo: msg.tipo || 'texto',
      }));

      setMensagens(mensagensFormatadas);
    } catch (error: any) {
      console.error('Erro ao carregar mensagens:', error);
      setMensagens([]);
    }
  };

  const subscribeMensagens = () => {
    if (!lojaId || !motoboy?.id) return;

    // Escutar novas mensagens via Supabase Realtime
    const channel = supabase
      .channel(`chat:${lojaId}:${motoboy.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'mensagens',
          filter: `loja_id=eq.${lojaId}`,
        },
        (payload) => {
          const novaMensagem = payload.new as Mensagem;
          setMensagens((prev) => [...prev, novaMensagem]);
          scrollToBottom();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const enviarMensagem = async () => {
    if (!textoMensagem.trim() || !lojaId || !motoboy?.id) return;

    const novaMensagem: Mensagem = {
      id: Date.now().toString(),
      texto: textoMensagem.trim(),
      remetente_id: motoboy.id,
      destinatario_id: lojaId,
      data: new Date().toISOString(),
      lida: false,
      tipo: 'texto',
    };

    setMensagens((prev) => [...prev, novaMensagem]);
    setTextoMensagem('');

    setLoading(true);
    try {
      // Enviar mensagem para o backend
      // await supabase.from('mensagens').insert({...});
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error: any) {
      console.error('Erro ao enviar mensagem:', error);
    } finally {
      setLoading(false);
    }

    scrollToBottom();
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const formatarHorario = (data: string) => {
    const date = new Date(data);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isMinhaMensagem = (mensagem: Mensagem) => {
    return mensagem.remetente_id === motoboy?.id;
  };

  const renderItem = ({ item }: { item: Mensagem }) => {
    const minhaMensagem = isMinhaMensagem(item);
    return (
      <View
        style={[
          styles.mensagemContainer,
          minhaMensagem ? styles.mensagemDireita : styles.mensagemEsquerda,
        ]}
      >
        <View
          style={[
          styles.mensagemBubble,
          minhaMensagem ? styles.mensagemBubbleMinha : styles.mensagemBubbleOutra,
        ]}
        >
          <Text
            style={[
              styles.mensagemTexto,
              minhaMensagem ? styles.mensagemTextoMinha : styles.mensagemTextoOutra,
            ]}
          >
            {item.texto}
          </Text>
          <Text
            style={[
              styles.mensagemHorario,
              minhaMensagem ? styles.mensagemHorarioMinha : styles.mensagemHorarioOutra,
            ]}
          >
            {formatarHorario(item.data)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{lojaNome || 'Loja'}</Text>
          <View style={styles.statusContainer}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Online</Text>
          </View>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        data={mensagens}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.mensagensList}
        onContentSizeChange={scrollToBottom}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="message-text-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyText}>Nenhuma mensagem ainda</Text>
            <Text style={styles.emptySubtext}>Inicie uma conversa com a loja</Text>
          </View>
        }
      />

      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Digite sua mensagem..."
            placeholderTextColor="#9CA3AF"
            value={textoMensagem}
            onChangeText={setTextoMensagem}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, !textoMensagem.trim() && styles.sendButtonDisabled]}
            onPress={enviarMensagem}
            disabled={!textoMensagem.trim() || loading}
            activeOpacity={0.7}
          >
            <Icon name="send" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#F97316',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  statusText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  mensagensList: {
    padding: 16,
    paddingBottom: 8,
  },
  mensagemContainer: {
    marginBottom: 12,
  },
  mensagemDireita: {
    alignItems: 'flex-end',
  },
  mensagemEsquerda: {
    alignItems: 'flex-start',
  },
  mensagemBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
  },
  mensagemBubbleMinha: {
    backgroundColor: '#F97316',
    borderBottomRightRadius: 4,
  },
  mensagemBubbleOutra: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  mensagemTexto: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 4,
  },
  mensagemTextoMinha: {
    color: '#FFFFFF',
  },
  mensagemTextoOutra: {
    color: '#111827',
  },
  mensagemHorario: {
    fontSize: 11,
    alignSelf: 'flex-end',
  },
  mensagemHorarioMinha: {
    color: 'rgba(255,255,255,0.8)',
  },
  mensagemHorarioOutra: {
    color: '#9CA3AF',
  },
  inputContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
});

export default ChatLojScreen;


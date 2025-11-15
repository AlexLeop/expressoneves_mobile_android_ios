/**
 * Modal para Iniciar Jornada
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import GradientCard from './GradientCard';

interface IniciarJornadaModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface Loja {
  id: string;
  nome: string;
}

const IniciarJornadaModal: React.FC<IniciarJornadaModalProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const { motoboy } = useAuthStore();
  const [lojas, setLojas] = useState<Loja[]>([]);
  const [lojaSelecionada, setLojaSelecionada] = useState<string>('');
  const [observacoes, setObservacoes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadLojas();
    }
  }, [visible]);

  const loadLojas = async () => {
    try {
      const { data, error } = await supabase
        .from('lojas')
        .select('id, nome')
        .eq('empresa_id', motoboy?.empresa_id)
        .order('nome');

      if (error) throw error;
      setLojas(data || []);
    } catch (error: any) {
      console.error('Erro ao carregar lojas:', error);
      Alert.alert('Erro', 'Não foi possível carregar as lojas');
    }
  };

  const handleIniciar = async () => {
    if (!lojaSelecionada) {
      Alert.alert('Erro', 'Por favor, selecione uma loja');
      return;
    }

    if (!motoboy?.id) {
      Alert.alert('Erro', 'Motoboy não encontrado');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('jornadas')
        .insert({
          motoboy_id: motoboy.id,
          loja_id: lojaSelecionada,
          data: new Date().toISOString().split('T')[0],
          hora_inicio: new Date().toISOString(),
          status: 'ativa',
          observacoes: observacoes.trim() || null,
        })
        .select()
        .single();

      if (error) throw error;

      Alert.alert('Sucesso', 'Jornada iniciada com sucesso!', [
        {
          text: 'OK',
          onPress: () => {
            onClose();
            if (onSuccess) onSuccess();
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Não foi possível iniciar a jornada');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Iniciar Jornada</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            <GradientCard
              colors={['#FFFFFF', '#F9FAFB']}
              borderRadius={20}
              intensity="medium"
              style={styles.card}
            >
              <Text style={styles.cardTitle}>Selecione a Loja</Text>
              <View style={styles.lojasList}>
                {lojas.map((loja) => (
                  <TouchableOpacity
                    key={loja.id}
                    style={[
                      styles.lojaButton,
                      lojaSelecionada === loja.id && styles.lojaButtonActive,
                    ]}
                    onPress={() => setLojaSelecionada(loja.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.lojaInfo}>
                      <Icon
                        name="store"
                        size={20}
                        color={lojaSelecionada === loja.id ? '#F97316' : '#6B7280'}
                      />
                      <Text
                        style={[
                          styles.lojaNome,
                          lojaSelecionada === loja.id && styles.lojaNomeActive,
                        ]}
                      >
                        {loja.nome}
                      </Text>
                    </View>
                    {lojaSelecionada === loja.id && (
                      <Icon name="check-circle" size={24} color="#F97316" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </GradientCard>

            <GradientCard
              colors={['#FFFFFF', '#F9FAFB']}
              borderRadius={20}
              intensity="medium"
              style={styles.card}
            >
              <Text style={styles.cardTitle}>Observações (Opcional)</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Adicione observações sobre esta jornada..."
                placeholderTextColor="#9CA3AF"
                value={observacoes}
                onChangeText={setObservacoes}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={500}
              />
            </GradientCard>

            <View style={styles.infoBox}>
              <Icon name="information" size={20} color="#3B82F6" />
              <Text style={styles.infoText}>
                A jornada será iniciada agora e você poderá finalizá-la a qualquer momento.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.cancelButton, { marginRight: 12 }]}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
              onPress={handleIniciar}
              disabled={loading || !lojaSelecionada}
              activeOpacity={0.8}
            >
              <Icon name="play-circle" size={20} color="#FFFFFF" />
              <Text style={styles.confirmButtonText}>
                {loading ? 'Iniciando...' : 'Iniciar Jornada'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#F9FAFB',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  closeButton: {
    padding: 8,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    marginBottom: 16,
    padding: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  lojasList: {
    gap: 12,
  },
  lojaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  lojaButtonActive: {
    borderColor: '#F97316',
    backgroundColor: '#FFF7ED',
  },
  lojaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  lojaNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  lojaNomeActive: {
    color: '#F97316',
  },
  textArea: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    fontSize: 15,
    color: '#111827',
    minHeight: 100,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginTop: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#3B82F6',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    paddingTop: 0,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6B7280',
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#F97316',
    gap: 8,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
});

export default IniciarJornadaModal;


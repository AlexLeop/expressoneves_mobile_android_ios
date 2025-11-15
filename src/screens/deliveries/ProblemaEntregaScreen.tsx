/**
 * Tela de Problemas na Entrega
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { Pedido } from '../../types';
import { GradientCard } from '../../components';
import { formatNumeroPedido } from '../../utils/pedidoUtils';

const ProblemaEntregaScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { pedido } = (route.params as { pedido: Pedido }) || {};
  const { motoboy } = useAuthStore();

  const [categoria, setCategoria] = useState<string>('');
  const [descricao, setDescricao] = useState('');
  const [foto, setFoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const categorias = [
    { id: 'cliente_nao_encontrado', label: 'Cliente não encontrado', icon: 'account-off' },
    { id: 'endereco_incorreto', label: 'Endereço incorreto', icon: 'map-marker-off' },
    { id: 'cliente_recusou', label: 'Cliente recusou o pedido', icon: 'close-circle' },
    { id: 'problema_pagamento', label: 'Problema com pagamento', icon: 'cash-off' },
    { id: 'pedido_danificado', label: 'Pedido danificado', icon: 'package-variant-closed' },
    { id: 'outro', label: 'Outro problema', icon: 'alert-circle' },
  ];

  const selecionarFoto = () => {
    // Implementação básica: permite escolher entre câmera e galeria
    // Para implementação completa, instale: npm install react-native-image-picker
    Alert.alert(
      'Selecionar Foto',
      'Escolha uma opção',
      [
        {
          text: 'Câmera',
          onPress: tirarFoto,
        },
        {
          text: 'Galeria',
          onPress: () => {
            // Por enquanto, simular seleção de foto
            // Em produção, use react-native-image-picker:
            // import { launchImageLibrary } from 'react-native-image-picker';
            // launchImageLibrary({ mediaType: 'photo' }, (response) => {
            //   if (response.assets && response.assets[0]) {
            //     setFoto(response.assets[0].uri || null);
            //   }
            // });
            Alert.alert(
              'Info',
              'Para usar a galeria, instale: npm install react-native-image-picker'
            );
          },
        },
        { text: 'Cancelar', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const tirarFoto = () => {
    // Implementação básica: permite tirar foto
    // Para implementação completa, instale: npm install react-native-image-picker
    // import { launchCamera } from 'react-native-image-picker';
    // launchCamera({ mediaType: 'photo' }, (response) => {
    //   if (response.assets && response.assets[0]) {
    //     setFoto(response.assets[0].uri || null);
    //   }
    // });
    Alert.alert(
      'Info',
      'Para usar a câmera, instale: npm install react-native-image-picker\n\n' +
      'Após instalar, adicione as permissões no AndroidManifest.xml:\n' +
      '<uses-permission android:name="android.permission.CAMERA" />\n' +
      '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />'
    );
  };

  const handleEnviar = async () => {
    if (!categoria) {
      Alert.alert('Erro', 'Por favor, selecione uma categoria de problema');
      return;
    }

    if (!descricao.trim()) {
      Alert.alert('Erro', 'Por favor, descreva o problema');
      return;
    }

    setLoading(true);
    try {
      // Aqui você implementaria o envio do relato para o backend
      // Por enquanto, vamos apenas simular
      await new Promise((resolve) => setTimeout(resolve, 1000));

      Alert.alert(
        'Sucesso',
        'Problema reportado com sucesso! A loja será notificada.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Não foi possível enviar o relato');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelarEntrega = () => {
    Alert.alert(
      'Cancelar Entrega',
      'Tem certeza que deseja cancelar esta entrega? Esta ação requer autorização.',
      [
        { text: 'Voltar', style: 'cancel' },
        {
          text: 'Cancelar Entrega',
          style: 'destructive',
          onPress: async () => {
            // Implementar cancelamento
            Alert.alert('Atenção', 'O cancelamento foi solicitado e será analisado pela loja.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reportar Problema</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <Text style={styles.cardTitle} numberOfLines={1}>
            {pedido ? formatNumeroPedido(pedido) : 'Pedido N/A'}
          </Text>
          <Text style={styles.cardSubtitle}>
            {typeof pedido?.cliente?.endereco === 'string'
              ? pedido.cliente.endereco
              : pedido?.cliente?.endereco?.logradouro || 'Endereço não informado'}
          </Text>
        </GradientCard>

        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <Text style={styles.sectionTitle}>Categoria do Problema</Text>
          <View style={styles.categoriasGrid}>
            {categorias.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoriaButton,
                  categoria === cat.id && styles.categoriaButtonActive,
                ]}
                onPress={() => setCategoria(cat.id)}
                activeOpacity={0.7}
              >
                <Icon
                  name={cat.icon}
                  size={24}
                  color={categoria === cat.id ? '#FFFFFF' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.categoriaLabel,
                    categoria === cat.id && styles.categoriaLabelActive,
                  ]}
                >
                  {cat.label}
                </Text>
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
          <Text style={styles.sectionTitle}>Descrição do Problema *</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Descreva o problema em detalhes..."
            placeholderTextColor="#9CA3AF"
            value={descricao}
            onChangeText={setDescricao}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
        </GradientCard>

        <GradientCard
          colors={['#FFFFFF', '#F9FAFB']}
          borderRadius={20}
          intensity="medium"
          style={styles.card}
        >
          <Text style={styles.sectionTitle}>Foto do Problema (Opcional)</Text>
          {foto ? (
            <View style={styles.fotoContainer}>
              <Image source={{ uri: foto }} style={styles.foto} />
              <TouchableOpacity
                style={styles.removerFotoButton}
                onPress={() => setFoto(null)}
              >
                <Icon name="close-circle" size={24} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.fotoButtons}>
              <TouchableOpacity style={styles.fotoButton} onPress={tirarFoto}>
                <Icon name="camera" size={24} color="#F97316" />
                <Text style={styles.fotoButtonText}>Tirar Foto</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.fotoButton} onPress={selecionarFoto}>
                <Icon name="image" size={24} color="#F97316" />
                <Text style={styles.fotoButtonText}>Escolher da Galeria</Text>
              </TouchableOpacity>
            </View>
          )}
        </GradientCard>

        <TouchableOpacity
          style={[styles.enviarButton, loading && styles.enviarButtonDisabled]}
          onPress={handleEnviar}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Icon name="send" size={20} color="#FFFFFF" />
          <Text style={styles.enviarButtonText}>
            {loading ? 'Enviando...' : 'Enviar Relato'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelarButton}
          onPress={handleCancelarEntrega}
          activeOpacity={0.8}
        >
          <Icon name="close-circle" size={20} color="#EF4444" />
          <Text style={styles.cancelarButtonText}>Cancelar Entrega</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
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
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    marginBottom: 16,
    padding: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  categoriasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoriaButton: {
    width: '48%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    gap: 8,
  },
  categoriaButtonActive: {
    borderColor: '#F97316',
    backgroundColor: '#F97316',
  },
  categoriaLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    textAlign: 'center',
  },
  categoriaLabelActive: {
    color: '#FFFFFF',
  },
  textArea: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    fontSize: 15,
    color: '#111827',
    minHeight: 120,
  },
  fotoButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  fotoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F97316',
    backgroundColor: '#FFF7ED',
    gap: 8,
  },
  fotoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F97316',
  },
  fotoContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
  },
  foto: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  removerFotoButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 4,
  },
  enviarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    marginTop: 8,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  enviarButtonDisabled: {
    opacity: 0.6,
  },
  enviarButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  cancelarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#EF4444',
    gap: 8,
    marginTop: 12,
  },
  cancelarButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#EF4444',
  },
});

export default ProblemaEntregaScreen;


/**
 * Componente principal do aplicativo
 * VERSÃO SIMPLIFICADA PARA RESOLVER CRASH
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';

const App: React.FC = () => {
  // SEMPRE retornar uma View válida - NUNCA null ou undefined
  // Esta é a versão mais simples possível para garantir que funciona
  return (
    <View style={styles.container}>
      <View style={styles.content} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
  },
});

export default App;

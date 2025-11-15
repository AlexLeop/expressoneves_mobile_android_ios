# Expresso Neves Motoboy - Mobile App

Aplicativo mobile para motoboys desenvolvido em React Native.

## Versões e Configurações

### Versões Principais
- **React Native**: 0.82.1
- **React**: 19.1.1+ (instalado: 19.2.0, requerido pelo RN 0.82.1)
- **Node.js**: 22.17.1 (requerido: >= 20.19.4)
- **npm**: 11.6.2
- **Android Gradle Plugin**: 8.7.3 (atualizado de 8.1.4)
- **Gradle**: 8.10.2 (atualizado de 8.4)
- **Kotlin**: 2.0.21
- **NDK**: 26.1.10909125
- **JDK**: 17.0.17 (Eclipse Adoptium)
- **compileSdkVersion**: 35 (atualizado de 34)
- **targetSdkVersion**: 35 (atualizado de 34)
- **minSdkVersion**: 24
- **buildToolsVersion**: 35.0.0 (atualizado de 34.0.0)
- **Hermes**: Habilitado
- **New Architecture**: **HABILITADA** (`newArchEnabled=true`) - **OBRIGATÓRIA no React Native 0.82.1**
- **Feature Flags**: Habilitadas (`react.featureflags.enabled=true`) - Requeridas com Nova Arquitetura

### Correções Aplicadas (Última Atualização: 2025-11-12)

#### 1. Atualização do Android Gradle Plugin e Gradle
**Problema:**
- Versões antigas do AGP (8.1.4) e Gradle (8.4) não totalmente compatíveis com Android Studio 2025

**Solução Implementada:**
- Atualizado Android Gradle Plugin de 8.1.4 para 8.7.3
- Atualizado Gradle de 8.4 para 8.10.2
- Atualizado compileSdkVersion e targetSdkVersion de 34 para 35 (Android 15)
- Atualizado buildToolsVersion de 34.0.0 para 35.0.0

**Arquivos Modificados:**
- `android/build.gradle`
- `android/gradle/wrapper/gradle-wrapper.properties`

#### 2. Configurações de Compilação Java/Kotlin
**Problema:**
- Falta de configuração explícita de versões Java/Kotlin

**Solução Implementada:**
- Adicionado `compileOptions` com Java 17
- Adicionado `kotlinOptions` com JVM target 17
- Adicionado `buildFeatures.buildConfig = true` no build.gradle do app

**Arquivos Modificados:**
- `android/app/build.gradle`

#### 3. Otimizações do Gradle
**Problema:**
- Configurações de performance do Gradle não otimizadas

**Solução Implementada:**
- Aumentado memória JVM de 2048m para 4096m
- Habilitado cache do Gradle (`org.gradle.caching=true`)
- Habilitado build paralelo (`org.gradle.parallel=true`)
- Habilitado configure on demand (`org.gradle.configureondemand=true`)
- Removida propriedade deprecated `android.defaults.buildfeatures.buildconfig`

**Arquivos Modificados:**
- `android/gradle.properties`
- `android/app/build.gradle`

#### 4. Compatibilidade React 19
**Status:**
- React 19.1.1+ é requerido pelo React Native 0.82.1
- Versão instalada: 19.2.0 (compatível)
- Algumas dependências (como @sentry/react) ainda mostram warnings de compatibilidade, mas não afetam o build

#### 5. Warnings do CMake
**Status:**
- Warnings sobre SDK XML versions são informativos e não afetam o build
- Relacionados à diferença entre versões do Android Studio e command-line tools
- Não requerem ação imediata

## Como Executar

### Pré-requisitos
- Node.js >= 20.19.4 (testado com 22.17.1)
- Android Studio 2025 (testado com AI-252.25557.131.2521.14344949)
- JDK 17+ (testado com 17.0.17 - Eclipse Adoptium)
- Android SDK (API 35 recomendado, mínimo API 33)
- Emulador Android ou dispositivo físico (API 33+)

### Instalação
```bash
npm install
```

### Executar no Android
```bash
# Iniciar Metro Bundler
npm start

# Em outro terminal, executar o app
npm run android
```

### Build de Release
```bash
npm run build:android:release
```

## Estrutura do Projeto

```
mobile-app/
├── android/              # Código nativo Android
│   ├── app/
│   │   └── src/main/java/com/expressonevesmotoboy/
│   │       ├── MainActivity.java
│   │       ├── MainApplication.java
│   │       └── SoLoaderHelper.kt      # Helper Kotlin para SoLoader
│   └── build.gradle
├── patches/             # Patches do patch-package
│   └── react-native+0.82.1.patch
├── src/                 # Código React Native
└── package.json
```

## Troubleshooting

### App fecha instantaneamente
1. Verifique se o Metro Bundler está rodando
2. Limpe o cache: `cd android && gradlew.bat clean && cd ..`
3. Reinstale o app: `adb uninstall com.expressonevesmotoboy && npm run android`

### Erro de biblioteca nativa
- Certifique-se de que o patch foi aplicado: `npx patch-package`
- Verifique se `SoLoaderHelper.kt` está sendo compilado corretamente

### Problemas com Metro
- Limpe o cache: `npm start -- --reset-cache`
- Verifique se a porta 8081 está livre

## Referências

- [React Native 0.82.1 Documentation](https://reactnative.dev/docs/getting-started)
- [Issue #50144 - libreact_featureflagsjni.so not found](https://github.com/facebook/react-native/issues/50144)
- [Issue #52634 - libreact_featureflagsjni.so not found with newArchEnabled=false](https://github.com/facebook/react-native/issues/52634)

## Notas Importantes

- **IMPORTANTE**: No React Native 0.82.1, a Nova Arquitetura é **OBRIGATÓRIA** e não pode ser desabilitada
- Se você tentar desabilitar (`newArchEnabled=false`), o app irá crashar com `ReactInstanceManager.createReactContext is unsupported`
- Todas as bibliotecas devem ser compatíveis com a Nova Arquitetura

## Status do Projeto

✅ **Build Android**: Funcionando corretamente
✅ **Compatibilidade de Versões**: Todas as versões alinhadas e compatíveis
✅ **Gradle/AGP**: Atualizados para versões mais recentes (8.10.2 / 8.7.3)
✅ **SDK Android**: Atualizado para API 35 (Android 15)
✅ **Configurações**: Otimizadas para performance e compatibilidade

### Última Verificação de Build
- **Data**: 2025-11-12
- **Status**: BUILD SUCCESSFUL
- **Tempo de Build**: ~9 segundos (com cache)
- **Erros**: 0
- **Warnings Críticos**: 0

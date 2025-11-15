# Como Criar as Pastas Android e iOS do Zero

Este guia explica como criar as pastas `android/` e `ios/` do zero, mantendo **todas as funcionalidades, UX/UI e regras de negócio** já implementadas no projeto.

## 🎯 Objetivo

Criar as pastas nativas do zero com todas as configurações necessárias para:
- ✅ GPS e Geolocalização em tempo real
- ✅ Google Maps
- ✅ Notificações
- ✅ Câmera e Galeria (image picker)
- ✅ Todas as dependências nativas já utilizadas
- ✅ Permissões necessárias configuradas
- ✅ Nome do app e package name corretos

## 🚀 Comando Rápido

### Windows (PowerShell)
```powershell
npm run criar:nativos
```

Ou diretamente:
```powershell
.\scripts\criar-nativos-completo.ps1
```

### Linux/macOS
```bash
chmod +x scripts/criar-nativos-completo.sh
./scripts/criar-nativos-completo.sh
```

## 📋 O que o Script Faz

### 1. Verificação de Ambiente
- Verifica se React Native CLI está instalado
- Verifica se já existem pastas `android/` ou `ios/`
- Solicita confirmação antes de remover pastas existentes

### 2. Criação da Estrutura Base
- Cria um projeto React Native temporário (versão 0.82.1)
- Copia a estrutura nativa limpa para o projeto atual
- Remove o projeto temporário

### 3. Configuração Android

#### Package Name e Namespace
- Package name: `com.expressonevesmotoboy`
- Namespace: `com.expressonevesmotoboy`
- Nome do app: `Expresso Neves - Motoboy`

#### Permissões Configuradas
- ✅ `INTERNET` - Para requisições HTTP
- ✅ `ACCESS_NETWORK_STATE` - Verificar conectividade
- ✅ `ACCESS_FINE_LOCATION` - GPS preciso
- ✅ `ACCESS_COARSE_LOCATION` - Localização aproximada
- ✅ `ACCESS_BACKGROUND_LOCATION` - Localização em segundo plano
- ✅ `FOREGROUND_SERVICE` - Serviço em primeiro plano
- ✅ `FOREGROUND_SERVICE_LOCATION` - Serviço de localização
- ✅ `CAMERA` - Tirar fotos
- ✅ `READ_EXTERNAL_STORAGE` - Ler arquivos (Android < 13)
- ✅ `WRITE_EXTERNAL_STORAGE` - Escrever arquivos (Android < 10)
- ✅ `READ_MEDIA_IMAGES` - Ler imagens (Android 13+)
- ✅ `POST_NOTIFICATIONS` - Notificações (Android 13+)
- ✅ `VIBRATE` - Vibração

#### Dependências Configuradas
- ✅ MultiDex habilitado
- ✅ Google Maps (play-services-maps)
- ✅ Google Location Services (play-services-location)
- ✅ Todas as dependências React Native serão linkadas automaticamente

#### Arquivos Criados/Configurados
- ✅ `AndroidManifest.xml` - Com todas as permissões
- ✅ `MainApplication.java` - Classe principal
- ✅ `MainActivity.java` - Activity principal
- ✅ `strings.xml` - Nome do app
- ✅ `build.gradle` - Configurações de build

### 4. Configuração iOS

#### Bundle Identifier
- Bundle ID: `com.expressonevesmotoboy`
- Nome do app: `Expresso Neves - Motoboy`

#### Permissões Documentadas
Criado arquivo `ios/Info.plist.reference` com todas as permissões necessárias:
- ✅ `NSLocationWhenInUseUsageDescription`
- ✅ `NSLocationAlwaysAndWhenInUseUsageDescription`
- ✅ `NSLocationAlwaysUsageDescription`
- ✅ `NSCameraUsageDescription`
- ✅ `NSPhotoLibraryUsageDescription`
- ✅ `UIBackgroundModes` (location, remote-notification)

#### Podfile
- ✅ Configurado com `use_frameworks!`
- ✅ Pronto para instalação de pods

### 5. Instalação de Dependências
- ✅ Instala todas as dependências npm
- ✅ Instala pods iOS (se macOS)

### 6. Arquivos de Referência Criados
- ✅ `.env.example` - Template de variáveis de ambiente
- ✅ `CONFIGURACAO_NATIVOS.md` - Documentação completa
- ✅ `ios/Info.plist.reference` - Referência de permissões iOS

## 📝 Próximos Passos Após Executar o Script

### 1. Configurar Google Maps API Key

**Android:**
Edite `android/app/src/main/AndroidManifest.xml` e substitua:
```xml
<meta-data
    android:name="com.google.android.geo.API_KEY"
    android:value="YOUR_GOOGLE_MAPS_API_KEY_HERE" />
```
Pela sua chave real do Google Maps.

**iOS:**
Edite `ios/ExpressoNevesMotoboy/AppDelegate.m` e adicione:
```objc
#import <GoogleMaps/GoogleMaps.h>

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  [GMSServices provideAPIKey:@"YOUR_GOOGLE_MAPS_API_KEY_HERE"];
  // ... resto do código
}
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:
```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua_chave_anon_aqui
GOOGLE_MAPS_API_KEY=sua_chave_google_maps_aqui
```

### 3. Configurar Permissões iOS

Edite `ios/ExpressoNevesMotoboy/Info.plist` e adicione as permissões listadas em `ios/Info.plist.reference`.

Você pode fazer isso via Xcode ou manualmente editando o arquivo XML.

### 4. Testar o Build

```bash
# Android
npm run android

# iOS (macOS apenas)
npm run ios
```

## ✅ Funcionalidades Preservadas

Todas as funcionalidades já implementadas serão preservadas porque:

1. **Código JavaScript/TypeScript**: Todo o código em `src/` permanece intacto
2. **Dependências**: Todas as dependências do `package.json` são instaladas
3. **Configurações**: `babel.config.js`, `metro.config.js`, `tsconfig.json` permanecem
4. **Entry Point**: `index.js` permanece configurado corretamente
5. **App Name**: O nome do componente React Native está correto (`ExpressoNevesMotoboy`)

## 🔧 Dependências Nativas Configuradas

As seguintes dependências nativas serão configuradas automaticamente:

- ✅ `react-native-maps` - Google Maps
- ✅ `@react-native-community/geolocation` - GPS
- ✅ `react-native-image-picker` - Câmera/Galeria
- ✅ `react-native-vector-icons` - Ícones
- ✅ `react-native-gesture-handler` - Gestos
- ✅ `react-native-reanimated` - Animações
- ✅ `react-native-safe-area-context` - Safe Area
- ✅ `react-native-screens` - Screens
- ✅ `react-native-config` - Variáveis de ambiente
- ✅ `@react-native-async-storage/async-storage` - Armazenamento local

## ⚠️ Importante

1. **Google Maps API Key**: É **obrigatório** configurar a chave do Google Maps para que os mapas funcionem
2. **Permissões iOS**: Devem ser adicionadas manualmente no `Info.plist` (o script cria apenas a referência)
3. **Variáveis de Ambiente**: Configure o arquivo `.env` antes de executar o app
4. **Primeira Execução**: Pode levar alguns minutos na primeira vez que executar o build

## 🐛 Troubleshooting

### Erro: "No connected devices"
- Inicie um emulador Android ou conecte um dispositivo físico
- Execute `adb devices` para verificar

### Erro: "Failed to create temp project"
- Verifique conexão com internet
- Verifique se Node.js está instalado corretamente
- Tente limpar cache: `npm cache clean --force`

### Build falha após criação
- Execute `npm install` novamente
- Para iOS: `cd ios && pod install`
- Limpe o projeto: `cd android && ./gradlew clean`

### Google Maps não funciona
- Verifique se a API Key está configurada corretamente
- Verifique se a API Key tem as permissões corretas no Google Cloud Console
- Verifique se a API "Maps SDK for Android" está habilitada

## 📚 Documentação Adicional

- Consulte `CONFIGURACAO_NATIVOS.md` para detalhes técnicos
- Consulte `ANALISE_ALINHAMENTO.md` para ver o alinhamento com a especificação
- Consulte a documentação do React Native: https://reactnative.dev/docs/getting-started

---

**Todas as funcionalidades, UX/UI e regras de negócio já implementadas serão preservadas!** 🎉


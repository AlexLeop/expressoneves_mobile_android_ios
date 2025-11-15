# ConfiguraÃ§Ã£o das Pastas Nativas

## âœ… ConfiguraÃ§Ãµes Aplicadas

### Android
- âœ… Package name: com.expressonevesmotoboy
- âœ… Nome do app: Expresso Neves - Motoboy
- âœ… PermissÃµes configuradas:
  - LocalizaÃ§Ã£o (GPS) - foreground e background
  - Internet
  - CÃ¢mera e Galeria
  - NotificaÃ§Ãµes
- âœ… Google Maps configurado (adicione sua API key no AndroidManifest.xml)
- âœ… MultiDex habilitado
- âœ… DependÃªncias nativas configuradas

### iOS
- âœ… Bundle identifier: com.expressonevesmotoboy
- âœ… PermissÃµes necessÃ¡rias documentadas em ios/Info.plist.reference
- âœ… Podfile configurado

## ðŸ“ PrÃ³ximos Passos

### 1. Configurar Google Maps API Key

**Android:**
Edite ndroid/app/src/main/AndroidManifest.xml e substitua:
`xml
<meta-data
    android:name="com.google.android.geo.API_KEY"
    android:value="YOUR_GOOGLE_MAPS_API_KEY_HERE" />
`

**iOS:**
Adicione no AppDelegate.m:
`objc
[GMSServices provideAPIKey:@"YOUR_GOOGLE_MAPS_API_KEY_HERE"];
`

### 2. Configurar VariÃ¡veis de Ambiente

Crie um arquivo .env na raiz do projeto com:
`
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua_chave_anon_aqui
GOOGLE_MAPS_API_KEY=sua_chave_google_maps_aqui
`

### 3. Configurar PermissÃµes iOS

Edite ios/ExpressoNevesMotoboy/Info.plist e adicione as permissÃµes listadas em ios/Info.plist.reference

### 4. Testar o Build

`ash
# Android
npm run android

# iOS (macOS apenas)
npm run ios
`

## ðŸ”§ DependÃªncias Nativas Configuradas

- react-native-maps (Google Maps)
- @react-native-community/geolocation
- react-native-image-picker
- react-native-vector-icons
- react-native-gesture-handler
- react-native-reanimated
- react-native-safe-area-context
- react-native-screens
- react-native-config
- @react-native-async-storage/async-storage

Todas as funcionalidades, UX/UI e regras de negÃ³cio jÃ¡ implementadas foram preservadas!

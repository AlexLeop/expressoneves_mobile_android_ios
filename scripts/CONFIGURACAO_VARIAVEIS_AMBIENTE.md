# Configuração de Variáveis de Ambiente no Android

## 📋 Configuração Aplicada

O aplicativo Android está configurado para usar variáveis de ambiente através do `react-native-config`.

### Arquivo .env

O arquivo `.env` deve estar localizado em `android/.env` com o seguinte formato:

```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua_chave_anon_aqui
GOOGLE_MAPS_API_KEY=sua_chave_google_maps_aqui
```

### Configurações Aplicadas

#### 1. build.gradle (android/app/build.gradle)

✅ Configurado `react-native-config` para ler o arquivo `.env` da pasta `android/`
✅ Habilitado `buildConfigField` para expor variáveis no código nativo
✅ Google Maps API Key configurado para usar variável de ambiente

#### 2. AndroidManifest.xml

✅ Google Maps API Key configurado para usar `${GOOGLE_MAPS_API_KEY}` do arquivo `.env`

### Como Funciona

1. **Durante o Build**: O Gradle lê o arquivo `android/.env` e cria variáveis no `BuildConfig`
2. **No AndroidManifest**: A variável `${GOOGLE_MAPS_API_KEY}` é substituída pelo valor do `.env`
3. **No JavaScript**: O `react-native-config` expõe as variáveis através de `Config.NOME_DA_VARIAVEL`

### Uso no Código JavaScript

```typescript
import Config from 'react-native-config';

// Acessar variáveis de ambiente
const supabaseUrl = Config.SUPABASE_URL;
const supabaseKey = Config.SUPABASE_ANON_KEY;
const googleMapsKey = Config.GOOGLE_MAPS_API_KEY;
```

### Uso no Código Nativo (Java/Kotlin)

```java
import com.expressonevesmotoboy.BuildConfig;

// Acessar variáveis de ambiente
String googleMapsKey = BuildConfig.GOOGLE_MAPS_API_KEY;
```

### Variáveis Disponíveis

As seguintes variáveis são carregadas do arquivo `.env`:

- `SUPABASE_URL` - URL do projeto Supabase
- `SUPABASE_ANON_KEY` - Chave anônima do Supabase
- `GOOGLE_MAPS_API_KEY` - Chave da API do Google Maps

### Arquivos de Ambiente por Build Type

Você pode criar arquivos específicos para cada tipo de build:

- `android/.env.development` - Para builds de desenvolvimento
- `android/.env.production` - Para builds de produção

Para usar, edite `android/app/build.gradle`:

```gradle
project.ext.envConfigFiles = [
    debug: ".env.development",
    release: ".env.production",
]
```

### ⚠️ Importante

1. **Nunca commite o arquivo `.env`** com credenciais reais no Git
2. Adicione `.env` ao `.gitignore`
3. Crie um arquivo `.env.example` com valores de exemplo
4. O arquivo `.env` deve estar na pasta `android/` (não na raiz do projeto)

### Troubleshooting

#### Variáveis não estão sendo carregadas

1. Verifique se o arquivo `.env` está em `android/.env`
2. Verifique se o formato está correto (sem espaços ao redor do `=`)
3. Limpe o projeto: `cd android && ./gradlew clean`
4. Rebuild: `npm run android`

#### Google Maps não funciona

1. Verifique se `GOOGLE_MAPS_API_KEY` está no `.env`
2. Verifique se a chave está correta no Google Cloud Console
3. Verifique se a API "Maps SDK for Android" está habilitada
4. Verifique os logs: `adb logcat | grep -i maps`

### Exemplo de .env

```env
# Supabase
SUPABASE_URL=https://abcdefghijklmnop.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.exemplo

# Google Maps
GOOGLE_MAPS_API_KEY=AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

**Todas as variáveis de ambiente estão configuradas e prontas para uso!** ✅


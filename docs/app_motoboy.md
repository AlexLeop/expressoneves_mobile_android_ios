# Especificação Completa do Aplicativo do Motoboy

## Visão Geral

O aplicativo do motoboy é uma aplicação móvel (iOS e Android) desenvolvida para que os motoboys possam gerenciar suas entregas, receber notificações de novos pedidos e escalas de serviço, atualizar status de entregas em tempo real, gerenciar jornadas de trabalho e sincronizar dados com o sistema web principal.

## Objetivos Principais

1. Permitir que motoboys recebam e gerenciem suas entregas diretamente pelo celular
2. Gerenciar escalas de serviço (vagas de trabalho por período)
3. Fornecer navegação GPS integrada para otimizar rotas
4. Facilitar a comunicação entre motoboy, loja e cliente
5. Coletar dados de geolocalização em tempo real
6. Simplificar o processo de confirmação e atualização de status de entregas
7. Gerenciar jornadas de trabalho e ganhos

---

## Arquitetura Técnica

### Stack Tecnológica Recomendada

- **Framework**: React Native ou Flutter (para desenvolvimento multiplataforma)
- **Backend**: Supabase (PostgreSQL + Realtime + Edge Functions + Storage)
- **Autenticação**: Supabase Auth com JWT
- **Mapas**: 
  - Google Maps SDK (recomendado para produção)
  - Mapbox (alternativa)
  - Leaflet/OpenStreetMap (gratuito, para desenvolvimento)
- **Navegação**: React Navigation (React Native) ou Navigator (Flutter)
- **Notificações Push**: 
  - Firebase Cloud Messaging (FCM) para Android
  - Apple Push Notification Service (APNs) para iOS
- **Geolocalização**: 
  - React Native Geolocation ou @react-native-community/geolocation
  - Permissões: `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`
- **Estado Global**: 
  - Redux Toolkit ou Zustand (React Native)
  - Provider/Bloc (Flutter)
- **Armazenamento Local**: 
  - AsyncStorage (React Native)
  - SharedPreferences (Flutter)
- **Requisições HTTP**: 
  - Axios ou Fetch API
  - Supabase Client SDK

### Configuração do Supabase

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://[SEU_PROJETO].supabase.co'
const supabaseAnonKey = '[SUA_ANON_KEY]'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false
  }
})
```

---

## Estrutura de Dados do Banco

### Tabela: `motoboys`

```typescript
interface Motoboy {
  id: string                    // UUID
  empresa_id: string | null     // UUID
  nome: string
  cpf: string | null
  cnh: string | null
  telefone: string | null
  email: string | null
  endereco: JSONB | null        // { logradouro, numero, bairro, cidade, uf, cep, latitude, longitude }
  ativo: boolean                // true/false
  status: string | null          // "ativo" | "inativo" | "suspenso"
  localizacao_atual: JSONB | null // { latitude, longitude, timestamp }
  veiculo: JSONB | null         // { tipo, marca, modelo, placa, cor }
  documentos: JSONB | null      // { cnh_url, cpf_url, comprovante_residencia_url }
  contato_emergencia: JSONB | null // { nome, telefone, relacionamento }
  dados_bancarios: JSONB | null   // { banco, agencia, conta, tipo, pix }
  created_at: string             // ISO timestamp
  updated_at: string             // ISO timestamp
}
```

### Tabela: `pedidos`

```typescript
interface Pedido {
  id: string                    // UUID
  empresa_id: string | null
  loja_id: string
  numero_pedido: string
  plataforma_pedido_id: string | null
  origem: string                // "ifood" | "expresso_neves" | "manual"
  cliente: JSONB                // { nome, telefone, endereco, payment_type, change, valueReceive }
  itens: JSONB[]                // Array de itens
  valor_total: number
  valor_frete: number
  status: string                // "pendente" | "confirmado" | "preparando" | "pronto" | "saiu_entrega" | "entregue" | "cancelado"
  motoboy_id: string | null     // UUID do motoboy atribuído
  entrega_id: string | null     // UUID da entrega relacionada
  distancia_km: number | null
  distancia_calculada: number | null
  taxa_entrega_calculada: number | null
  tem_retorno: boolean | null
  data_hora_pedido: string | null
  data_hora_entrega: string | null
  observacoes: string | null
  dados_ifood: JSONB | null
  created_at: string
  updated_at: string
}
```

### Tabela: `entregas`

```typescript
interface Entrega {
  id: string                    // UUID
  empresa_id: string | null
  pedido_id: string
  motoboy_id: string
  status: string                // "pendente" | "em_transito" | "entregue" | "cancelada" | "devolvida"
  data_saida: string | null     // ISO timestamp
  data_entrega: string | null   // ISO timestamp
  valor_frete: number | null
  observacoes: string | null
  rota: JSONB | null            // { waypoints: [{lat, lng}], distancia_km, tempo_estimado }
  localizacao_atual: JSONB | null // { latitude, longitude, timestamp }
  created_at: string
  updated_at: string
}
```

### Tabela: `jornadas`

```typescript
interface Jornada {
  id: string                    // UUID
  empresa_id: string | null
  motoboy_id: string
  loja_id: string | null
  data: string                  // YYYY-MM-DD
  hora_inicio: string | null    // ISO timestamp
  hora_fim: string | null       // ISO timestamp
  status: string                // "ativa" | "finalizada" | "cancelada"
  total_entregas: number | null
  entregas_previstas: number | null
  entregas_realizadas: number | null
  valor_total: number | null
  valor_comissao: number | null
  valor_diaria: number | null
  valor_corridas: number | null
  comissoes: number | null
  missoes: number | null
  descontos: number | null
  km_percorridos: number | null
  observacoes: string | null
  e_feriado: boolean | null
  created_at: string
  updated_at: string
}
```

### Tabela: `escalas`

```typescript
interface Escala {
  id: string                    // UUID
  loja_id: string
  empresa_id: string | null
  data_escala: string           // YYYY-MM-DD
  hora_inicio: string           // HH:mm
  hora_fim: string              // HH:mm
  total_vagas: number
  vagas_preenchidas: number
  status: string                // "aberta" | "fechada" | "cancelada" | "em_andamento" | "concluida"
  tempo_limite_resposta_minutos: number
  priorizar_proximidade: boolean
  valor_diaria: number | null    // Valor da diária para o período completo
  observacoes: string | null
  created_at: string
  updated_at: string
}
```

### Tabela: `vagas_escala`

```typescript
interface VagaEscala {
  id: string                    // UUID
  escala_id: string
  motoboy_id: string | null
  ordem_prioridade: number
  status: string                // "disponivel" | "notificada" | "aceita" | "recusada" | "cancelada" | "substituida"
  data_notificacao: string | null
  data_resposta: string | null
  data_aceite: string | null
  distancia_km: number | null
  score_prioridade: number | null
  motivo_recusa: string | null
  substituido_por: string | null
  motoboy_original_id: string | null
  hora_inicio_trabalho: string | null
  hora_fim_trabalho: string | null
  tempo_trabalhado_minutos: number | null
  valor_diaria_proporcional: number | null
  entregas_realizadas_antes_substituicao: number | null
  valor_corridas_proporcional: number | null
  jornada_id_gerada: string | null
}
```

### Tabela: `notificacoes_escala`

```typescript
interface NotificacaoEscala {
  id: string                    // UUID
  escala_id: string
  vaga_id: string
  motoboy_id: string
  tipo: string                  // "nova_vaga" | "lembrete" | "cancelamento" | "substituicao"
  status: string                // "enviada" | "lida" | "respondida"
  canal: string                 // "app" | "sms" | "push"
  data_envio: string
  data_leitura: string | null
  mensagem: string
}
```

---

## Endpoints de API e Supabase

### Autenticação

#### Login
```typescript
// Supabase Auth
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'motoboy@email.com',
  password: 'senha123'
})

// Ou com telefone (se configurado)
const { data, error } = await supabase.auth.signInWithOtp({
  phone: '+5511999999999'
})
```

#### Logout
```typescript
await supabase.auth.signOut()
```

#### Verificar Sessão
```typescript
const { data: { session } } = await supabase.auth.getSession()
```

### Buscar Dados do Motoboy

```typescript
// Buscar perfil do motoboy
const { data: motoboy, error } = await supabase
  .from('motoboys')
  .select('*')
  .eq('id', motoboyId)
  .single()

// Buscar motoboy pelo usuário autenticado
const { data: { user } } = await supabase.auth.getUser()
const { data: profile } = await supabase
  .from('profiles')
  .select('motoboy_id')
  .eq('id', user.id)
  .single()

const { data: motoboy } = await supabase
  .from('motoboys')
  .select('*')
  .eq('id', profile.motoboy_id)
  .single()
```

### Atualizar Localização GPS

#### Edge Function: `atualizar-localizacao`

```typescript
// Chamar Edge Function
const { data, error } = await supabase.functions.invoke('atualizar-localizacao', {
  body: {
    motoboy_id: motoboyId,
    latitude: lat,
    longitude: lng,
    entrega_id: entregaId // opcional
  }
})
```

**Endpoint**: `POST /functions/v1/atualizar-localizacao`

**Request Body**:
```json
{
  "motoboy_id": "uuid",
  "latitude": -23.5505,
  "longitude": -46.6333,
  "entrega_id": "uuid" // opcional
}
```

**Response**:
```json
{
  "success": true,
  "message": "Localização atualizada com sucesso"
}
```

### Entregas

#### Buscar Entregas Pendentes

```typescript
const { data: entregas, error } = await supabase
  .from('pedidos')
  .select(`
    *,
    loja:lojas(id, nome, endereco, telefone),
    cliente
  `)
  .eq('motoboy_id', motoboyId)
  .eq('status', 'saiu_entrega')
  .order('data_hora_pedido', { ascending: false })
```

#### Buscar Entregas Disponíveis (para aceitar)

```typescript
const { data: pedidos, error } = await supabase
  .from('pedidos')
  .select(`
    *,
    loja:lojas(id, nome, endereco, telefone)
  `)
  .is('motoboy_id', null)
  .eq('status', 'pronto')
  .order('data_hora_pedido', { ascending: false })
```

#### Atualizar Status do Pedido

```typescript
const { data, error } = await supabase
  .from('pedidos')
  .update({
    status: 'entregue',
    data_hora_entrega: new Date().toISOString(),
    updated_at: new Date().toISOString()
  })
  .eq('id', pedidoId)
```

**Status possíveis**:
- `pendente`: Pedido criado, aguardando confirmação
- `confirmado`: Pedido confirmado pela loja
- `preparando`: Loja está preparando o pedido
- `pronto`: Pedido pronto para retirada
- `saiu_entrega`: Motoboy saiu para entrega
- `entregue`: Pedido entregue ao cliente
- `cancelado`: Pedido cancelado

### Escalas de Serviço

#### Buscar Escalas Disponíveis

```typescript
const { data: escalas, error } = await supabase
  .from('escalas')
  .select(`
    *,
    loja:lojas(id, nome, endereco)
  `)
  .eq('status', 'aberta')
  .gte('data_escala', new Date().toISOString().split('T')[0])
  .order('data_escala', { ascending: true })
```

#### Buscar Minhas Vagas (Notificadas/Aceitas)

```typescript
const { data: vagas, error } = await supabase
  .from('vagas_escala')
  .select(`
    *,
    escala:escalas(
      *,
      loja:lojas(id, nome, endereco)
    )
  `)
  .eq('motoboy_id', motoboyId)
  .in('status', ['notificada', 'aceita'])
  .order('data_notificacao', { ascending: false })
```

#### Aceitar Vaga de Escala

```typescript
const { data, error } = await supabase
  .from('vagas_escala')
  .update({
    status: 'aceita',
    data_aceite: new Date().toISOString(),
    data_resposta: new Date().toISOString()
  })
  .eq('id', vagaId)
  .eq('motoboy_id', motoboyId)

// Atualizar contador de vagas preenchidas
await supabase.rpc('atualizar_vagas_preenchidas', {
  p_escala_id: escalaId
})
```

#### Recusar Vaga de Escala

```typescript
const { data, error } = await supabase
  .from('vagas_escala')
  .update({
    status: 'recusada',
    data_resposta: new Date().toISOString(),
    motivo_recusa: motivoRecusa
  })
  .eq('id', vagaId)
  .eq('motoboy_id', motoboyId)
```

#### Buscar Notificações de Escala

```typescript
const { data: notificacoes, error } = await supabase
  .from('notificacoes_escala')
  .select(`
    *,
    escala:escalas(
      *,
      loja:lojas(id, nome)
    ),
    vaga:vagas_escala(*)
  `)
  .eq('motoboy_id', motoboyId)
  .eq('status', 'enviada')
  .order('data_envio', { ascending: false })
```

### Jornadas

#### Buscar Jornadas do Motoboy

```typescript
const { data: jornadas, error } = await supabase
  .from('jornadas')
  .select(`
    *,
    loja:lojas(id, nome)
  `)
  .eq('motoboy_id', motoboyId)
  .order('data', { ascending: false })
  .order('hora_inicio', { ascending: false })
  .limit(50)
```

#### Iniciar Jornada

```typescript
const { data, error } = await supabase
  .from('jornadas')
  .insert({
    motoboy_id: motoboyId,
    loja_id: lojaId,
    empresa_id: empresaId,
    data: new Date().toISOString().split('T')[0],
    hora_inicio: new Date().toISOString(),
    status: 'ativa',
    entregas_previstas: 0,
    entregas_realizadas: 0,
    valor_total: 0
  })
```

#### Finalizar Jornada

```typescript
const { data, error } = await supabase
  .from('jornadas')
  .update({
    hora_fim: new Date().toISOString(),
    status: 'finalizada',
    updated_at: new Date().toISOString()
  })
  .eq('id', jornadaId)
  .eq('motoboy_id', motoboyId)
```

### Funções RPC (PostgreSQL)

#### Calcular Distância

```typescript
const { data, error } = await supabase.rpc('calcular_distancia_km', {
  lat1: latitude1,
  lon1: longitude1,
  lat2: latitude2,
  lon2: longitude2
})
```

#### Encontrar Motoboy Próximo

```typescript
const { data: motoboys, error } = await supabase.rpc('encontrar_motoboy_proximo', {
  p_loja_id: lojaId,
  p_latitude: latitude,
  p_longitude: longitude,
  p_raio_km: 50,
  p_empresa_id: empresaId
})
```

#### Priorizar Motoboys para Escala

```typescript
const { data: motoboys, error } = await supabase.rpc('priorizar_motoboys_escala', {
  p_escala_id: escalaId,
  p_loja_id: lojaId,
  p_empresa_id: empresaId
})
```

---

## Funcionalidades Principais

### 1. Autenticação e Perfil

#### 1.1 Login
- Login com e-mail/telefone e senha
- Opção de login com biometria (Face ID/Touch ID)
- Recuperação de senha via e-mail
- Manter sessão ativa (lembrar usuário)
- Verificação de dois fatores (2FA) - opcional

#### 1.2 Perfil do Motoboy
- Visualizar dados pessoais (nome, CPF, telefone, foto)
- Editar informações de contato
- Visualizar e editar dados do veículo
- Gerenciar documentos (CNH, CPF, comprovante de residência)
- Configurar dados bancários para recebimento
- Visualizar histórico de entregas
- Estatísticas de desempenho:
  - Total de entregas realizadas
  - Taxa de sucesso
  - Tempo médio de entrega
  - Avaliações recebidas
  - Ganhos do período (hoje, semana, mês)
  - KM percorridos
- Configurações de notificações
- Alterar senha
- Sair da conta

---

### 2. Dashboard Principal

#### 2.1 Tela Inicial
- **Card de Status**: 
  - Indicador visual se está disponível/indisponível
  - Botão rápido para alternar disponibilidade
  - Status atual: "Disponível", "Em Entrega", "Indisponível", "Em Escala"
  - Indicador de GPS ativo/inativo

- **Resumo do Dia**:
  - Contador de entregas pendentes
  - Contador de entregas em andamento
  - Contador de entregas concluídas
  - Ganhos do dia (valor total)
  - KM percorridos hoje
  - Tempo trabalhado hoje

- **Escalas de Hoje**:
  - Lista de escalas ativas para hoje
  - Horário de início e fim
  - Status da escala
  - Valor da diária (se aplicável)

- **Entregas Pendentes**:
  - Lista de entregas aguardando aceite
  - Exibir endereço de origem e destino
  - Valor da entrega
  - Distância aproximada
  - Botão "Aceitar Entrega"

#### 2.2 Navegação Rápida
- Botões de acesso rápido para:
  - Ver entregas pendentes
  - Ver entregas em andamento
  - Ver escalas disponíveis
  - Ver histórico de entregas
  - Ver ganhos e relatórios
  - Atualizar localização GPS
  - Ver perfil

---

### 3. Gestão de Entregas

#### 3.1 Lista de Entregas

**Entregas Pendentes (Aguardando Aceite)**
- Lista de entregas disponíveis para aceitar
- Informações exibidas:
  - Código do pedido
  - Loja de origem (nome e endereço)
  - Endereço de destino (rua, número, bairro)
  - Valor da entrega
  - Distância estimada
  - Tempo estimado
  - Data/hora prevista
  - Forma de pagamento
  - Observações especiais
- Ações:
  - "Aceitar Entrega" - aceita a entrega e marca como "Em Andamento"
  - "Ver Detalhes" - abre tela de detalhes completos
  - "Recusar" - rejeita a entrega (opcional, com motivo)

**Entregas Em Andamento**
- Lista de entregas que o motoboy está realizando
- Ordenadas por prioridade/proximidade
- Status visual de cada entrega:
  - "A caminho da loja"
  - "Aguardando na loja"
  - "Saiu para entrega"
  - "A caminho do cliente"
- Ações rápidas:
  - "Chegou na Loja"
  - "Saiu para entrega"
  - "Chegou no destino"
  - "Entregue"
  - "Ver rota no GPS"
  - "Reportar problema"

**Histórico de Entregas**
- Lista de entregas concluídas
- Filtros:
  - Por data (hoje, semana, mês, período customizado)
  - Por status (entregue, cancelada)
  - Por loja
- Busca por código do pedido
- Paginação para listas grandes
- Exportar relatório (PDF)

#### 3.2 Detalhes da Entrega

**Informações da Loja**
- Nome da loja
- Endereço completo
- Telefone de contato
- Horário de funcionamento
- Botão "Ligar para Loja"
- Botão "Ver no Mapa" (abre GPS)
- Coordenadas GPS da loja

**Informações do Pedido**
- Código do pedido
- Número da plataforma (se iFood, etc.)
- Data/hora do pedido
- Lista de itens (opcional, para referência)
- Valor do pedido
- Valor da entrega
- Valor total (pedido + entrega)
- Forma de pagamento
- Troco para (se dinheiro)
- Observações do pedido

**Informações do Cliente**
- Nome do cliente
- Telefone (botão "Ligar")
- Endereço completo
- Ponto de referência
- Coordenadas GPS
- Instruções especiais de entrega

**Ações Disponíveis**
- "Iniciar Rota" - abre GPS com navegação
- "Marcar como Chegou na Loja"
- "Marcar como Saiu da Loja"
- "Marcar como A Caminho"
- "Marcar como Chegou no Destino"
- "Confirmar Entrega" - com opções:
  - Entregue com sucesso
  - Cliente não encontrado
  - Endereço incorreto
  - Cliente recusou
  - Outros motivos
- "Cancelar Entrega" - apenas se não iniciada
- "Reportar Problema"

**Rastreamento GPS**
- Mapa mostrando:
  - Posição atual do motoboy
  - Localização da loja (origem)
  - Localização do cliente (destino)
  - Rota sugerida (linha no mapa)
- Indicador de distância restante
- Tempo estimado de chegada
- Atualização em tempo real
- Modo navegação (tela cheia)

---

### 4. Escalas de Serviço

#### 4.1 Visualizar Escalas Disponíveis
- Lista de escalas abertas para aceitação
- Informações exibidas:
  - Loja
  - Data da escala
  - Horário (início e fim)
  - Total de vagas
  - Vagas preenchidas
  - Valor da diária (se aplicável)
  - Distância até a loja
  - Status da notificação

#### 4.2 Notificações de Escala
- Lista de notificações recebidas
- Tipos de notificação:
  - Nova vaga disponível
  - Lembrete de resposta
  - Cancelamento de escala
  - Substituição de motoboy
- Marcar como lida
- Ações:
  - Aceitar vaga
  - Recusar vaga (com motivo)

#### 4.3 Aceitar/Recusar Vaga
- Ao receber notificação:
  - Ver detalhes completos da escala
  - Tempo limite para resposta
  - Botões "Aceitar" ou "Recusar"
  - Se recusar, informar motivo (opcional)

#### 4.4 Minhas Escalas
- Lista de escalas aceitas
- Status:
  - Aceita (aguardando início)
  - Em andamento
  - Concluída
  - Cancelada
- Ver detalhes:
  - Horário de trabalho
  - Valor da diária
  - Entregas realizadas durante a escala
  - Ganhos da escala

---

### 5. Jornadas de Trabalho

#### 5.1 Visualizar Jornadas
- Lista de jornadas (ativas e históricas)
- Filtros:
  - Por data
  - Por status (ativa, finalizada, cancelada)
  - Por loja
- Informações:
  - Data
  - Horário de início e fim
  - Total de entregas
  - Valor total ganho
  - Valor da diária
  - Valor das corridas
  - KM percorridos
  - Status

#### 5.2 Iniciar Jornada
- Botão "Iniciar Jornada"
- Selecionar loja (se aplicável)
- Data e horário preenchidos automaticamente
- Status muda para "ativa"

#### 5.3 Finalizar Jornada
- Botão "Finalizar Jornada"
- Horário de fim preenchido automaticamente
- Status muda para "finalizada"
- Resumo da jornada:
  - Tempo trabalhado
  - Entregas realizadas
  - Valor total ganho
  - KM percorridos

---

### 6. Navegação GPS

#### 6.1 Integração com Mapas
- Integração com Google Maps ou Waze
- Navegação passo a passo
- Exibição de rotas alternativas
- Alertas de trânsito em tempo real
- Modo offline (mapas baixados) - opcional

#### 6.2 Funcionalidades de Rota
- Cálculo automático da melhor rota
- Opção de calcular rota considerando múltiplas entregas
- Modo "Otimizar Rotas" para múltiplas entregas
- Recalcular rota em caso de desvio
- Estimativa de tempo e distância
- Indicador de distância restante em tempo real

#### 6.3 Mapa Interativo
- Visualização da rota completa
- Marcadores:
  - Loja (origem) - azul
  - Cliente (destino) - verde
  - Posição atual - vermelho
- Linha de rota traçada
- Zoom automático para visualizar toda a rota
- Botão de centralizar na posição atual

---

### 7. Geolocalização em Tempo Real

#### 7.1 Rastreamento Contínuo
- Envio automático da localização GPS a cada X segundos (configurável, padrão: 30s)
- Envio de localização quando:
  - Aceita uma entrega
  - Chega na loja
  - Sai da loja
  - Chega no destino
  - Finaliza uma entrega
  - Inicia/finaliza jornada
- Indicador visual se GPS está ativo
- Permissões necessárias claramente solicitadas
- Modo economia de bateria (menor frequência)

#### 7.2 Atualização Manual
- Botão "Atualizar Minha Localização"
- Útil para quando GPS não está funcionando bem
- Permite inserir endereço manualmente (fallback)

#### 7.3 Permissões
- Solicitar permissão de localização em primeiro plano
- Solicitar permissão de localização em segundo plano (Android)
- Explicar ao usuário por que a localização é necessária
- Opção de desativar rastreamento (com aviso)

---

### 8. Notificações Push

#### 8.1 Tipos de Notificações
- **Nova Entrega Disponível**: Quando uma nova entrega é atribuída ao motoboy
- **Nova Escala Disponível**: Quando uma nova vaga de escala é notificada
- **Lembrete de Escala**: Lembretes de escalas com resposta pendente
- **Mudança de Status**: Quando o status do pedido muda
- **Lembrete de Entrega**: Lembretes de entregas pendentes
- **Mensagens da Loja**: Comunicações diretas da loja
- **Cancelamento**: Quando uma entrega ou escala é cancelada
- **Avisos do Sistema**: Manutenções, atualizações, etc.

#### 8.2 Configurações de Notificação
- Ativar/desativar tipos específicos
- Horários de silenciamento
- Som e vibração personalizados
- Notificações silenciosas (apenas badge)
- Grupo de notificações por tipo

#### 8.3 Implementação
- Registrar token FCM/APNs no Supabase
- Escutar canal Realtime do Supabase para notificações
- Tratar deep links nas notificações

---

### 9. Ganhos e Financeiro

#### 9.1 Extrato de Ganhos
- Visualizar ganhos por período:
  - Hoje
  - Semana atual
  - Mês atual
  - Mês anterior
  - Período customizado
- Detalhamento:
  - Valor por entrega
  - Taxas e comissões
  - Valor de diárias (escalas)
  - Descontos (se houver)
  - Total líquido
  - Total bruto

#### 9.2 Histórico de Pagamentos
- Lista de pagamentos recebidos
- Status de pagamento (pendente, pago)
- Data prevista de pagamento
- Data de pagamento efetivo
- Comprovantes de pagamento (se disponível)
- Filtros por período

#### 9.3 Relatórios
- Gráficos de performance:
  - Entregas por dia/semana/mês
  - Ganhos ao longo do tempo
  - Tempo médio de entrega
  - KM percorridos
- Exportar relatório (PDF/Excel)
- Compartilhar relatório

#### 9.4 Dados Bancários
- Visualizar dados bancários cadastrados
- Editar dados bancários
- Adicionar chave PIX
- Verificar status de verificação

---

### 10. Comunicação

#### 10.1 Chat com Loja
- Mensagens diretas com a loja
- Histórico de conversas
- Notificações de novas mensagens
- Envio de fotos (opcional)
- Indicador de mensagem lida/não lida

#### 10.2 Contato com Cliente
- Botão de ligação rápida
- Envio de SMS com código de rastreamento (opcional)
- Histórico de chamadas (se permitido)
- Compartilhar localização (opcional)

---

### 11. Avaliações e Feedback

#### 11.1 Receber Avaliações
- Visualizar avaliações recebidas de clientes
- Média de avaliações
- Comentários dos clientes
- Filtros por período
- Gráfico de distribuição de notas

#### 11.2 Feedback para o Sistema
- Reportar problemas técnicos
- Sugestões de melhoria
- Reportar problemas com entregas
- Contato com suporte
- Enviar screenshots/logs

---

### 12. Configurações

#### 12.1 Configurações Gerais
- Idioma do aplicativo
- Tema (claro/escuro)
- Unidades de medida (km/milhas)
- Formato de data/hora
- Tamanho da fonte

#### 12.2 Configurações de Entrega
- Raio máximo de aceitação de entregas
- Preferências de tipo de entrega
- Horários de disponibilidade
- Modo automático de aceite (opcional)
- Notificações de novas entregas

#### 12.3 Configurações de GPS
- Atualização de localização (intervalo)
- Modo de economia de bateria
- Usar apenas WiFi (opcional)
- Modo offline
- Precisão da localização (alta/média/baixa)

#### 12.4 Privacidade e Segurança
- Configurações de privacidade
- Gerenciar permissões do app
- Sessões ativas
- Logout remoto
- Alterar senha
- Ativar 2FA

---

## Fluxos Principais

### Fluxo 1: Aceitar e Realizar uma Entrega

1. Motoboy recebe notificação push de nova entrega atribuída
2. Abre o app e visualiza lista de entregas pendentes
3. Clica em "Ver Detalhes" de uma entrega
4. Analisa informações (endereço, valor, distância)
5. Clica em "Aceitar Entrega"
6. App marca status como "Em Andamento"
7. App inicia rastreamento GPS automático
8. App atualiza localização periodicamente
9. Motoboy vai até a loja
10. Ao chegar próximo da loja (raio de 50m), app detecta automaticamente ou motoboy clica "Chegou na Loja"
11. Aguarda retirada do pedido
12. Clica "Saiu para Entrega"
13. App abre GPS com navegação até o cliente
14. Durante o trajeto, GPS atualiza em tempo real
15. Ao chegar próximo do destino (raio de 50m), app detecta automaticamente ou motoboy clica "Chegou no Destino"
16. Entrega o pedido
17. Clica "Entregue com Sucesso"
18. App marca como concluída, atualiza ganhos e envia confirmação

### Fluxo 2: Aceitar Escala de Serviço

1. Loja cria escala e notifica motoboys
2. Motoboy recebe notificação push de nova vaga disponível
3. Abre notificação e visualiza detalhes da escala
4. Vê informações: loja, data, horário, diária (se aplicável)
5. Tempo limite para responder (ex: 30 minutos)
6. Escolhe "Aceitar" ou "Recusar"
7. Se aceitar:
   - Status muda para "aceita"
   - Motoboy recebe confirmação
   - Escala aparece em "Minhas Escalas"
8. Se recusar:
   - Informa motivo (opcional)
   - Sistema notifica próximo motoboy da lista
9. No dia da escala:
   - Motoboy recebe lembrete
   - Ao chegar no horário, escala muda para "em_andamento"
   - Jornada é criada automaticamente
10. Ao finalizar escala:
    - Jornada é finalizada
    - Ganhos são calculados (diária + corridas)

### Fluxo 3: Múltiplas Entregas

1. Motoboy recebe várias entregas
2. Visualiza todas na lista
3. Usa opção "Otimizar Rotas" para calcular melhor sequência
4. Aceita todas as entregas necessárias
5. App organiza rotas na ordem otimizada
6. Realiza entregas seguindo a ordem sugerida
7. Entre cada entrega, atualiza status automaticamente
8. Visualiza progresso de todas as entregas no mapa

### Fluxo 4: Problema na Entrega

1. Motoboy tenta entregar mas há problema (cliente não encontrado, endereço incorreto)
2. Clica em "Reportar Problema"
3. Seleciona motivo do problema:
   - Cliente não encontrado
   - Endereço incorreto
   - Cliente recusou
   - Outro motivo
4. Opcionalmente adiciona observações ou foto
5. App envia notificação para a loja
6. Motoboy aguarda instruções ou cancela entrega
7. Loja pode:
   - Enviar novas instruções
   - Cancelar entrega
   - Atribuir novo motoboy

### Fluxo 5: Iniciar e Finalizar Jornada

1. Motoboy inicia o dia de trabalho
2. Clica "Iniciar Jornada"
3. Seleciona loja (se aplicável)
4. Jornada é criada com status "ativa"
5. Durante o dia:
   - Entregas são vinculadas à jornada
   - GPS rastreia movimento
   - Ganhos são acumulados
6. Ao finalizar o dia:
   - Clica "Finalizar Jornada"
   - Jornada é marcada como "finalizada"
   - Resumo é exibido:
     - Tempo trabalhado
     - Entregas realizadas
     - Valor total ganho
     - KM percorridos
7. Jornada fica disponível no histórico

---

## Supabase Realtime

### Canais de Escuta

#### Canal: `pedidos-changes`
```typescript
const channel = supabase
  .channel('pedidos-changes')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'pedidos',
      filter: `motoboy_id=eq.${motoboyId}`
    },
    (payload) => {
      // Nova entrega atribuída
      const novoPedido = payload.new as Pedido
      // Atualizar UI
    }
  )
  .on(
    'postgres_changes',
    {
      event: 'UPDATE',
      schema: 'public',
      table: 'pedidos',
      filter: `motoboy_id=eq.${motoboyId}`
    },
    (payload) => {
      // Status do pedido atualizado
      const pedidoAtualizado = payload.new as Pedido
      // Atualizar UI
    }
  )
  .subscribe()
```

#### Canal: `notificacoes-escala`
```typescript
const channel = supabase
  .channel('notificacoes-escala')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'notificacoes_escala',
      filter: `motoboy_id=eq.${motoboyId}`
    },
    (payload) => {
      // Nova notificação de escala
      const notificacao = payload.new as NotificacaoEscala
      // Mostrar notificação push
    }
  )
  .subscribe()
```

#### Canal: `motoboy-locations`
```typescript
// Escutar atualizações de localização de outros motoboys (se necessário)
const channel = supabase
  .channel('motoboy_locations')
  .on(
    'broadcast',
    { event: 'location_update' },
    (payload) => {
      // Atualização de localização de outro motoboy
    }
  )
  .subscribe()
```

---

## Design e UX

### Princípios de Design
- **Simplicidade**: Interface limpa e fácil de usar
- **Rapidez**: Ações principais acessíveis em poucos toques
- **Clareza**: Informações importantes destacadas
- **Acessibilidade**: Suporte para leitores de tela, tamanhos de fonte ajustáveis
- **Modo Escuro**: Suporte completo para tema escuro

### Paleta de Cores Sugerida
- **Primária**: Azul (#3B82F6) - confiança, profissionalismo
- **Sucesso**: Verde (#10B981) - entregas concluídas
- **Alerta**: Amarelo (#F59E0B) - atenção necessária
- **Erro**: Vermelho (#EF4444) - problemas/cancelamentos
- **Neutro**: Cinza (#6B7280) - informações secundárias
- **Info**: Azul Claro (#60A5FA) - informações complementares

### Componentes de UI Principais

#### Cards de Entrega
- Header com código do pedido e status
- Informações principais: origem, destino, valor
- Ações rápidas: Aceitar, Ver Detalhes, Recusar
- Indicadores visuais de status

#### Mapa GPS
- Tela cheia com controles sobrepostos
- Botão de centralizar na posição atual
- Indicador de distância e tempo
- Botões de ação rápida (chegou, entregue, etc.)

#### Lista de Escalas
- Cards com informações resumidas
- Badge de status (notificada, aceita, etc.)
- Contador de tempo restante para resposta
- Ações: Aceitar, Recusar, Ver Detalhes

---

## Segurança

### Medidas de Segurança
- Autenticação obrigatória para todas as ações
- Tokens JWT com expiração
- Refresh tokens automáticos
- Criptografia de dados sensíveis
- Validação de permissões no backend (RLS)
- Logs de ações importantes
- Prevenção de fraude (validação de localização)
- HTTPS obrigatório
- Validação de certificados SSL pinning (opcional)

### Row Level Security (RLS)
O Supabase usa RLS para garantir que motoboys só vejam seus próprios dados:

```sql
-- Exemplo de política RLS
CREATE POLICY "Motoboys só veem seus próprios pedidos"
ON pedidos FOR SELECT
USING (
  motoboy_id IN (
    SELECT id FROM motoboys 
    WHERE created_by = auth.uid()
  )
);
```

---

## Considerações Especiais

### Modo Offline
- Funcionalidade básica disponível offline:
  - Visualizar entregas já baixadas
  - Ver histórico local
  - Acessar informações salvas
  - Ver escalas aceitas
- Sincronização automática ao voltar online
- Fila de ações pendentes (atualizar status, etc.)
- Indicador de conexão (online/offline)

### Economia de Bateria
- Otimização de uso de GPS
- Modo economia de bateria (menor frequência de atualização)
- Desligar GPS quando não estiver em entrega
- Otimização de requisições HTTP
- Cache de dados local

### Acessibilidade
- Suporte para leitores de tela
- Tamanhos de fonte ajustáveis
- Contraste adequado
- Botões grandes para fácil toque
- Navegação por teclado (se aplicável)

### Performance
- Lazy loading de imagens
- Paginação de listas
- Cache de dados
- Debounce em buscas
- Otimização de re-renderizações

---

## Métricas e Analytics

### Métricas a Acompanhar
- Taxa de aceitação de entregas
- Tempo médio de entrega
- Taxa de sucesso
- Uso do GPS
- Tempo de resposta a notificações
- Taxa de uso do app
- Taxa de aceitação de escalas
- Tempo médio de resposta a notificações de escala

### Eventos a Rastrear
```typescript
// Exemplos de eventos
trackEvent('entrega_aceita', { pedido_id, tempo_decisao })
trackEvent('entrega_entregue', { pedido_id, tempo_total })
trackEvent('escala_aceita', { escala_id, tempo_resposta })
trackEvent('localizacao_atualizada', { frequencia })
trackEvent('erro_gps', { motivo })
```

---

## Roadmap Futuro

### Funcionalidades Futuras
- Chat em tempo real entre motoboy e loja (WebSocket)
- Suporte para múltiplos idiomas
- Integração com sistemas de pagamento (PIX, etc.)
- Dashboard de analytics personalizado para motoboy
- Sistema de recompensas e gamificação
- Modo escuro completo
- Widget para tela inicial (iOS/Android)
- Sincronização com relógios inteligentes (Wear OS, Apple Watch)
- Reconhecimento de voz para comandos
- Integração com assistentes virtuais (Siri, Google Assistant)
- Modo carro (interface simplificada para uso durante direção)

---

## Checklist de Implementação

### Fase 1: Autenticação e Perfil
- [ ] Tela de login
- [ ] Recuperação de senha
- [ ] Tela de perfil
- [ ] Edição de perfil
- [ ] Configurações básicas

### Fase 2: Dashboard e Entregas
- [ ] Dashboard principal
- [ ] Lista de entregas
- [ ] Detalhes da entrega
- [ ] Aceitar/recusar entrega
- [ ] Atualizar status de entrega

### Fase 3: GPS e Geolocalização
- [ ] Integração com mapas
- [ ] Navegação GPS
- [ ] Rastreamento em tempo real
- [ ] Atualização de localização

### Fase 4: Escalas
- [ ] Lista de escalas disponíveis
- [ ] Notificações de escala
- [ ] Aceitar/recusar vaga
- [ ] Minhas escalas

### Fase 5: Jornadas
- [ ] Lista de jornadas
- [ ] Iniciar jornada
- [ ] Finalizar jornada
- [ ] Histórico de jornadas

### Fase 6: Notificações
- [ ] Configuração de notificações push
- [ ] Tratamento de notificações
- [ ] Deep links

### Fase 7: Ganhos e Relatórios
- [ ] Extrato de ganhos
- [ ] Histórico de pagamentos
- [ ] Relatórios e gráficos

### Fase 8: Polimento
- [ ] Modo offline
- [ ] Otimizações de performance
- [ ] Testes
- [ ] Acessibilidade
- [ ] Documentação

---

## Conclusão

O aplicativo do motoboy deve ser uma ferramenta essencial que facilite o trabalho dos entregadores, aumente a eficiência das entregas e melhore a comunicação entre todos os atores envolvidos no processo. A interface deve ser intuitiva, rápida e focada nas necessidades do motoboy, permitindo que ele gerencie suas entregas de forma eficiente enquanto está em movimento.

A integração com o sistema web principal através do Supabase garante sincronização em tempo real, segurança e escalabilidade. O uso de tecnologias modernas e multiplataforma permite desenvolvimento eficiente e manutenção simplificada.

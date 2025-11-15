# 📱 Documento de Telas e Funcionalidades - Aplicativo do Motoboy

> **Versão:** 2.0  
> **Última Atualização:** 2024  
> **Status:** Refinado e Completo

## 📋 Índice

1. [Autenticação e Acesso](#1-autenticação-e-acesso)
2. [Dashboard e Navegação Principal](#2-dashboard-e-navegação-principal)
3. [Gestão de Entregas](#3-gestão-de-entregas)
4. [Escalas de Serviço](#4-escalas-de-serviço)
5. [Jornadas de Trabalho](#5-jornadas-de-trabalho)
6. [Navegação GPS e Mapas](#6-navegação-gps-e-mapas)
7. [Perfil e Configurações](#7-perfil-e-configurações)
8. [Ganhos e Financeiro](#8-ganhos-e-financeiro)
9. [Comunicação](#9-comunicação)
10. [Avaliações e Feedback](#10-avaliações-e-feedback)
11. [Notificações](#11-notificações)
12. [Funcionalidades Avançadas](#12-funcionalidades-avançadas)
13. [Acessibilidade e Inclusão](#13-acessibilidade-e-inclusão)
14. [Segurança e Privacidade](#14-segurança-e-privacidade)
15. [Performance e Otimização](#15-performance-e-otimização)

---

## 1. Autenticação e Acesso

### 1.1 Tela de Login (`LoginScreen`)

**Descrição:** Tela inicial do aplicativo para autenticação do motoboy.

**Funcionalidades:**
- **Campo de E-mail/Telefone**
  - Input para e-mail ou número de telefone
  - Validação de formato
  - Placeholder claro e intuitivo

- **Campo de Senha**
  - Input seguro com ocultação de caracteres
  - Botão para mostrar/ocultar senha (ícone de olho)
  - Validação de senha

- **Botão de Login**
  - Validação de campos antes de enviar
  - Indicador de carregamento durante autenticação
  - Feedback visual de sucesso/erro

- **Recuperação de Senha**
  - Link "Esqueci minha senha"
  - Modal ou navegação para tela de recuperação
  - Envio de e-mail com link de redefinição

- **Login com Biometria (Opcional)**
  - Botão para login rápido com Face ID/Touch ID
  - Verificação de disponibilidade de biometria
  - Fallback para senha se biometria falhar

- **Manter Sessão Ativa**
  - Checkbox "Lembrar-me"
  - Armazenamento seguro de credenciais (opcional)
  - Auto-login na próxima abertura

- **Validação e Feedback**
  - Mensagens de erro claras e específicas
  - Validação em tempo real com feedback visual
  - Prevenção de múltiplas tentativas (rate limiting)
  - Indicador de força de senha (se aplicável)
  - Validação de formato de e-mail/telefone

- **Acessibilidade**
  - Labels para leitores de tela
  - Suporte a navegação por teclado
  - Contraste adequado (WCAG AA)
  - Tamanho de fonte ajustável

- **Segurança**
  - Proteção contra ataques de força bruta
  - Rate limiting de tentativas
  - Logs de tentativas de login suspeitas
  - Verificação de dispositivo (opcional)

**Estados da Tela:**
- Estado inicial (campos vazios)
- Estado de carregamento (login em andamento)
- Estado de erro (credenciais inválidas, conta bloqueada, etc.)
- Estado de sucesso (redirecionamento automático)
- Estado de verificação necessária (2FA, verificação de e-mail)
- Estado offline (modo offline com cache)

---

### 1.2 Tela de Recuperação de Senha (`RecuperarSenhaScreen`)

**Descrição:** Permite ao motoboy recuperar acesso à conta.

**Funcionalidades:**
- **Input de E-mail/Telefone**
  - Campo para inserir e-mail ou telefone cadastrado
  - Validação de formato

- **Botão "Enviar Link de Recuperação"**
  - Envio de e-mail/SMS com link de redefinição
  - Feedback de sucesso
  - Contador de tempo para reenvio

- **Instruções**
  - Texto explicativo sobre o processo
  - Informações sobre onde verificar o e-mail

- **Link "Voltar para Login"**
  - Retorno à tela de login

---

### 1.3 Tela de Redefinição de Senha (`RedefinirSenhaScreen`)

**Descrição:** Tela para definir nova senha após recuperação.

**Funcionalidades:**
- **Campo Nova Senha**
  - Input com validação de força
  - Indicador de força da senha (fraco/médio/forte)
  - Regras de senha visíveis

- **Campo Confirmar Senha**
  - Validação de correspondência com nova senha
  - Feedback visual de correspondência

- **Botão "Redefinir Senha"**
  - Validação antes de enviar
  - Atualização no backend
  - Redirecionamento para login após sucesso

---

### 1.4 Tela de Loading (`LoadingScreen`)

**Descrição:** Tela de carregamento inicial do aplicativo.

**Funcionalidades:**
- **Verificação de Sessão**
  - Verifica se há sessão ativa
  - Carrega dados do motoboy se autenticado
  - Redireciona para login ou dashboard

- **Indicador Visual**
  - Logo da aplicação
  - Animação de carregamento
  - Mensagem de status (opcional)

- **Tratamento de Erros**
  - Timeout de carregamento
  - Tratamento de erros de conexão
  - Redirecionamento para login em caso de falha

---

## 2. Dashboard e Navegação Principal

### 2.1 Dashboard Principal (`DashboardScreen`)

**Descrição:** Tela inicial do aplicativo após login, mostrando visão geral do dia.

**Funcionalidades:**

#### Header do Dashboard
- **Informações do Usuário**
  - Avatar/foto do motoboy (ou ícone padrão)
  - Nome do motoboy
  - Saudação personalizada ("Olá, [Nome]")

- **Status de Disponibilidade**
  - Badge visual "Online" / "Offline"
  - Indicador de GPS ativo/inativo
  - Botão rápido para alternar disponibilidade
  - Cores: Verde (online) / Vermelho (offline)

#### Cards de Estatísticas
- **Card Principal - Entregas Pendentes**
  - Número de entregas pendentes em destaque
  - Badge "Novas" se houver entregas não visualizadas
  - Ícone visual representativo
  - Ação: toque para ir à lista de entregas

- **Card - Entregas Em Andamento**
  - Contador de entregas em trânsito
  - Ícone de caminhão/entrega
  - Cor laranja para destaque

- **Card - Entregas Concluídas**
  - Contador de entregas finalizadas hoje
  - Ícone de check/círculo
  - Cor verde para sucesso

#### Card de Ganhos
- **Ganhos de Hoje**
  - Valor total acumulado em destaque
  - Formatação monetária (R$)
  - Ícone de dinheiro/moeda
  - Subtítulo "Total acumulado"
  - Cor laranja para destaque

#### Ações Rápidas
- **Grid de Ações**
  - Botão "Entregas" - navega para lista de entregas
  - Botão "Escalas" - navega para escalas
  - Botão "Jornadas" - navega para jornadas
  - Botão "Perfil" - navega para perfil
  - Ícones coloridos e intuitivos
  - Feedback visual ao toque

#### Resumo do Dia
- **KM Percorridos**
  - Distância total percorrida hoje
  - Ícone de mapa/distância

- **Tempo Trabalhado**
  - Horas e minutos trabalhados
  - Formato: "Xh Ym"
  - Ícone de relógio

- **Avaliação Média**
  - Nota média recebida
  - Ícone de estrela
  - Formato: "X.X"

#### Funcionalidades Adicionais
- **Pull to Refresh**
  - Atualização manual dos dados
  - Indicador de carregamento
  - Animação suave

- **Atualização em Tempo Real**
  - Escuta de mudanças via Supabase Realtime
  - Atualização automática de contadores
  - Notificações push para eventos importantes
  - Badge de notificações não lidas

- **Navegação Rápida**
  - Acesso direto às principais funcionalidades
  - Navegação intuitiva
  - Atalhos de teclado (se aplicável)

- **Modo Offline**
  - Cache de dados essenciais
  - Indicador de status de conexão
  - Sincronização automática ao reconectar
  - Fila de ações pendentes

- **Personalização**
  - Widgets configuráveis
  - Ordem de cards personalizável
  - Preferências de exibição

- **Analytics e Insights**
  - Gráficos de tendência (opcional)
  - Comparação com períodos anteriores
  - Metas e conquistas (gamificação)

---

### 2.2 Tela de Mapa Principal (`MapaScreen`)

**Descrição:** Tela principal mostrando localização do motoboy e status de disponibilidade.

**Funcionalidades:**

#### Header
- **Informações do Motoboy**
  - Avatar/foto
  - Nome do motoboy
  - Subtítulo "Localização atual"

- **Status Badge**
  - Indicador "Disponível" / "Indisponível"
  - Cor dinâmica (verde/vermelho)
  - Ponto de status animado

#### Mapa Interativo
- **Visualização do Mapa**
  - Mapa em tela cheia
  - Integração com Google Maps
  - Zoom e pan habilitados

- **Marcador de Localização**
  - Ícone de moto/bicicleta na posição atual
  - Atualização em tempo real
  - Cor baseada no status (verde/vermelho)
  - Animação ao atualizar posição

- **Controles do Mapa**
  - Botão de centralizar na posição atual
  - Botão de zoom in/out
  - Bússola (opcional)

#### Card de Status Flutuante
- **Informações de Status**
  - Ícone de status grande
  - Texto "Status Atual"
  - Status atual ("Disponível" / "Indisponível")
  - Coordenadas GPS (se disponível)
  - Indicador "GPS ativo" / "Aguardando GPS"

- **Botão de Toggle**
  - Botão grande para alternar disponibilidade
  - Texto: "Ficar Disponível" / "Ficar Indisponível"
  - Ícone de play/pause
  - Animação ao toque
  - Feedback visual de mudança

#### Funcionalidades Adicionais
- **Atualização Automática de Localização**
  - Envio periódico de coordenadas (configurável: 15s, 30s, 60s, 2min)
  - Indicador visual de GPS ativo com animação
  - Tratamento de erros de GPS
  - Modo economia de bateria (menor frequência)
  - Histórico de localização (últimas 24h)

- **Permissões**
  - Solicitação de permissão de localização
  - Explicação clara do uso da localização
  - Tratamento de permissão negada
  - Link para configurações do sistema
  - Permissão de localização em segundo plano (Android)

- **Indicadores de Erro**
  - Banner de erro se GPS falhar
  - Banner de aviso se localização não disponível
  - Sugestões de solução
  - Botão de atualização manual
  - Indicador de precisão do GPS

- **Funcionalidades Avançadas**
  - Compartilhar localização com contatos (opcional)
  - Histórico de rotas percorridas
  - Estatísticas de deslocamento
  - Modo de navegação por voz (opcional)

---

## 3. Gestão de Entregas

### 3.1 Lista de Entregas (`EntregasScreen`)

**Descrição:** Tela principal para visualizar e gerenciar entregas.

**Funcionalidades:**

#### Header
- **Título "Entregas"**
  - Tamanho grande e destacado
  - Contador de entregas encontradas

#### Filtros
- **Botões de Filtro**
  - "Pendentes" - entregas aguardando aceite
  - "Em Andamento" - entregas em trânsito
  - "Todas" - todas as entregas do motoboy
  - Estado ativo destacado visualmente
  - Ícones representativos

#### Lista de Entregas

**Card de Entrega (Pendente/Disponível):**
- **Header do Card**
  - Badge com número do pedido (#1234)
  - Badge de status colorido
  - Nome da loja

- **Informações Principais**
  - Endereço de destino (com ícone de mapa)
  - Valor da entrega (em destaque, cor verde)
  - Distância estimada (km)
  - Formatação clara e legível

- **Botão "Aceitar Entrega"**
  - Botão verde destacado
  - Ícone de check
  - Seta indicando ação
  - Apenas para entregas disponíveis

- **Destaque Visual**
  - Borda laranja para entregas disponíveis
  - Sombra destacada
  - Animação sutil ao toque

**Card de Entrega (Em Andamento):**
- **Status Visual**
  - Badge indicando status atual
  - Cores: Laranja (em trânsito)

- **Informações**
  - Endereço de destino
  - Valor da entrega
  - Distância restante (se aplicável)

- **Ações Rápidas**
  - Botão "Ver Detalhes"
  - Indicador de progresso (opcional)

**Card de Entrega (Concluída):**
- **Status Visual**
  - Badge verde "Entregue"
  - Ícone de check

- **Informações**
  - Endereço de entrega
  - Valor recebido
  - Data/hora de entrega

#### Funcionalidades Adicionais
- **Pull to Refresh**
  - Atualização manual da lista
  - Sincronização com backend
  - Indicador de última atualização

- **Atualização em Tempo Real**
  - Escuta de mudanças via Supabase Realtime
  - Atualização automática quando nova entrega é atribuída
  - Notificação sonora para novas entregas (configurável)
  - Badge de novas entregas não visualizadas

- **Busca e Filtros Avançados**
  - Busca por número do pedido
  - Busca por endereço
  - Busca por loja
  - Filtro por valor (mínimo/máximo)
  - Filtro por distância
  - Filtro por data/hora
  - Ordenação (valor, distância, data)

- **Estado Vazio**
  - Mensagem quando não há entregas
  - Ícone ilustrativo animado
  - Sugestão de ação
  - Link para configurações de notificações

- **Navegação**
  - Toque no card para ver detalhes
  - Navegação para tela de detalhes
  - Swipe actions (aceitar, recusar, ver detalhes)
  - Long press para menu contextual

- **Otimização de Rotas**
  - Botão "Otimizar Rotas" para múltiplas entregas
  - Sugestão de melhor sequência
  - Cálculo de tempo total estimado
  - Economia de combustível estimada

---

### 3.2 Detalhes da Entrega (`EntregasDetalhesScreen`)

**Descrição:** Tela detalhada de uma entrega específica com todas as informações e ações.

**Funcionalidades:**

#### Header
- **Botão Voltar**
  - Ícone de seta para esquerda
  - Navegação de volta

- **Informações de Rota**
  - Badge com distância (ex: "1.5 km")
  - Endereço de destino (resumido)
  - Ícone de distância

- **Botão Toggle Mapa**
  - Mostrar/ocultar mapa
  - Ícone de mapa

#### Mapa de Fundo (Opcional)
- **Visualização da Rota**
  - Mapa mostrando rota completa
  - Marcador da loja (origem) - ícone de restaurante/loja
  - Marcador do cliente (destino) - ícone de casa/marcador
  - Linha tracejada conectando origem e destino
  - Cor laranja para a rota

#### Card Flutuante com Informações

**Resumo da Entrega:**
- **Horário**
  - "Retirar até [horário]" ou "Entregar até [horário]"
  - Formato: "10:10 PM"
  - Texto em negrito

- **Informações Adicionais**
  - Número de itens (ex: "4 items")
  - Distância total (ex: "15 Min total")
  - Formato: "X items • Y km total"

- **Valor da Entrega**
  - Valor em destaque (cor laranja)
  - Formatação monetária
  - Label "Esta entrega"

**Informações do Cliente:**
- **Avatar/Ícone**
  - Ícone de perfil circular
  - Cor de fundo laranja claro

- **Dados do Cliente**
  - Label "Cliente"
  - Nome do cliente em negrito
  - Endereço completo (com quebra de linha)

- **Botão de Ligação**
  - Botão circular verde grande
  - Ícone de telefone
  - Ação: abrir discador com número do cliente
  - Sombra destacada

**Lista de Itens para Retirada:**
- **Título da Seção**
  - "Retirar X Items"
  - Ícone de pacote

- **Lista de Itens**
  - Cada item com checkbox marcado (laranja)
  - Nome do item
  - Quantidade (se aplicável)
  - Layout limpo e organizado

**Informações da Loja:**
- **Card de Loja**
  - Ícone de loja
  - Nome da loja
  - Endereço completo
  - Botão "Ligar para Loja"
  - Ícone e texto laranja

**Botão "Ver no Mapa":**
- **Ação de Navegação**
  - Botão laranja destacado
  - Abre Google Maps/Waze com endereço
  - Ícone de mapa

#### Barra de Informações Inferior (`InfoBar`)
- **Informações de Rota**
  - Tempo estimado (ex: "15 min")
  - Endereço resumido
  - Distância (ex: "5.0 km")
  - Horário atual
  - Botão para abrir navegação

#### Botão Deslizante (`SlideButton`)
- **Ação Principal**
  - "Deslize para Aceitar Entrega" (se status = pronto)
  - "Deslize Após Retirada" (se status = saiu_entrega)
  - Animação de deslize
  - Ícone de check
  - Feedback visual ao completar

#### Funcionalidades Adicionais
- **Atualização de Status**
  - Mudança de status da entrega
  - Sincronização com backend
  - Feedback de sucesso/erro
  - Confirmação antes de mudanças críticas
  - Histórico de mudanças de status

- **Navegação GPS**
  - Integração com apps de navegação (Google Maps, Waze)
  - Abertura automática com coordenadas
  - Modo navegação em tela cheia
  - Navegação por voz
  - Rotas alternativas

- **Comunicação**
  - Ligação rápida para cliente
  - Ligação rápida para loja
  - Envio de SMS (opcional)
  - Compartilhar localização (opcional)
  - Histórico de chamadas (se permitido)

- **Documentação e Evidências**
  - Tirar foto da entrega (opcional)
  - Assinatura do cliente (opcional)
  - Comprovante de entrega
  - QR Code de confirmação (se aplicável)

- **Problemas e Suporte**
  - Botão "Reportar Problema" sempre visível
  - Categorias de problemas pré-definidas
  - Upload de foto do problema
  - Chat rápido com suporte

---

### 3.3 Tela Pré-Entrega (`PreEntregaScreen`)

**Descrição:** Checklist antes de iniciar uma entrega.

**Funcionalidades:**

#### Header
- **Título "Antes de Começar"**
- **Subtítulo** com instruções

#### Checklist Interativo
- **Cards de Checklist**
  - "Telefone Carregado" - verificar bateria
  - "Combustível Suficiente" - verificar tanque
  - "Dinheiro para Troco" - ter troco disponível
  - "Bolsa Térmica" - manter alimento quente

- **Interação**
  - Toque no card para marcar/desmarcar
  - Mudança visual ao marcar (cor de fundo)
  - Ícone de check quando marcado
  - Animação de transição

#### Botão de Continuar
- **Estado Desabilitado**
  - Quando nem todos os itens estão marcados
  - Texto "Complete o checklist"

- **Estado Habilitado**
  - Quando todos os itens estão marcados
  - Texto "Continuar"
  - Cor verde
  - Navegação para próxima tela

---

### 3.4 Modal de Nova Corrida (`NovaCorridaModal`)

**Melhorias Adicionais:**
- **Animações Profissionais**
  - Entrada suave com spring animation
  - Feedback háptico ao toque
  - Transições fluidas

- **Acessibilidade**
  - Anúncio para leitores de tela
  - Navegação por teclado
  - Suporte a gestos

- **Tratamento de Erros**
  - Timeout de aceitação
  - Tratamento de entrega já aceita
  - Tratamento de conexão perdida

### 3.5 Tela de Problemas na Entrega (`ProblemaEntregaScreen`)

**Descrição:** Tela para reportar problemas durante a entrega.

**Funcionalidades:**

#### Categorias de Problemas
- **Problemas Pré-definidos**
  - Cliente não encontrado
  - Endereço incorreto
  - Cliente recusou o pedido
  - Problema com pagamento
  - Pedido danificado
  - Outro problema

#### Formulário de Relato
- **Campos Obrigatórios**
  - Seleção de categoria
  - Descrição do problema
  - Foto do problema (opcional mas recomendado)

- **Campos Opcionais**
  - Observações adicionais
  - Contato com cliente tentado
  - Tentativas de resolução

#### Ações
- **Botão "Enviar Relato"**
  - Envia notificação para loja
  - Atualiza status da entrega
  - Aguarda instruções

- **Botão "Cancelar Entrega"**
  - Apenas se autorizado
  - Confirmação múltipla
  - Motivo obrigatório

---

**Descrição:** Modal exibido quando uma nova entrega é atribuída ao motoboy.

**Funcionalidades:**

#### Apresentação
- **Animação de Entrada**
  - Deslize de baixo para cima
  - Fade in do overlay
  - Animação suave e profissional

#### Header
- **Valor Total**
  - Valor da entrega em destaque grande
  - Formatação monetária
  - Cor preta/escura

- **Badge de Valor por KM**
  - Cálculo automático (valor / distância)
  - Badge amarelo claro
  - Texto "R$ X por km"

- **Subtítulo**
  - "Nova entrega disponível"

#### Informações de Distância e Paradas
- **Distância Total**
  - Ícone de bandeira
  - Distância em km
  - Formato: "X.XX Km"

- **Número de Paradas**
  - Ícone de marcador
  - "1 parada" ou "2 paradas" (se tem retorno)

#### Rota Completa
- **Origem (Loja)**
  - Ícone verde de loja
  - Nome da loja
  - Endereço completo

- **Paradas Intermediárias** (se aplicável)
  - Ícone amarelo de marcador
  - Label "1º parada" / "2º parada"
  - Endereço

- **Destino (Cliente)**
  - Ícone amarelo de marcador
  - Endereço do cliente

- **Retorno** (se aplicável)
  - Ícone verde de bandeira
  - Label "Retorno"
  - Endereço da loja novamente

- **Linhas Conectando**
  - Linhas verticais conectando os pontos
  - Visualização clara da rota

#### Contador Regressivo
- **Círculo com Ícone**
  - Ícone de moto no centro
  - Borda colorida
  - Animação (opcional)

- **Tempo Restante**
  - Número grande (ex: 20s)
  - Contagem regressiva
  - Atualização em tempo real

#### Botões de Ação
- **Botão "Recusar"**
  - Ícone de X vermelho
  - Texto "Recusar"
  - Fundo vermelho claro
  - Ação: fecha modal e recusa entrega

- **Botão "Aceitar"**
  - Ícone de check verde
  - Texto "Aceitar"
  - Fundo verde claro
  - Ação: aceita entrega e fecha modal

#### Funcionalidades Adicionais
- **Overlay Escuro**
  - Fundo semi-transparente
  - Toque fora fecha modal (opcional)

- **Scroll**
  - Conteúdo scrollável se muito longo
  - Indicador de scroll

---

## 4. Escalas de Serviço

### 4.1 Lista de Escalas (`EscalasScreen`)

**Descrição:** Tela para visualizar e gerenciar escalas de serviço.

**Funcionalidades:**

#### Header
- **Título "Escalas"**
- **Subtítulo** com contador de escalas

#### Filtros/Tabs
- **Abas de Navegação**
  - "Disponíveis" - escalas abertas para aceitar
  - "Minhas Escalas" - escalas aceitas pelo motoboy
  - "Notificações" - notificações de escala recebidas
  - Estado ativo destacado

#### Lista de Escalas Disponíveis

**Card de Escala Disponível:**
- **Informações da Loja**
  - Nome da loja
  - Endereço da loja
  - Ícone de loja

- **Data e Horário**
  - Data da escala (formato: "DD/MM/YYYY")
  - Horário de início e fim (ex: "08:00 - 18:00")
  - Ícone de calendário/relógio

- **Informações de Vaga**
  - Total de vagas
  - Vagas preenchidas
  - Vagas disponíveis
  - Badge visual de disponibilidade

- **Valor da Diária**
  - Valor em destaque (se aplicável)
  - Formatação monetária
  - Badge "Diária: R$ X"

- **Distância até a Loja**
  - Distância calculada
  - Formato: "X.X km"
  - Ícone de distância

- **Ações**
  - Botão "Ver Detalhes"
  - Botão "Aceitar" (se notificado)

#### Lista de Minhas Escalas

**Card de Escala Aceita:**
- **Status Badge**
  - "Aceita" (aguardando início)
  - "Em Andamento" (escala ativa)
  - "Concluída" (finalizada)
  - "Cancelada"

- **Informações**
  - Loja, data, horário
  - Valor da diária
  - Entregas realizadas (se em andamento)

- **Ações**
  - "Ver Detalhes"
  - "Cancelar" (se ainda não iniciada)

#### Lista de Notificações

**Card de Notificação:**
- **Tipo de Notificação**
  - Badge "Nova Vaga"
  - Badge "Lembrete"
  - Badge "Cancelamento"
  - Badge "Substituição"

- **Informações**
  - Mensagem da notificação
  - Data/hora de envio
  - Tempo restante para resposta (se aplicável)

- **Ações**
  - "Aceitar" / "Recusar"
  - "Ver Detalhes"

#### Funcionalidades Adicionais
- **Pull to Refresh**
  - Atualização manual

- **Atualização em Tempo Real**
  - Escuta de novas notificações
  - Atualização automática

- **Estado Vazio**
  - Mensagem quando não há escalas
  - Sugestão de ação

---

### 4.2 Detalhes da Escala (`EscalaDetalhesScreen`)

**Descrição:** Tela detalhada de uma escala específica.

**Funcionalidades:**

#### Header
- **Título**
  - Nome da loja
  - Badge de status

- **Botão Voltar**

#### Informações da Escala
- **Data e Horário**
  - Data da escala
  - Horário de início
  - Horário de fim
  - Duração total

- **Informações da Loja**
  - Nome completo
  - Endereço completo
  - Telefone de contato
  - Botão "Ligar para Loja"

- **Informações de Vaga**
  - Total de vagas
  - Vagas preenchidas
  - Vagas disponíveis
  - Progresso visual (barra)

- **Valor da Diária**
  - Valor em destaque
  - Formatação monetária
  - Informações adicionais (se aplicável)

- **Distância**
  - Distância até a loja
  - Tempo estimado de deslocamento

#### Ações Disponíveis
- **Botão "Aceitar Escala"**
  - Se status = notificada
  - Botão verde destacado
  - Confirmação antes de aceitar

- **Botão "Recusar Escala"**
  - Se status = notificada
  - Botão vermelho
  - Modal para informar motivo (opcional)

- **Informações Adicionais**
  - Tempo limite para resposta
  - Contador regressivo (se aplicável)
  - Observações da escala

---

## 5. Jornadas de Trabalho

### 5.1 Lista de Jornadas (`JornadasScreen`)

**Descrição:** Tela para visualizar e gerenciar jornadas de trabalho.

**Funcionalidades:**

#### Header
- **Título "Jornadas"**
- **Botão "Nova Jornada"** (se não houver jornada ativa)

#### Filtros
- **Filtros de Período**
  - "Hoje"
  - "Esta Semana"
  - "Este Mês"
  - "Período Customizado"

- **Filtro de Status**
  - "Ativas"
  - "Finalizadas"
  - "Canceladas"
  - "Todas"

#### Jornada Ativa (Se Existir)
- **Card de Jornada Ativa**
  - Destaque visual (cor diferente)
  - Badge "EM ANDAMENTO"
  - Data e horário de início
  - Tempo decorrido (atualização em tempo real)
  - Entregas realizadas
  - Ganhos acumulados
  - KM percorridos
  - Botão "Finalizar Jornada"

#### Lista de Jornadas Históricas

**Card de Jornada:**
- **Data**
  - Data da jornada
  - Formato: "DD/MM/YYYY"

- **Horário**
  - Início e fim
  - Formato: "HH:mm - HH:mm"
  - Duração total

- **Estatísticas**
  - Total de entregas
  - Valor total ganho
  - Valor da diária (se aplicável)
  - Valor das corridas
  - KM percorridos

- **Status Badge**
  - "Finalizada" (verde)
  - "Cancelada" (vermelho)

- **Ações**
  - "Ver Detalhes"
  - "Exportar Relatório" (opcional)

#### Funcionalidades Adicionais
- **Pull to Refresh**
- **Busca**
  - Por data
  - Por loja
- **Ordenação**
  - Por data (mais recente primeiro)
  - Por valor ganho
  - Por número de entregas

---

### 5.2 Detalhes da Jornada (`JornadaDetalhesScreen`)

**Descrição:** Tela detalhada de uma jornada específica.

**Funcionalidades:**

#### Header
- **Data da Jornada**
- **Status Badge**

#### Resumo da Jornada
- **Tempo Trabalhado**
  - Horas e minutos
  - Formato: "Xh Ym"

- **Total de Entregas**
  - Número de entregas realizadas
  - Lista de entregas (opcional)

- **Ganhos Detalhados**
  - Valor total
  - Valor da diária
  - Valor das corridas
  - Comissões
  - Descontos (se houver)
  - Total líquido

- **KM Percorridos**
  - Distância total
  - Gráfico de rota (opcional)

#### Lista de Entregas da Jornada
- **Cards de Entrega**
  - Número do pedido
  - Endereço de entrega
  - Valor da entrega
  - Horário de entrega
  - Status

#### Ações
- **Botão "Finalizar Jornada"** (se ativa)
- **Botão "Exportar Relatório"**
- **Botão "Compartilhar"**

---

### 5.3 Modal Iniciar Jornada (`IniciarJornadaModal`)

**Descrição:** Modal para iniciar uma nova jornada de trabalho.

**Funcionalidades:**

- **Seleção de Loja**
  - Dropdown/Lista de lojas disponíveis
  - Campo de busca (se muitas lojas)

- **Data e Horário**
  - Data preenchida automaticamente (hoje)
  - Horário de início preenchido automaticamente (agora)
  - Campos editáveis (opcional)

- **Observações**
  - Campo de texto opcional
  - Placeholder "Observações (opcional)"

- **Botões**
  - "Cancelar" - fecha modal
  - "Iniciar Jornada" - confirma e cria jornada

---

## 6. Navegação GPS e Mapas

### 6.1 Tela de Navegação GPS (`NavegacaoGPSScreen`)

**Descrição:** Tela de navegação em tempo real durante uma entrega.

**Funcionalidades:**

#### Mapa em Tela Cheia
- **Visualização da Rota**
  - Mapa ocupando toda a tela
  - Rota traçada (linha laranja)
  - Marcador de origem (loja)
  - Marcador de destino (cliente)
  - Posição atual do motoboy (marcador animado)

- **Atualização em Tempo Real**
  - Movimento do marcador conforme deslocamento
  - Atualização da rota se houver desvio
  - Zoom automático para manter rota visível

#### Barra Superior de Navegação
- **Instruções de Navegação**
  - "Head west" / "Vire à esquerda", etc.
  - Ícone de seta indicando direção
  - Nome da rua atual

- **Controles**
  - Botão de busca
  - Botão de áudio (ativar/desativar voz)

#### Barra Inferior de Informações
- **Tempo Estimado**
  - Tempo restante até destino
  - Formato: "15 min"
  - Ícone de relógio

- **Endereço de Destino**
  - Nome da rua
  - Número (se disponível)

- **Distância Restante**
  - Distância em km
  - Formato: "5.0 km"

- **Horário Estimado de Chegada**
  - Horário calculado
  - Formato: "3:00 PM"

#### Botões de Ação Rápida
- **"Chegou na Loja"**
  - Se ainda não chegou na loja
  - Atualiza status

- **"Saiu para Entrega"**
  - Se está na loja
  - Inicia navegação para cliente

- **"Chegou no Destino"**
  - Se está próximo do destino
  - Atualiza status

- **"Entregue"**
  - Quando chegou no destino
  - Finaliza entrega

#### Funcionalidades Adicionais
- **Recalcular Rota**
  - Botão para recalcular
  - Útil em caso de desvio

- **Rotas Alternativas**
  - Mostrar outras opções de rota
  - Comparação de tempo/distância

- **Modo Economia de Bateria**
  - Reduzir atualizações do mapa
  - Manter apenas navegação essencial

---

## 7. Perfil e Configurações

### 7.1 Tela de Perfil (`PerfilScreen`)

**Descrição:** Tela com informações do perfil do motoboy e configurações.

**Funcionalidades:**

#### Header do Perfil
- **Foto/Avatar**
  - Foto do motoboy (ou ícone padrão)
  - Botão para alterar foto
  - Círculo com borda

- **Informações Básicas**
  - Nome completo
  - CPF (parcialmente oculto)
  - Telefone
  - E-mail

- **Status**
  - Badge de status da conta
  - "Ativo" / "Inativo" / "Suspenso"

#### Seções do Perfil

**Dados Pessoais:**
- **Edição de Informações**
  - Nome (editável)
  - Telefone (editável)
  - E-mail (editável)
  - Endereço (editável)

**Dados do Veículo:**
- **Informações do Veículo**
  - Tipo (moto, bicicleta, etc.)
  - Marca
  - Modelo
  - Placa
  - Cor
  - Botão "Editar"

**Documentos:**
- **Lista de Documentos**
  - CNH (com status de verificação)
  - CPF (com status de verificação)
  - Comprovante de Residência
  - Botão para visualizar/baixar
  - Botão para fazer upload

**Dados Bancários:**
- **Informações Bancárias**
  - Banco
  - Agência
  - Conta
  - Tipo de conta
  - Chave PIX
  - Botão "Editar"

**Contato de Emergência:**
- **Informações**
  - Nome do contato
  - Telefone
  - Relacionamento
  - Botão "Editar"

#### Estatísticas de Desempenho
- **Cards de Estatísticas**
  - Total de entregas realizadas
  - Taxa de sucesso (%)
  - Tempo médio de entrega
  - Avaliação média (com estrelas)
  - KM total percorridos
  - Ganhos totais (período selecionável)

- **Gráficos** (opcional)
  - Gráfico de entregas ao longo do tempo
  - Gráfico de ganhos
  - Distribuição de avaliações

#### Histórico de Entregas
- **Link "Ver Histórico Completo"**
  - Navegação para lista de entregas
  - Filtro aplicado para histórico

#### Configurações
- **Link "Configurações"**
  - Navegação para tela de configurações

#### Ações
- **Botão "Alterar Senha"**
  - Navegação para tela de alteração
  - Validação de senha atual
  - Confirmação de nova senha

- **Botão "Sair da Conta"**
  - Confirmação antes de sair
  - Limpeza de dados locais
  - Opção de manter dados em cache (opcional)

- **Botão "Exportar Dados"**
  - Exportar todos os dados pessoais
  - Formato JSON/PDF
  - Compartilhamento

- **Botão "Excluir Conta"**
  - Confirmação múltipla
  - Período de carência (opcional)
  - Exportação de dados antes de excluir

---

### 7.2 Tela de Configurações (`ConfiguracoesScreen`)

**Descrição:** Tela com todas as configurações do aplicativo.

**Funcionalidades:**

#### Configurações Gerais
- **Idioma**
  - Seletor de idioma
  - Português (padrão)
  - Inglês (opcional)

- **Tema**
  - Toggle "Modo Escuro" / "Modo Claro"
  - Preview do tema

- **Unidades de Medida**
  - "Quilômetros" / "Milhas"
  - Radio buttons

- **Formato de Data/Hora**
  - "DD/MM/YYYY" / "MM/DD/YYYY"
  - "24h" / "12h (AM/PM)"

- **Tamanho da Fonte**
  - Slider para ajustar tamanho
  - Preview do texto

#### Configurações de Entrega
- **Raio Máximo de Aceitação**
  - Slider para definir raio (km)
  - Valor atual exibido

- **Preferências de Tipo de Entrega**
  - Checkboxes para tipos preferidos
  - "Entregas próximas"
  - "Entregas com retorno"
  - "Entregas de alto valor"

- **Horários de Disponibilidade**
  - Calendário semanal
  - Seleção de dias e horários
  - Múltiplos períodos por dia

- **Modo Automático de Aceite**
  - Toggle on/off
  - Configurações adicionais se ativado
  - Raio máximo para aceite automático

- **Notificações de Novas Entregas**
  - Toggle on/off
  - Som personalizado
  - Vibração

#### Configurações de GPS
- **Intervalo de Atualização**
  - Seletor: "15s", "30s", "60s", "2min"
  - Descrição do impacto na bateria

- **Modo Economia de Bateria**
  - Toggle on/off
  - Descrição do modo

- **Usar Apenas WiFi**
  - Toggle on/off
  - Aviso sobre precisão

- **Modo Offline**
  - Toggle on/off
  - Informações sobre mapas offline

- **Precisão da Localização**
  - "Alta" / "Média" / "Baixa"
  - Descrição de cada opção

#### Configurações de Notificações
- **Tipos de Notificação**
  - Toggle para cada tipo:
    - Novas entregas
    - Novas escalas
    - Lembretes
    - Mensagens da loja
    - Cancelamentos
    - Avisos do sistema

- **Horários de Silenciamento**
  - Configurar horários
  - "Não perturbe" durante sono

- **Som e Vibração**
  - Seleção de som
  - Toggle de vibração
  - Preview do som

- **Notificações Silenciosas**
  - Toggle (apenas badge, sem som)

#### Privacidade e Segurança
- **Gerenciar Permissões**
  - Lista de permissões
  - Status de cada permissão
  - Link para configurações do sistema

- **Sessões Ativas**
  - Lista de dispositivos conectados
  - Opção de desconectar dispositivos

- **Logout Remoto**
  - Botão para sair de todos os dispositivos

- **Alterar Senha**
  - Link para tela de alteração

- **Autenticação de Dois Fatores (2FA)**
  - Toggle para ativar/desativar
  - Configuração de 2FA

#### Sobre o Aplicativo
- **Versão do App**
  - Número da versão
  - Data de atualização

- **Termos de Uso**
  - Link para visualizar

- **Política de Privacidade**
  - Link para visualizar

- **Contato com Suporte**
  - E-mail de suporte
  - Telefone de suporte
  - Botão "Enviar Mensagem"

- **Avaliar App**
  - Link para loja de aplicativos
  - Feedback de avaliação

- **Atualizações**
  - Verificar atualizações
  - Notificações de novas versões
  - Changelog

- **Limpar Cache**
  - Botão para limpar cache
  - Informação de espaço liberado
  - Confirmação antes de limpar

- **Resetar Configurações**
  - Restaurar configurações padrão
  - Confirmação múltipla
  - Backup automático antes de resetar

---

## 8. Ganhos e Financeiro

### 8.1 Tela de Extrato de Ganhos (`ExtratoGanhosScreen`)

**Descrição:** Tela para visualizar ganhos e extrato financeiro.

**Funcionalidades:**

#### Header
- **Título "Ganhos"**
- **Seletor de Período**
  - "Hoje"
  - "Esta Semana"
  - "Este Mês"
  - "Mês Anterior"
  - "Período Customizado"

#### Resumo do Período
- **Card de Total**
  - Valor total ganho (em destaque)
  - Formatação monetária grande
  - Comparação com período anterior (ex: "+12% vs mês anterior")

- **Breakdown de Ganhos**
  - Valor de entregas
  - Valor de diárias (escalas)
  - Comissões
  - Bônus (se aplicável)
  - Descontos (se houver)
  - Total líquido

#### Gráficos (Opcional)
- **Gráfico de Ganhos ao Longo do Tempo**
  - Linha ou barras
  - Período selecionável
  - Zoom e interação

- **Gráfico de Distribuição**
  - Por tipo (entregas vs escalas)
  - Por dia da semana
  - Por loja

#### Lista Detalhada
- **Lista de Transações**
  - Data e horário
  - Tipo (entrega, diária, etc.)
  - Valor
  - Status (pago, pendente)
  - Número do pedido (se entrega)

- **Filtros**
  - Por tipo
  - Por status
  - Por valor (mínimo/máximo)

#### Ações
- **Botão "Exportar Relatório"**
  - Opções: PDF, Excel
  - Compartilhamento

- **Botão "Compartilhar"**
  - Compartilhar extrato

---

### 8.2 Tela de Histórico de Pagamentos (`HistoricoPagamentosScreen`)

**Descrição:** Tela com histórico de pagamentos recebidos.

**Funcionalidades:**

#### Header
- **Título "Pagamentos"**
- **Filtros de Período**

#### Lista de Pagamentos
- **Card de Pagamento**
  - Data do pagamento
  - Valor pago
  - Período de referência
  - Status (pago, pendente)
  - Método de pagamento
  - Comprovante (se disponível)

- **Informações Adicionais**
  - Data prevista vs data efetiva
  - Detalhamento do pagamento
  - Link para comprovante

#### Filtros
- **Por Status**
  - "Pagos"
  - "Pendentes"
  - "Todos"

- **Por Período**
  - Seleção de data inicial e final

#### Ações
- **Visualizar Comprovante**
- **Exportar Lista**
- **Compartilhar**

---

### 8.3 Tela de Relatórios (`RelatoriosScreen`)

**Descrição:** Tela com relatórios e gráficos de performance.

**Funcionalidades:**

#### Seleção de Período
- **Período Padrão**
  - "Últimos 7 dias"
  - "Últimos 30 dias"
  - "Últimos 3 meses"
  - "Este ano"
  - "Período Customizado"

#### Gráficos de Performance

**Gráfico de Entregas:**
- Entregas por dia/semana/mês
- Linha ou barras
- Comparação com períodos anteriores

**Gráfico de Ganhos:**
- Ganhos ao longo do tempo
- Tendência
- Projeção (opcional)

**Gráfico de Tempo Médio:**
- Tempo médio de entrega
- Evolução ao longo do tempo
- Meta vs realizado

**Gráfico de KM Percorridos:**
- Distância percorrida por período
- Comparação entre períodos

#### Métricas Resumidas
- **Cards de Métricas**
  - Total de entregas
  - Taxa de sucesso
  - Tempo médio
  - Ganho médio por entrega
  - KM médio por entrega

#### Exportação
- **Botão "Exportar Relatório"**
  - Formato PDF
  - Formato Excel
  - Opções de compartilhamento

---

## 9. Comunicação

### 9.1 Tela de Chat com Loja (`ChatLojScreen`)

**Descrição:** Tela de mensagens diretas com a loja.

**Funcionalidades:**

#### Header
- **Nome da Loja**
- **Status "Online" / "Offline"**
- **Avatar da Loja**

#### Área de Mensagens
- **Lista de Conversas**
  - Cards de conversa
  - Última mensagem
  - Horário da última mensagem
  - Indicador de não lida

#### Tela de Conversa
- **Histórico de Mensagens**
  - Bolhas de mensagem
  - Mensagens do motoboy (direita, cor laranja)
  - Mensagens da loja (esquerda, cor cinza)
  - Horário de cada mensagem
  - Indicador de lida/não lida

- **Input de Mensagem**
  - Campo de texto
  - Botão de enviar
  - Botão de anexar foto (opcional)

- **Envio de Fotos** (opcional)
  - Seleção de foto da galeria
  - Preview antes de enviar
  - Upload e envio

#### Funcionalidades Adicionais
- **Notificações**
  - Notificação de nova mensagem
  - Badge com contador

- **Atualização em Tempo Real**
  - Mensagens aparecem instantaneamente
  - Via Supabase Realtime

---

## 10. Avaliações e Feedback

### 10.1 Tela de Avaliações (`AvaliacoesScreen`)

**Descrição:** Tela para visualizar avaliações recebidas.

**Funcionalidades:**

#### Header
- **Título "Avaliações"**
- **Avaliação Média**
  - Nota grande (ex: 4.8)
  - Estrelas visuais
  - Total de avaliações

#### Gráfico de Distribuição
- **Gráfico de Barras**
  - Distribuição de notas (1 a 5 estrelas)
  - Quantidade por nota
  - Visualização clara

#### Lista de Avaliações
- **Card de Avaliação**
  - Nome do cliente (ou "Cliente Anônimo")
  - Data da avaliação
  - Nota (estrelas)
  - Comentário (se houver)
  - Número do pedido relacionado

#### Filtros
- **Por Período**
  - "Últimos 7 dias"
  - "Últimos 30 dias"
  - "Este ano"
  - "Todos"

- **Por Nota**
  - Filtrar por estrelas (1 a 5)

#### Estatísticas
- **Cards de Estatísticas**
  - Total de avaliações
  - Média geral
  - Percentual de 5 estrelas
  - Tendência (melhorando/piorando)

---

### 10.2 Tela de Feedback/Suporte (`FeedbackScreen`)

**Descrição:** Tela para enviar feedback e reportar problemas.

**Funcionalidades:**

#### Tipos de Feedback
- **Reportar Problema Técnico**
  - Campo de descrição
  - Seleção de categoria
  - Anexar screenshot (opcional)
  - Enviar logs (opcional)

- **Sugestão de Melhoria**
  - Campo de descrição
  - Categoria da sugestão

- **Reportar Problema com Entrega**
  - Seleção de pedido relacionado
  - Descrição do problema
  - Anexar foto (opcional)

- **Contato com Suporte**
  - Campo de mensagem
  - Prioridade (baixa/média/alta)
  - Anexos (opcional)

#### Formulário
- **Campos**
  - Assunto
  - Descrição detalhada
  - Categoria
  - Prioridade
  - Anexos

- **Botão "Enviar"**
  - Validação antes de enviar
  - Feedback de sucesso
  - Número de ticket (se aplicável)

#### Histórico de Tickets
- **Lista de Tickets Enviados**
  - Status (aberto, em andamento, resolvido)
  - Data de abertura
  - Resposta do suporte (se houver)

---

## 11. Notificações

### 11.1 Tela de Notificações (`NotificacoesScreen`)

**Descrição:** Tela centralizada com todas as notificações.

**Funcionalidades:**

#### Header
- **Título "Notificações"**
- **Botão "Marcar Todas como Lidas"**

#### Filtros
- **Por Tipo**
  - "Todas"
  - "Entregas"
  - "Escalas"
  - "Sistema"
  - "Mensagens"

#### Lista de Notificações
- **Card de Notificação**
  - Ícone do tipo de notificação
  - Título da notificação
  - Mensagem/descrição
  - Data e horário
  - Indicador de não lida (ponto azul)
  - Badge de prioridade (se aplicável)

- **Ações Rápidas**
  - Swipe para marcar como lida
  - Toque para abrir detalhes
  - Ação direta (se aplicável)

#### Tipos de Notificação
- **Nova Entrega Disponível**
  - Ícone de pacote
  - Informações resumidas
  - Botão "Ver Detalhes"

- **Nova Escala Disponível**
  - Ícone de calendário
  - Informações da escala
  - Botão "Aceitar" / "Recusar"

- **Lembrete de Escala**
  - Ícone de relógio
  - Tempo restante
  - Ação rápida

- **Mudança de Status**
  - Ícone de atualização
  - Status anterior → novo status
  - Link para pedido

- **Cancelamento**
  - Ícone de alerta
  - Motivo do cancelamento
  - Ações disponíveis

- **Mensagem da Loja**
  - Ícone de mensagem
  - Preview da mensagem
  - Link para chat

- **Avisos do Sistema**
  - Ícone de informação
  - Mensagem do sistema
  - Link para mais informações

#### Funcionalidades Adicionais
- **Agrupamento**
  - Por data (hoje, ontem, esta semana)
  - Por tipo

- **Busca**
  - Campo de busca
  - Filtro em tempo real

- **Configurações**
  - Link para configurações de notificação

---

## 12. Funcionalidades Avançadas

### 12.1 Tela de Otimização de Rotas (`OtimizarRotasScreen`)

**Descrição:** Tela para otimizar múltiplas entregas e calcular melhor rota.

**Funcionalidades:**

#### Seleção de Entregas
- **Lista de Entregas Pendentes**
  - Checkboxes para selecionar entregas
  - Informações resumidas (endereço, valor, distância)
  - Ordenação manual (arrastar e soltar)

#### Algoritmo de Otimização
- **Cálculo de Rota Otimizada**
  - Algoritmo de menor distância
  - Consideração de trânsito em tempo real
  - Tempo estimado total
  - Distância total estimada
  - Economia de combustível

#### Visualização da Rota
- **Mapa com Rota Otimizada**
  - Todas as paradas marcadas
  - Linha conectando todas as paradas
  - Ordem numérica das paradas
  - Tempo estimado entre paradas

#### Informações da Rota
- **Resumo da Rota Otimizada**
  - Total de paradas
  - Distância total
  - Tempo total estimado
  - Valor total das entregas
  - Economia estimada vs rota não otimizada

#### Ações
- **Botão "Aceitar Rota Otimizada"**
  - Aceita todas as entregas selecionadas
  - Inicia navegação na ordem otimizada

- **Botão "Ajustar Manualmente"**
  - Permite reordenar entregas manualmente
  - Recalcula rota com nova ordem

---

### 12.2 Tela de Histórico de Localização (`HistoricoLocalizacaoScreen`)

**Descrição:** Tela para visualizar histórico de localização e rotas percorridas.

**Funcionalidades:**

#### Mapa com Histórico
- **Visualização de Rotas**
  - Linhas mostrando rotas percorridas
  - Marcadores de pontos importantes
  - Timeline de deslocamento
  - Cores diferentes por dia/período

#### Filtros
- **Filtros de Período**
  - "Hoje"
  - "Esta Semana"
  - "Este Mês"
  - "Período Customizado"

#### Estatísticas
- **Estatísticas de Deslocamento**
  - Total de KM percorridos
  - Tempo total em movimento
  - Velocidade média
  - Paradas realizadas
  - Área de cobertura

#### Exportação
- **Exportar Dados**
  - Exportar rota em formato GPX
  - Compartilhar rota
  - Gerar relatório de deslocamento

---

### 12.3 Tela de Metas e Conquistas (`MetasConquistasScreen`)

**Descrição:** Tela de gamificação com metas e conquistas.

**Funcionalidades:**

#### Metas do Dia/Semana/Mês
- **Cards de Metas**
  - Meta de entregas
  - Meta de ganhos
  - Meta de KM
  - Progresso visual (barra de progresso)
  - Recompensas ao atingir metas

#### Conquistas
- **Badges e Conquistas**
  - "Primeira Entrega"
  - "10 Entregas em um Dia"
  - "100 Entregas Totais"
  - "5 Estrelas por 30 Dias"
  - "Economia de Combustível"
  - Badges visuais e animados

#### Ranking
- **Ranking de Motoboys** (opcional)
  - Top entregadores do mês
  - Ranking por região
  - Comparação com média

---

### 12.4 Tela de Modo Carro (`ModoCarroScreen`)

**Descrição:** Interface simplificada para uso durante direção.

**Funcionalidades:**

#### Interface Simplificada
- **Elementos Grandes**
  - Botões grandes e fáceis de tocar
  - Informações essenciais apenas
  - Navegação por voz
  - Controles mínimos

#### Ações Rápidas
- **Botões de Ação**
  - "Chegou na Loja" (grande)
  - "Saiu para Entrega" (grande)
  - "Chegou no Destino" (grande)
  - "Entregue" (grande)
  - "Próxima Instrução" (voz)

#### Informações Essenciais
- **Display Simplificado**
  - Próxima ação
  - Distância restante
  - Tempo estimado
  - Endereço resumido

---

## 13. Acessibilidade e Inclusão

### 13.1 Recursos de Acessibilidade

**Funcionalidades:**

#### Leitores de Tela
- **Suporte Completo**
  - Labels descritivos em todos os elementos
  - Anúncios de mudanças de estado
  - Navegação lógica
  - Feedback de ações

#### Tamanho de Fonte
- **Ajuste de Fonte**
  - Slider para aumentar/diminuir fonte
  - Tamanhos: Pequeno, Médio, Grande, Extra Grande
  - Preview em tempo real
  - Persistência da preferência

#### Contraste
- **Modo Alto Contraste**
  - Toggle para ativar/desativar
  - Cores com maior contraste
  - Bordas mais visíveis
  - Texto mais legível

#### Navegação
- **Navegação por Teclado**
  - Suporte a teclado externo
  - Atalhos de teclado
  - Navegação sequencial

#### Gestos
- **Gestos Alternativos**
  - Suporte a gestos personalizados
  - Atalhos por gestos
  - Confirmação por gesto

---

## 14. Segurança e Privacidade

### 14.1 Tela de Segurança (`SegurancaScreen`)

**Descrição:** Tela para gerenciar segurança e privacidade.

**Funcionalidades:**

#### Autenticação
- **Autenticação de Dois Fatores (2FA)**
  - Ativar/desativar 2FA
  - Configuração via SMS ou app autenticador
  - Códigos de backup
  - Recuperação de acesso

#### Sessões Ativas
- **Gerenciamento de Dispositivos**
  - Lista de dispositivos conectados
  - Informações do dispositivo (nome, modelo, última atividade)
  - Opção de desconectar dispositivo
  - Desconectar todos os dispositivos

#### Logs de Segurança
- **Histórico de Atividades**
  - Tentativas de login
  - Mudanças de senha
  - Alterações de dados sensíveis
  - Acessos de novos dispositivos
  - Exportar logs

#### Privacidade
- **Configurações de Privacidade**
  - Compartilhar localização (on/off)
  - Compartilhar dados de performance (on/off)
  - Visibilidade no ranking (on/off)
  - Dados compartilhados com lojas

#### Backup e Recuperação
- **Backup de Dados**
  - Backup automático
  - Backup manual
  - Restaurar backup
  - Exportar todos os dados

---

## 15. Performance e Otimização

### 15.1 Otimizações de Performance

**Funcionalidades:**

#### Cache Inteligente
- **Sistema de Cache**
  - Cache de dados frequentes
  - Cache de imagens
  - Cache de mapas offline
  - Limpeza automática de cache antigo

#### Lazy Loading
- **Carregamento Sob Demanda**
  - Imagens carregadas sob demanda
  - Listas com paginação infinita
  - Componentes carregados quando necessário

#### Otimização de Bateria
- **Economia de Bateria**
  - Modo economia de bateria
  - Redução de atualizações de GPS
  - Diminuição de animações
  - Desativação de recursos não essenciais

#### Indicadores de Performance
- **Monitoramento**
  - Indicador de uso de dados
  - Indicador de uso de bateria
  - Tempo de resposta do servidor
  - Status de sincronização

---

## 📊 Resumo de Telas

### Telas de Autenticação (3)
1. `LoginScreen` - Login e autenticação
2. `RecuperarSenhaScreen` - Recuperação de senha
3. `RedefinirSenhaScreen` - Redefinição de senha

### Telas Principais (4)
4. `LoadingScreen` - Carregamento inicial
5. `DashboardScreen` - Dashboard principal
6. `MapaScreen` - Mapa e localização
7. `NotificacoesScreen` - Central de notificações

### Telas de Entregas (5)
8. `EntregasScreen` - Lista de entregas
9. `EntregasDetalhesScreen` - Detalhes da entrega
10. `PreEntregaScreen` - Checklist pré-entrega
11. `NavegacaoGPSScreen` - Navegação GPS em tempo real
12. `ProblemaEntregaScreen` - Reportar problema na entrega

### Telas de Escalas (2)
13. `EscalasScreen` - Lista de escalas
14. `EscalaDetalhesScreen` - Detalhes da escala

### Telas de Jornadas (3)
15. `JornadasScreen` - Lista de jornadas
16. `JornadaDetalhesScreen` - Detalhes da jornada
17. `IniciarJornadaModal` - Modal para iniciar jornada

### Telas de Perfil e Configurações (2)
18. `PerfilScreen` - Perfil do motoboy
19. `ConfiguracoesScreen` - Configurações do app

### Telas Financeiras (3)
20. `ExtratoGanhosScreen` - Extrato de ganhos
21. `HistoricoPagamentosScreen` - Histórico de pagamentos
22. `RelatoriosScreen` - Relatórios e gráficos

### Telas de Comunicação (1)
23. `ChatLojScreen` - Chat com loja

### Telas de Feedback (2)
24. `AvaliacoesScreen` - Avaliações recebidas
25. `FeedbackScreen` - Feedback e suporte

### Modais e Componentes (2)
26. `NovaCorridaModal` - Modal de nova entrega
27. `IniciarJornadaModal` - Modal de iniciar jornada

### Telas Avançadas (4)
28. `OtimizarRotasScreen` - Otimização de rotas múltiplas
29. `HistoricoLocalizacaoScreen` - Histórico de localização
30. `MetasConquistasScreen` - Metas e gamificação
31. `ModoCarroScreen` - Modo carro simplificado

### Telas de Segurança (1)
32. `SegurancaScreen` - Segurança e privacidade

---

## 🎯 Prioridades de Implementação

### Fase 1 - Essencial (MVP)
- LoginScreen
- LoadingScreen
- DashboardScreen
- MapaScreen
- EntregasScreen
- EntregasDetalhesScreen
- NovaCorridaModal
- PerfilScreen (básico)

### Fase 2 - Funcionalidades Core
- PreEntregaScreen
- NavegacaoGPSScreen
- EscalasScreen
- EscalaDetalhesScreen
- JornadasScreen
- ConfiguracoesScreen (básico)

### Fase 3 - Funcionalidades Avançadas
- ExtratoGanhosScreen
- RelatoriosScreen
- ChatLojScreen
- AvaliacoesScreen
- NotificacoesScreen

### Fase 4 - Polimento
- FeedbackScreen
- HistoricoPagamentosScreen
- RecuperarSenhaScreen
- RedefinirSenhaScreen
- Melhorias de UX/UI

---

## 📝 Notas de Implementação

### Componentes Reutilizáveis
- `GradientCard` - Card com gradiente e sombra
- `GlassCard` - Card com efeito glassmorphism
- `SlideButton` - Botão deslizante para ações
- `InfoBar` - Barra de informações inferior
- `ChecklistCard` - Card de checklist interativo
- `NovaCorridaModal` - Modal de nova corrida

### Navegação
- Bottom Tab Navigator para telas principais
- Stack Navigator para fluxos (entregas, escalas, etc.)
- Modal Navigator para modais

### Estado Global
- Zustand para gerenciamento de estado
- Store de autenticação
- Store de entregas (opcional)
- Store de configurações (opcional)

### Integrações
- Supabase para backend
- Google Maps para mapas
- React Native Geolocation para GPS
- Firebase/APNs para notificações push

---

## ✅ Checklist de Telas

### Autenticação
- [ ] LoginScreen
- [ ] RecuperarSenhaScreen
- [ ] RedefinirSenhaScreen
- [ ] LoadingScreen

### Principais
- [ ] DashboardScreen ✅
- [ ] MapaScreen ✅
- [ ] NotificacoesScreen

### Entregas
- [ ] EntregasScreen ✅
- [ ] EntregasDetalhesScreen ✅
- [ ] PreEntregaScreen ✅
- [ ] NavegacaoGPSScreen
- [ ] NovaCorridaModal ✅

### Escalas
- [ ] EscalasScreen ✅
- [ ] EscalaDetalhesScreen

### Jornadas
- [ ] JornadasScreen ✅
- [ ] JornadaDetalhesScreen
- [ ] IniciarJornadaModal

### Perfil
- [ ] PerfilScreen ✅
- [ ] ConfiguracoesScreen

### Financeiro
- [ ] ExtratoGanhosScreen
- [ ] HistoricoPagamentosScreen
- [ ] RelatoriosScreen

### Comunicação
- [ ] ChatLojScreen

### Feedback
- [ ] AvaliacoesScreen
- [ ] FeedbackScreen

---

**Total de Telas: 32 telas principais + modais**

---

## 🎨 Design System e Padrões

### Princípios de Design
- **Clareza:** Informações importantes sempre visíveis
- **Consistência:** Padrões visuais uniformes em todo o app
- **Feedback:** Resposta visual imediata a todas as ações
- **Eficiência:** Ações principais acessíveis em poucos toques
- **Acessibilidade:** Usável por todos, independente de habilidades

### Componentes Base
- **Botões:**
  - Primário: Fundo laranja, texto branco, padding 16px vertical
  - Secundário: Borda laranja, texto laranja, fundo transparente
  - Texto: Apenas texto laranja, sem fundo
  - Desabilitado: Opacidade 0.5, não interativo

- **Inputs:**
  - Borda sutil (1px, cor #E5E7EB)
  - Padding 16px
  - Border radius 12px
  - Focus: Borda laranja, sombra sutil
  - Erro: Borda vermelha, mensagem abaixo

- **Cards:**
  - Fundo branco
  - Border radius 16-20px
  - Sombra média
  - Padding 20-24px
  - Espaçamento entre cards: 16px

- **Badges:**
  - Border radius 12px
  - Padding horizontal 12px, vertical 6px
  - Font size 12-14px
  - Font weight 600

### Animações
- **Transições:**
  - Duração padrão: 200-300ms
  - Easing: ease-in-out
  - Spring animations para interações importantes

- **Feedback Háptico:**
  - Sucesso: HapticFeedbackType.impactLight
  - Erro: HapticFeedbackType.notificationError
  - Seleção: HapticFeedbackType.selection

### Estados Visuais
- **Loading:**
  - Spinner animado
  - Skeleton screens para conteúdo
  - Progress bars para ações longas

- **Erro:**
  - Banner vermelho no topo
  - Ícone de alerta
  - Mensagem clara e ação sugerida

- **Sucesso:**
  - Toast verde no bottom
  - Ícone de check
  - Auto-dismiss após 3s

- **Vazio:**
  - Ilustração ou ícone grande
  - Mensagem explicativa
  - Ação sugerida (botão)

---

### Cores Principais
- **Primária:** Laranja (#F97316) - ações principais, destaque
- **Sucesso:** Verde (#10B981) - confirmações, entregas concluídas
- **Alerta:** Amarelo (#F59E0B) - avisos, atenção necessária
- **Erro:** Vermelho (#EF4444) - erros, cancelamentos
- **Info:** Azul (#3B82F6) - informações, links
- **Neutro:** Cinza (#6B7280) - textos secundários

### Tipografia
- **Títulos:** Font weight 800, letter-spacing -0.5
- **Subtítulos:** Font weight 700, letter-spacing -0.3
- **Corpo:** Font weight 400-600, letter-spacing 0.2
- **Tamanhos:** 12px (pequeno), 14px (médio), 16px (normal), 20px+ (grande)

### Espaçamento
- **Padding padrão:** 24px
- **Padding reduzido:** 16px
- **Gap entre elementos:** 12-16px
- **Border radius:** 16px (cards), 28px (headers)

### Sombras
- **Leve:** opacity 0.05-0.1, radius 4-6
- **Média:** opacity 0.1-0.2, radius 8-10
- **Forte:** opacity 0.2-0.3, radius 12-20

---

## 🔄 Fluxos de Navegação

### Fluxo Principal
1. Loading → Login → Dashboard
2. Dashboard → Entregas → Detalhes → Navegação GPS
3. Dashboard → Escalas → Detalhes → Aceitar/Recusar
4. Dashboard → Jornadas → Detalhes → Iniciar/Finalizar

### Navegação por Abas
- **Tab 1:** Dashboard (Home)
- **Tab 2:** Entregas
- **Tab 3:** Escalas
- **Tab 4:** Jornadas
- **Tab 5:** Perfil

---

## 📱 Responsividade e Adaptação

### Diferentes Tamanhos de Tela
- **Telas Pequenas (< 360px):**
  - Cards mais compactos
  - Menos informações por linha
  - Botões menores mas tocáveis

- **Telas Médias (360-414px):**
  - Layout padrão
  - Espaçamento confortável

- **Telas Grandes (> 414px):**
  - Mais informações visíveis
  - Grids com mais colunas
  - Aproveitamento melhor do espaço

### Orientação
- **Portrait (Vertical):**
  - Layout padrão
  - Scroll vertical

- **Landscape (Horizontal):**
  - Adaptação de layout (opcional)
  - Modo carro ativado automaticamente

---

## 🧪 Testes e Qualidade

### Testes Necessários
- **Testes Unitários:**
  - Componentes isolados
  - Funções utilitárias
  - Lógica de negócio

- **Testes de Integração:**
  - Fluxos completos
  - Integração com APIs
  - Sincronização de dados

- **Testes E2E:**
  - Fluxos críticos do usuário
  - Aceitar entrega
  - Finalizar entrega
  - Aceitar escala

- **Testes de Acessibilidade:**
  - Leitores de tela
  - Contraste de cores
  - Navegação por teclado

- **Testes de Performance:**
  - Tempo de carregamento
  - Uso de memória
  - Uso de bateria
  - Uso de dados

---

## 📚 Documentação Adicional

### Documentos Relacionados
- `app_motoboy.md` - Especificação completa do aplicativo
- `API_DOCUMENTATION.md` - Documentação da API
- `DESIGN_SYSTEM.md` - Sistema de design completo
- `TESTING_GUIDE.md` - Guia de testes

### Glossário
- **Entrega:** Pedido que precisa ser entregue ao cliente
- **Escala:** Período de trabalho agendado em uma loja
- **Jornada:** Período de trabalho do motoboy (pode incluir múltiplas entregas)
- **Status:** Estado atual de uma entrega/escala/jornada
- **RLS:** Row Level Security (segurança a nível de linha no Supabase)

---

## ✅ Checklist de Qualidade

### Antes de Publicar
- [ ] Todas as telas implementadas (32 telas)
- [ ] Testes passando (unitários, integração, E2E)
- [ ] Acessibilidade verificada (WCAG AA)
- [ ] Performance otimizada (< 2s carregamento inicial)
- [ ] Segurança validada (autenticação, criptografia, RLS)
- [ ] Documentação completa
- [ ] Modo offline funcionando
- [ ] Notificações push configuradas (FCM/APNs)
- [ ] Analytics implementado
- [ ] Política de privacidade atualizada
- [ ] Termos de uso atualizados
- [ ] Suporte a múltiplos idiomas (se aplicável)
- [ ] Testes em diferentes dispositivos
- [ ] Testes em diferentes versões de OS
- [ ] Validação de fluxos críticos
- [ ] Backup e recuperação de dados
- [ ] Logs de erro configurados
- [ ] Monitoramento de performance
- [ ] Testes de carga (se aplicável)

### Checklist de UX
- [ ] Feedback visual em todas as ações
- [ ] Mensagens de erro claras e úteis
- [ ] Estados de loading apropriados
- [ ] Animações suaves e profissionais
- [ ] Navegação intuitiva
- [ ] Ações principais acessíveis em < 3 toques
- [ ] Confirmações para ações destrutivas
- [ ] Undo para ações importantes (quando possível)

### Checklist de Segurança
- [ ] Autenticação segura (JWT, refresh tokens)
- [ ] Dados sensíveis criptografados
- [ ] RLS configurado no Supabase
- [ ] Rate limiting implementado
- [ ] Validação de inputs no cliente e servidor
- [ ] Proteção contra XSS e SQL injection
- [ ] Logs de segurança
- [ ] 2FA disponível (opcional mas recomendado)

### Checklist de Performance
- [ ] Lazy loading implementado
- [ ] Cache inteligente configurado
- [ ] Imagens otimizadas
- [ ] Bundle size otimizado
- [ ] Redução de re-renderizações
- [ ] Debounce em buscas e inputs
- [ ] Paginação em listas longas
- [ ] Compressão de dados

---

Este documento serve como referência completa e refinada para o desenvolvimento de todas as telas do aplicativo do motoboy, garantindo que todas as funcionalidades sejam implementadas de forma organizada, profissional e com foco em experiência do usuário, segurança e performance.


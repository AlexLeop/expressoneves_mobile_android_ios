/**
 * Barrel exports para todas as telas
 * Facilita imports e mantém organização
 */

// Auth
export { default as LoginScreen } from './auth/LoginScreen';
export { default as RecuperarSenhaScreen } from './auth/RecuperarSenhaScreen';
export { default as RedefinirSenhaScreen } from './auth/RedefinirSenhaScreen';
export { default as LoadingScreen } from './auth/LoadingScreen';

// Main
export { default as DashboardScreen } from './main/DashboardScreen';
export { default as MapaScreen } from './main/MapaScreen';
export { default as NotificacoesScreen } from './main/NotificacoesScreen';

// Deliveries
export { default as EntregasScreen } from './deliveries/EntregasScreen';
export { default as EntregasDetalhesScreen } from './deliveries/EntregasDetalhesScreen';
export { default as PreEntregaScreen } from './deliveries/PreEntregaScreen';
export { default as NavegacaoGPSScreen } from './deliveries/NavegacaoGPSScreen';
export { default as ProblemaEntregaScreen } from './deliveries/ProblemaEntregaScreen';

// Schedules
export { default as EscalasScreen } from './schedules/EscalasScreen';
export { default as EscalaDetalhesScreen } from './schedules/EscalaDetalhesScreen';

// Journeys
export { default as JornadasScreen } from './journeys/JornadasScreen';
export { default as JornadaDetalhesScreen } from './journeys/JornadaDetalhesScreen';

// Profile
export { default as PerfilScreen } from './profile/PerfilScreen';
export { default as ConfiguracoesScreen } from './profile/ConfiguracoesScreen';
export { default as SegurancaScreen } from './profile/SegurancaScreen';

// Financial
export { default as ExtratoGanhosScreen } from './financial/ExtratoGanhosScreen';
export { default as HistoricoPagamentosScreen } from './financial/HistoricoPagamentosScreen';
export { default as RelatoriosScreen } from './financial/RelatoriosScreen';

// Communication
export { default as ChatLojScreen } from './communication/ChatLojScreen';

// Feedback
export { default as AvaliacoesScreen } from './feedback/AvaliacoesScreen';
export { default as FeedbackScreen } from './feedback/FeedbackScreen';


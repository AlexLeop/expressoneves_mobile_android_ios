/**
 * Tipos TypeScript compartilhados para o aplicativo
 */

export interface Motoboy {
  id: string;
  empresa_id: string | null;
  nome: string;
  cpf: string | null;
  cnh: string | null;
  telefone: string | null;
  email: string | null;
  endereco: {
    logradouro?: string;
    numero?: string;
    bairro?: string;
    cidade?: string;
    uf?: string;
    cep?: string;
    latitude?: number;
    longitude?: number;
  } | null;
  ativo: boolean;
  status: string | null;
  localizacao_atual: {
    latitude: number;
    longitude: number;
    timestamp: string;
  } | null;
  veiculo: {
    tipo?: string;
    marca?: string;
    modelo?: string;
    placa?: string;
    cor?: string;
  } | null;
  documentos: any;
  contato_emergencia: any;
  dados_bancarios: any;
  created_at: string;
  updated_at: string;
}

export interface Pedido {
  id: string;
  empresa_id: string | null;
  loja_id: string;
  numero_pedido: string;
  plataforma_pedido_id: string | null;
  origem: string;
  cliente: {
    nome: string;
    telefone: string;
    endereco: string;
    payment_type?: string;
    change?: number;
    valueReceive?: number;
  };
  itens: any[];
  valor_total: number;
  valor_frete: number;
  status: 'pendente' | 'confirmado' | 'preparando' | 'pronto' | 'saiu_entrega' | 'entregue' | 'cancelado';
  motoboy_id: string | null;
  entrega_id: string | null;
  distancia_km: number | null;
  distancia_calculada: number | null;
  taxa_entrega_calculada: number | null;
  tem_retorno: boolean | null;
  data_hora_pedido: string | null;
  data_hora_entrega: string | null;
  observacoes: string | null;
  dados_ifood: any;
  created_at: string;
  updated_at: string;
  loja?: {
    id: string;
    nome: string;
    endereco?: any;
    telefone?: string;
  };
}

export interface Entrega {
  id: string;
  empresa_id: string | null;
  pedido_id: string;
  motoboy_id: string;
  status: 'pendente' | 'coletada' | 'em_transito' | 'entregue' | 'cancelada' | 'devolvida';
  data_saida: string | null;
  data_entrega: string | null;
  valor_frete: number | null;
  observacoes: string | null;
  rota: any;
  localizacao_atual: any;
  created_at: string;
  updated_at: string;
}

export interface Jornada {
  id: string;
  empresa_id: string | null;
  motoboy_id: string;
  loja_id: string | null;
  data: string;
  hora_inicio: string | null;
  hora_fim: string | null;
  status: 'ativa' | 'finalizada' | 'cancelada';
  entregas_realizadas: number | null;
  valor_diaria: number | null;
  valor_corridas: number | null;
  valor_total: number | null;
  created_at: string;
  updated_at: string;
  loja?: {
    id: string;
    nome: string;
  };
}

export interface Escala {
  id: string;
  loja_id: string;
  empresa_id: string | null;
  data_escala: string;
  hora_inicio: string;
  hora_fim: string;
  total_vagas: number;
  vagas_preenchidas: number;
  status: 'aberta' | 'fechada' | 'cancelada' | 'em_andamento' | 'concluida';
  valor_diaria: number | null;
  observacoes: string | null;
  created_at: string;
  updated_at: string;
  loja?: {
    id: string;
    nome: string;
    endereco?: any;
  };
}

export interface VagaEscala {
  id: string;
  escala_id: string;
  motoboy_id: string | null;
  ordem_prioridade: number;
  status: 'disponivel' | 'notificada' | 'aceita' | 'recusada' | 'cancelada' | 'substituida';
  data_notificacao: string | null;
  data_resposta: string | null;
  data_aceite: string | null;
  distancia_km: number | null;
  score_prioridade: number | null;
  motivo_recusa: string | null;
  escala?: Escala;
}


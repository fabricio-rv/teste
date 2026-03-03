export type TicketStatus = "Aberto" | "EmAndamento" | "Resolvido" | "Fechado" | "Cancelado";

export interface TicketNota {
  id: string;
  autorId: string | null;
  autorNome?: string | null;
  conteudo: string;
  ehInterno: boolean;
  criadoEm: string;
  anexos?: TicketNotaAnexo[];
}

export interface TicketSolicitante {
  id: string | null;
  nomeCompleto: string | null;
  email: string | null;
}

export interface TicketResumo {
  id: string;
  codigoEmpresa: string | null;
  titulo: string;
  status: TicketStatus;
  criadoEm: string;
  atualizadoEm: string | null;
  fechadoEm: string | null;
  criadoPorUsuarioId?: string | null;
  solicitante?: TicketSolicitante | null;
  anexos?: TicketAnexo[];
}

export interface TicketDetalhe extends TicketResumo {
  descricao: string | null;
  mensagemIdOrigem?: string | null;
  notas: TicketNota[];
  anexos: TicketAnexo[];
}

export interface CreateTicketRequest {
  codigoEmpresa: string;
  titulo: string;
  descricao: string;
  mensagemIdOrigem?: string | null;
  anexos?: TicketAnexoUpload[];
}

export type UpdateTicketStatusRequest = {
  status: Exclude<TicketStatus, "Aberto">;
};

export interface AddTicketNotaRequest {
  conteudo: string;
  ehInterno: boolean;
  anexos?: TicketAnexoUpload[];
}

export interface TicketListParams {
  status?: TicketStatus | TicketStatus[];
  limite?: number;
}

export interface TicketFiltersState {
  status: TicketStatus[];
  solicitante: string;
  ticketTerm: string;
  periodo: {
    inicio: Date;
    fim: Date;
  };
}

export interface TicketAnexo {
  id: string;
  nomeArquivo: string;
  contentType: string;
  tamanhoBytes: number;
}

export interface TicketNotaAnexo {
  id: string;
  nomeArquivo: string;
  contentType: string;
  tamanhoBytes: number;
}

export interface TicketAnexoUpload {
  nomeArquivo: string;
  contentType: string;
  base64Conteudo: string;
}

export const TICKET_STATUS_ORDER: TicketStatus[] = [
  "Aberto",
  "EmAndamento",
  "Resolvido",
  "Fechado",
  "Cancelado",
];

export function isTicketStatus(value: string): value is TicketStatus {
  return TICKET_STATUS_ORDER.includes(value as TicketStatus);
}

export function toTicketResumoFromDetalhe(detail: TicketDetalhe): TicketResumo {
  const { notas, descricao: _descricao, mensagemIdOrigem: _origem, anexos, ...rest } = detail;
  return { ...rest, anexos };
}

export interface RequestTicketAnexo {
  nomeArquivo: string;
  contentType: string;
  base64Conteudo: string;
}

export interface RequestCriarTicket {
  titulo: string;
  descricao: string;
  mensagemIdOrigem?: number;
  anexos: RequestTicketAnexo[];
}

export interface RequestAdicionarAnexosTicket {
  anexos: RequestTicketAnexo[];
}

export interface ResponseTicketDetalhe {
  id: number;
  codigoEmpresa: string;
  titulo: string;
  descricao: string;
  status: string;
  criadoPorUsuarioId: number;
  criadoEm: string;
  atualizadoEm: string | null;
  fechadoEm: string | null;
  solicitante: {
    nomeCompleto?: string | null;
    email?: string | null;
  } | null;
  notas: unknown[];
  anexos: unknown[];
}

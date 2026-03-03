import type { HttpClient } from "@/domain/interfaces/HttpClient";
import type {
  RequestAdicionarAnexosTicket,
  RequestCriarTicket,
  TicketListParams,
} from "@/features/ticket/types/ticket";

export interface TicketListQuery {
  status?: string;
  limite?: number;
}

export class TicketRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async criarTicket(body: RequestCriarTicket) {
    return this.httpClient.request({
      method: "post",
      url: "/tickets/criar",
      data: body,
    });
  }

  public async adicionarAnexos(id: number, body: RequestAdicionarAnexosTicket) {
    return this.httpClient.request({
      method: "post",
      url: `/tickets/${id}/anexos`,
      data: body,
    });
  }

  public async listarTickets(params: TicketListParams | TicketListQuery) {
    const query: TicketListQuery = {
      limite: params.limite,
      status: Array.isArray(params.status) ? params.status.join(",") : params.status,
    };

    return this.httpClient.request({
      method: "get",
      url: "/tickets/listar",
      params: query,
    });
  }

  public async obterTicket(id: number) {
    return this.httpClient.request({
      method: "get",
      url: `/tickets/${id}`,
    });
  }

  public async atualizarStatus(id: number, status: number) {
    return this.httpClient.request({
      method: "post",
      url: `/tickets/${id}/status`,
      data: { status },
    });
  }

  public async adicionarNota(
    id: number,
    body: { conteudo: string; ehInterno: boolean; anexos: any[] },
  ) {
    return this.httpClient.request({
      method: "post",
      url: `/tickets/${id}/notas`,
      data: body,
    });
  }

  private getAuthToken(): string | null {
    try {
      const sessionData = localStorage.getItem("session-store");
      if (!sessionData) return null;
      const { state } = JSON.parse(sessionData);
      return state?.token ?? null;
    } catch {
      return null;
    }
  }

  private async downloadBlob(url: string): Promise<Blob> {
    const token = this.getAuthToken();
    const response = await fetch(`${import.meta.env.VITE_API_URL}/v1${url}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) throw new Error("Erro ao baixar arquivo.");
    return response.blob();
  }

  public async downloadAnexo(ticketId: number, anexoId: number): Promise<Blob> {
    return this.downloadBlob(`/tickets/${ticketId}/anexos/${anexoId}`);
  }

  public async downloadAnexoNota(ticketId: number, notaId: number, anexoId: number): Promise<Blob> {
    return this.downloadBlob(`/tickets/${ticketId}/notas/${notaId}/anexos/${anexoId}`);
  }
}

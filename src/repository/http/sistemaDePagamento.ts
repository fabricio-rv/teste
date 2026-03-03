import type { NotaFiscal } from "@/domain/entities/fiscal/notaFiscal";
import type { HttpClient } from "@/domain/interfaces/HttpClient";

// Interface para os parâmetros de pesquisa de notas fiscais
export interface ListarNotasParams {
  page?: number; // Número da página (padrão: 1)
  limit?: number; // Tamanho da página (padrão: 10)
  search?: string; // Filtro de pesquisa (padrão: vazio)
  startDate?: string; // Data inicial no formato "yyyy-MM-dd"
  endDate?: string; // Data final no formato "yyyy-MM-dd"
}

interface listarNotasFiscaisResponse {
  dados: NotaFiscal[];
  mensagem: string;
  total: number;
}

export class FiscalRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarNotasFiscais(params: ListarNotasParams) {
    return await this.httpClient.request<listarNotasFiscaisResponse>({
      method: "get",
      url: "/notas/lista_notas",
      params: params,
    });
  }
}

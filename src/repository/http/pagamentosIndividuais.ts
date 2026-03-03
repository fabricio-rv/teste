import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface PagamentoIndividualResponse {
  ativo: string;
  competencia: string;
  cnpj: string;
  mes: string;
  nomeMes: string;
  razaoSocial: string;
  status: string;
  tipoPagamento: string;
  valorPago: string;
}

export class PagamentoIndividualRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarPagamentoIndividual(cnpj: string) {
    return await this.httpClient.request<PagamentoIndividualResponse[]>({
      method: "get",
      url: "/empresas/assinaturas-ano",
      params: {
        cnpj: cnpj,
      },
    });
  }
}

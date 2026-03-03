import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface SolicitacaoExclusao {
  id: number;
  idUsuario: number;
  motivo: string;
  email: string;
  contato: string;
  dataSolicitacaoExclusao: string;
}

export interface ListarSolicitacaoExclusaoParams {
  size: number;
  page: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}
interface IUseSolicitacaoExclusaoListServiceResponse {
  data: SolicitacaoExclusao[];
  totalData: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export class SolicitacaoExclusaoRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarSolicitacaoExclusao(props: ListarSolicitacaoExclusaoParams) {
    return await this.httpClient.request<IUseSolicitacaoExclusaoListServiceResponse>({
      method: "get",
      url: "/empresas/buscar",
      params: props,
    });
  }
}

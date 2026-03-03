import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface EmpresaAprovada {
  id: number;
  atividades: string;
  cnpj: string;
  dataSolicitacao: string;
  municipio: string;
  razaoSocial: string;
  tipoPagamento: string;
}

export interface ListarEmpresasParams {
  size: number;
  page: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

interface IUseEmpresaListServiceResponse {
  data: EmpresaAprovada[];
  totalData: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export class EmpresaAprovadasRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarEmpresas(props: ListarEmpresasParams) {
    return await this.httpClient.request<IUseEmpresaListServiceResponse>({
      method: "get",
      url: "/empresas/empresas/aprovadas",
      params: props,
    });
  }
}

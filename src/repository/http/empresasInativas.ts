import type { HttpClient } from "@/domain/interfaces/HttpClient";

// Interface para os dados da empresa
export interface EmpresaInativadas {
  id: number;
  atividades: string;
  cnpj: string;
  dataSolicitacao: string;
  municipio: string;
  razaoSocial: string;
}

// Interface para os parâmetros da listagem de empresas
export interface ListarEmpresasParams {
  size: number;
  page: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

// Interface para a resposta da listagem de empresas
interface IUseEmpresaListServiceResponse {
  data: EmpresaInativadas[];
  totalData: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export class EmpresaInativadasRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarEmpresas(props: ListarEmpresasParams) {
    return await this.httpClient.request<IUseEmpresaListServiceResponse>({
      method: "get",
      url: "/empresas/empresas/inativadas",
      params: props,
    });
  }
}

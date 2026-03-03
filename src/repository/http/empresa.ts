import type { HttpClient } from "@/domain/interfaces/HttpClient";

// Interface para os dados da empresa
export interface Empresa {
  id: number;
  idUsuario: number;
  nomeFantasia: string;
  razaoSocial: string;
  cnpj: string;
  imagemBase64: string;
  status: boolean;
  dataCadastro: string;
  telefone: string;
  area: string;
  email: string;
  capitalSocial: number;
  naturezaJuridica: number;
  statusSolicitacaoEmpresa: number;
  endereco: Endereco;
  atividades: Atividade[];
}

export interface Endereco {
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  logradouro: string;
  numero: string;
}

export interface Atividade {
  cod: string;
  descricao: string;
  servico: string;
  principal: boolean;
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
  data: Empresa[];
  totalData: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export class EmpresaRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarEmpresas(props: ListarEmpresasParams) {
    return await this.httpClient.request<IUseEmpresaListServiceResponse>({
      method: "get",
      url: "/empresas/buscar",
      params: props,
    });
  }
}

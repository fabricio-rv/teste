import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface UsuariosLeads {
  id: number;
  nome: string;
  dataRastreio: string;
  tela: string;
  contato: string;
  email: string;
  cidade: string;
  estado: string;
}

interface IUsuariosLeadsResponse {
  data: UsuariosLeads[];
  totalData: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface ListarLeadsParams {
  size: number;
  page: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export class ListarUsuariosLeadsRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarUsuariosLeads(props: ListarLeadsParams) {
    return await this.httpClient.request<IUsuariosLeadsResponse>({
      method: "get",
      url: "/usuario/rastreio-usuarios",
      params: props,
    });
  }
}

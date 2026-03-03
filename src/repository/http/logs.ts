import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface Logs {
  id: number;
  nome: string;
  email: string;
  nomeEmpresa: string;
  ip: string;
  dataDeAcesso: string;
  tipo: string;
}

export interface ListarLogsParams {
  size: number;
  page: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

interface IUseLogsListServiceResponse {
  data: Logs[];
  totalData: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export class LogsRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarLogs(props: ListarLogsParams) {
    return await this.httpClient.request<IUseLogsListServiceResponse>({
      method: "get",
      url: "/usuario/busca-logs",
      params: props,
    });
  }
}

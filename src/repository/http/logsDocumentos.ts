import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface LogsDocumentos {
  id: number;
  usuario: string;
  usuarioId: number;
  nomeUsuario: string;
  tipoDocumento: string;
  descricao: string;
  acao: number;
  dataAcao: string;
}

export interface ListarLogsDocumentosParams {
  size: number;
  page: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

interface IUseLogsDocumentosListServiceResponse {
  data: {
    data: LogsDocumentos[];
    totalData: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
  };
}

export class LogsDocumentosRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarLogsDocumentos(props: ListarLogsDocumentosParams) {
    return await this.httpClient.request<IUseLogsDocumentosListServiceResponse>({
      method: "get",
      url: "/logs/documentos",
      params: props,
    });
  }
}

import type { HttpClient } from "@/domain/interfaces/HttpClient";

// Interface para os dados da empresa
export interface LogsEnviar {
  nome: string;
  email: string;
  nomeEmpresa: string;
  ip: string;
  dataDeAcesso: Date;
  tipo: string;
}

export class LogsEnviarRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async enviarLogs(props: LogsEnviar) {
    return await this.httpClient.request({
      method: "post",
      url: "/usuario/enviar-logs-web",
      data: props,
    });
  }
}

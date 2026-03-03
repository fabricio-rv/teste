import type { HttpClient } from "@/domain/interfaces/HttpClient";

// Interface para os dados da empresa
export interface IEmitirNotificacao {
  titulo: string;
  body: string;
}

export class NotificacoesRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async emitirNotificacoes(props: IEmitirNotificacao) {
    return await this.httpClient.request({
      method: "post",
      url: "/notificacao/sendToAll",
      data: props,
    });
  }
}

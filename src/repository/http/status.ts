import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface IStatusProps {
  empresaId: number;
  statusSolicitacaoEmpresa: number;
}

export class StatusRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async mudarStatus(props: IStatusProps) {
    return this.httpClient.request({
      method: "post",
      url: "/empresas/empresa/alterar-status",
      data: props,
    });
  }
}

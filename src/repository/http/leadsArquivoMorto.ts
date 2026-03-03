import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface ILeadsArquivoMortoProps {
  usuarioId: number;
  estadoRegistro: number;
}

export class LeadsArquivoMortoRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async leadsArquivoMorto(props: ILeadsArquivoMortoProps) {
    return this.httpClient.request({
      method: "post",
      url: "/empresas/empresa/arquivo-morto",
      data: props,
    });
  }
}

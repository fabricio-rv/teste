import type { HttpClient } from "@/domain/interfaces/HttpClient";

export class InativarAprovarRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async inativarAprovar(idUsuarioCliente: number, estado: number) {
    return await this.httpClient.request({
      method: "put",
      url: `/usuario/${idUsuarioCliente}`,
      data: { estadoRegistro: estado },
    });
  }
}

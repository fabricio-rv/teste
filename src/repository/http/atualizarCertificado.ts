import type { HttpClient } from "@/domain/interfaces/HttpClient";

export class AtualizarCertificadoRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async atualizaCeriticado(base64Certificate: string, certificatePassword: string) {
    const response = await this.httpClient.request({
      method: "post",
      url: "/pagamento/cadastrarcertificado",
      data: {
        certificadoBase64: base64Certificate,
        senha: certificatePassword,
      },
    });

    return response;
  }
}

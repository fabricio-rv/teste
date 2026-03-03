import type { HttpClient } from "@/domain/interfaces/HttpClient";

export class EmpresaCodeRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async codeEmpresa(codigoAcesso: string, empresaId: number) {
    return this.httpClient.request({
      method: "post",
      url: "/empresas/empresa/codigo-acesso",
      data: { codigoAcesso, empresaId },
    });
  }
}

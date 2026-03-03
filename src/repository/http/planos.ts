import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface Plano {
  id: number;
  nome: string;
  descricao: string;
  spans: string[];
  planoIdStripe: string;
  prices: Preco[];
  ativo: boolean;
  criadoEm: string;
}

export interface Preco {
  id: number;
  nome: string;
  span: string | null;
  preco: number;
  priceIdStripe: string;
  periodo: number;
  desconto: number;
  ativo: boolean;
  planoId: number;
  criadoEm: string;
}

export interface ListarPlanosResponse {
  data: Plano[];
  sucesso: boolean;
}

export class PlanoRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarPlanos() {
    return await this.httpClient.request<ListarPlanosResponse>({
      method: "get",
      url: "/pagamento/planos/listar",
    });
  }
}

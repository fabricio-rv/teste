import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface Receipt {
  id: number;
  nome: string;
  nomeEmpresa: string;
  plano: string;
  valorPlano: number;
  dataPagameto: Date;
  tipoPagamento: string;
}

export interface ListReceiptParams {
  size: number;
  page: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

interface IUseReceiptListServiceResponse {
  data: Receipt[];
  totalData: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  tipoPagamento: string;
}

export class ReceiptRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listReceipt(props: ListReceiptParams) {
    return await this.httpClient.request<IUseReceiptListServiceResponse>({
      method: "get",
      url: "/usuario/recebimentos",
      params: props,
    });
  }
}

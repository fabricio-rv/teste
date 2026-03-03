import type { NotaFiscal } from "@/domain/entities/fiscal/notaFiscal";
import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface ListarNotasParams {
  dataInicio?: string;
  dataFim?: string; 
  search?: string;
  pagina?: number; 
  itensPorPagina?: number; 
  CnpjPrestador?: string; 
}

interface APINotaFiscalResponse {
  id: number;
  dataEmissao: string;
  servico_Valores_ValorLiquidoNfse: number;
  status: number;
  clienteId: number;
  tomadorNome: string;
  imagemBase64: string;
  usuarioDonoDaNotaId: number;
  numeroNota: number;
  servico: string;
  prestadorNome: string;
  municipio?: string;
  cnpj?: number;
}

interface ListarNotasFiscaisAPIResponse {
  list: APINotaFiscalResponse[];
  totalData: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalValidado: number;
}

export interface ListarNotasFiscaisResponse {
  dados: NotaFiscal[];
  mensagem: string;
  total: number;
  sucesso: boolean;
  pageNumber?: number;
  pageSize?: number;
  totalPages?: number;
  totalValidado?: number;
}

export class FiscalRepository {
  constructor(private httpClient: HttpClient) { }

  public async listarNotasFiscais(params: ListarNotasParams): Promise<ListarNotasFiscaisResponse> {
    const startDate = params.dataInicio?.replace(/\//g, "-");
    const endDate = params.dataFim?.replace(/\//g, "-");

    const response = await this.httpClient.request<ListarNotasFiscaisAPIResponse>({
      method: "get",
      url: "/notas/lista_notas",
      params: {
        pagina: params.pagina ?? 1,
        itensPorPagina: params.itensPorPagina ?? 10,
        search: params.search,
        dataInicio: params.dataInicio,
        dataFim: params.dataFim,
        startDate,
        endDate,
        CnpjPrestador: params.CnpjPrestador,
      },
    });

    if (!response.sucesso) {
      return {
        dados: [],
        mensagem: response.mensagem ?? "Erro ao listar notas fiscais",
        total: 0,
        sucesso: false,
      };
    }

    const apiData = response.data;

    const notasMapeadas: NotaFiscal[] = (apiData.list ?? []).map((nota) => ({
      id: nota.id,
      dataEmissao: nota.dataEmissao,
      valor: nota.servico_Valores_ValorLiquidoNfse,
      numeroNota: nota.numeroNota,
      status: nota.status,
      imagemBase64: nota.imagemBase64,
      nomeCliente: nota.tomadorNome,
      servico: nota.servico,
      cnpj: nota.cnpj ?? 0,
      municipio: nota.municipio ?? "",
    }));

    return {
      dados: notasMapeadas,
      mensagem: "Sucesso",
      total: apiData.totalData ?? 0,
      sucesso: true,
      pageNumber: apiData.pageNumber,
      pageSize: apiData.pageSize,
      totalPages: apiData.totalPages,
      totalValidado: apiData.totalValidado,
    };
  }
}
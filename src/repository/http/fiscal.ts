import type { NotaFiscal } from "@/domain/entities/fiscal/notaFiscal";
import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface ListarNotasParams {
  page?: number;
  size?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
  cnpjPrestador: number;
}

interface APINotaFiscalResponse {
  id: number;
  dataEmissao: string;
  servico_Valores_ValorLiquidoNfse: number;
  status: number;
  tomadorNome: string;
  imagemBase64: string;
  usuarioDonoDaNotaId: number;
  numeroNota: number;
  servico: string;
  cnpj: number;
  municipio: string;
}

interface listarNotasFiscaisAPIResponse {
  list: APINotaFiscalResponse[];
  total: number;
  totalValidado: number;
}

interface listarNotasFiscaisResponse {
  dados: NotaFiscal[];
  mensagem: string;
  total: number;
  sucesso: boolean;
}

export class FiscalRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async listarNotasFiscais(params: ListarNotasParams): Promise<listarNotasFiscaisResponse> {
    try {
      const response = await this.httpClient.request<listarNotasFiscaisAPIResponse>({
        method: "get",
        url: "/notas/lista_notas",
        params: params,
      });

      if (!response.sucesso) {
        return {
          dados: [],
          mensagem: response.mensagem,
          total: 0,
          sucesso: false,
        };
      }

      if (!response.data) {
        console.error("FiscalRepository - response.data está undefined");
        return {
          dados: [],
          mensagem: "Dados não encontrados",
          total: 0,
          sucesso: false,
        };
      }

      const apiData = response.data;

      const notasMapeadas: NotaFiscal[] = apiData.list.map((nota: APINotaFiscalResponse) => ({
        id: nota.id,
        dataEmissao: nota.dataEmissao,
        valor: nota.servico_Valores_ValorLiquidoNfse,
        numeroNota: nota.numeroNota,
        status: nota.status,
        imagemBase64: nota.imagemBase64,
        nomeCliente: nota.tomadorNome,
        servico: nota.servico,
        cnpj: nota.cnpj,
        municipio: nota.municipio,
      }));

      return {
        dados: notasMapeadas,
        mensagem: "Sucesso",
        total: apiData.total || 0,
        sucesso: true,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao buscar notas fiscais";

      console.error("Repository - Erro:", err);
      return {
        dados: [],
        mensagem: message,
        total: 0,
        sucesso: false,
      };
    }
  }
}

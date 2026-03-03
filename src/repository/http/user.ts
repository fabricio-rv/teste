import type { HttpClient } from "@/domain/interfaces/HttpClient";
import type { RegisterState } from "@/utils/enums";

export interface User {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
  genero: string;
  inscricaoMunicipal: string;
  uf: string;
  municipio: string;
  cpf: string;
  telefone: string;
  dataNasc: string;
  dataCadastro: string;
  certificados: unknown;
  errosDoUsuario: unknown[];
  logsDeInformacoes: unknown[];
  customerId: string;
  assinaturas: unknown[];
}

export interface IRequestParamsListUsers {
  dataInicio?: string;
  dataFim?: string;
  statusRegistro?: RegisterState;
  pagina: number;
  itensPorPagina: number;
  search?: string;
}

interface IResponseListUsers {
  data: {
    list: User[];
    total: number;
  };
}

export class AuditRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async list(props: IRequestParamsListUsers) {
    return await this.httpClient.request<IResponseListUsers>({
      method: "get",
      url: "/usuario/usuarios",
      params: props,
    });
  }
}

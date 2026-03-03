import type { HttpClient } from "@/domain/interfaces/HttpClient";
import type { RegisterState } from "@/utils/enums";

// Interface para os dados da empresa
export interface User {
  //TODO ENTIDADE EMPRESA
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

// Interface para os parâmetros da listagem de empresas
export interface IRequestParamsListUsers {
  dataInicio?: string;
  dataFim?: string;
  statusRegistro?: RegisterState;
  pagina: number;
  itensPorPagina: number;
  search?: string;
}

// Interface para a resposta da listagem de empresas
interface IResponseListUsers {
  data: {
    list: User[];
    total: number;
  };
}

export class UserRepositoryCnpj {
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

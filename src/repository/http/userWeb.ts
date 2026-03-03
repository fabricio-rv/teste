import type { HttpClient } from "@/domain/interfaces/HttpClient";
import type { RegisterState } from "@/utils/enums";

export interface UserWeb {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
  genero: string;
  cep: string;
  uf: string;
  logradouro: string;
  cpf: string;
  telefone: string;
  dataNasc: string;
  dataCadastro: string;
  fotoPerfil: string;
  bairro: string;
  municipio: string;
}

export interface IRequestParamsListUsersWeb {
  dataInicio?: string;
  dataFim?: string;
  statusRegistro?: RegisterState;
  pagina: number;
  itensPorPagina: number;
  search?: string;
}

interface IResponseListUsers {
  data: UserWeb[];

  success: boolean;
}

export class AuditWebRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async list(props: IRequestParamsListUsersWeb) {
    const resp = await this.httpClient.request<IResponseListUsers>({
      method: "get",
      url: "/usuario/funcionarios",
      params: props,
    });
    //console.log("reposi", resp);
    return resp;
  }
}

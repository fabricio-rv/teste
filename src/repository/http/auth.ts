import type { HttpClient } from "@/domain/interfaces/HttpClient";

interface IUseAuthServiceLoginResponse {
  mensagem: string;
  id: number;
  email: string;
  nome: string;
  token: string;
  fotoPerfilUrl: string;
}

interface IUseAuthServiceLoginProps {
  login: string;
  senha: string;
}

interface IUseAuthServiceRegisterProps {
  nome: string;
  email: string;
  senha: string;
  cpf: string;
  telefone: string;
  genero: string;
  dataNascimento: string;
  endereco: {
    cep: string;
    estado: string;
    cidade: string;
    bairro: string;
    logradouro: string;
    numero: string;
  };
}

export class AuthRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async login(props: IUseAuthServiceLoginProps) {
    return this.httpClient.request<IUseAuthServiceLoginResponse>({
      method: "post",
      url: "/auth/login",
      data: props,
    });
  }

  public async logout(credentials: { email: string; password: string }) {
    return await this.httpClient.request({
      method: "post",
      url: "/auth/logout",
      data: credentials,
    });
  }

  public async register(props: IUseAuthServiceRegisterProps) {
    return this.httpClient.request<IUseAuthServiceLoginResponse>({
      method: "post",
      url: "/auth/registro",
      data: props,
    });
  }
}

export { AuthRepository as AuthApiService };

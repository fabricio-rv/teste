export interface IUseApiConfig<T = unknown> {
  method?: "get" | "post" | "put" | "patch" | "delete";
  version?: string;
  baseURL?: string;
  url?: string;
  params?: T;
  data?: T;
}

type ResponseSuccess<T> = {
  sucesso: true;
  status: number;
  data: T;
};

type ResponseError = {
  status: number;
  mensagem: string;
  sucesso: false;
};

export type ResponseApi<T> = ResponseSuccess<T> | ResponseError;

export interface HttpClient {
  request<T>(config: IUseApiConfig): Promise<ResponseApi<T>>;
}

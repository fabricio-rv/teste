import axios, { AxiosHeaders, type AxiosInstance } from "axios";
import type { HttpClient, IUseApiConfig, ResponseApi } from "@/domain/interfaces/HttpClient";

const API_URL = import.meta.env.VITE_API_URL;
const API_TIMEOUT = import.meta.env.VITE_API_TIMEOUT;

class AxiosAdapter implements HttpClient {
  private apiClient: AxiosInstance;

  constructor() {
    this.apiClient = axios.create({
      timeout: API_TIMEOUT,
      withCredentials: true,
    });

    this.apiClient.interceptors.request.use(
      (requestConfig) => {
        const sessionData = localStorage.getItem("session-store");

        if (sessionData) {
          try {
            const { state } = JSON.parse(sessionData);
            const token = state?.token;

            if (token) {
              if (!requestConfig.headers) {
                requestConfig.headers = new AxiosHeaders();
              }

              requestConfig.headers.set("Authorization", `Bearer ${token}`);
            }
          } catch (error) {
            console.error("Erro ao parsear session-store:", error);
          }
        }

        return requestConfig;
      },
      (error) => Promise.reject(error),
    );

    this.apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          console.error("Erro de autenticação (401):", error.message);
          localStorage.removeItem("session-store");
          window.location.href = "/auth/login";
        }

        return Promise.reject(error);
      },
    );
  }

  async request<T>(config: IUseApiConfig): Promise<ResponseApi<T>> {
    try {
      const version = config.version ?? "v1";

      const response = await this.apiClient({
        ...config,
        baseURL: `${API_URL}/${version}`,
      });

      return {
        sucesso: true,
        status: response.status,
        data: response.data,
      };
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error("Erro:", error.message);

        if (error.response) {
          console.error("Status:", error.response.status);
          console.error("Dados:", error.response.data);

          return {
            sucesso: false,
            status: error.response.status,
            mensagem: error.message,
          };
        }

        if (error.request) {
          console.error("Nenhuma resposta recebida, verifique sua conexão ou o servidor.");

          return {
            sucesso: false,
            status: 0,
            mensagem: "Erro de rede: Nenhuma resposta recebida",
          };
        }
      }

      console.error("Erro inesperado:", error);

      return {
        sucesso: false,
        status: 500,
        mensagem: error instanceof Error ? error.message : "Erro desconhecido",
      };
    }
  }
}

export { AxiosAdapter };

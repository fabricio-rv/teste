import { useNavigate } from "react-router-dom";
import { useSessionStore } from "@/context/zustand";
import { AxiosAdapter } from "@/infra/http/axios";
import { AuthRepository } from "@/repository/http/auth";
import { clientIP } from "@/repository/http/clientIp";
import { LogsEnviarRepository } from "@/repository/http/registrarLogs";

export function useAuthService() {
  const { setSession, logout: logoutSessionStore } = useSessionStore((state) => state);
  const navigate = useNavigate();
  const authRepository = new AuthRepository(new AxiosAdapter());
  const enviatLogsWeb = new LogsEnviarRepository(new AxiosAdapter());

  const login = async (loginData: { login: string; senha: string }) => {
    try {
      const response = await authRepository.login(loginData);
      if (!response.sucesso) {
        if (response.status === 404) throw new Error("credenciais incorretas");
        throw new Error(response.mensagem);
      }
      const dados = await clientIP();
      const { id, nome, email, token } = response.data;
      const selectedDate = new Date();
      const utcDate = new Date(selectedDate.getTime() - 3 * 60 * 60 * 1000);
      const dadosmontados = {
        nome: nome,
        email: email,
        nomeEmpresa: "",
        ip: dados.ip,
        dataDeAcesso: utcDate,
        tipo: dados.browser,
      };
      await enviatLogsWeb.enviarLogs(dadosmontados);

      setSession({ id, nome, email, token });

      return response.data;
    } catch (error) {
      // Aqui você pode adicionar um tratamento de erro mais robusto

      throw new Error(error instanceof Error ? error.message : "Erro desconhecido");
    }
  };

  const logout = async () => {
    localStorage.removeItem("session-store");
    logoutSessionStore();
    navigate("/auth/login");
  };

  const register = async (userData: {
    nome: string;
    cpf: string;
    genero: string;
    email: string;
    senha: string;
    telefone: string;
    dataNascimento: string;
    endereco: {
      cep: string;
      estado: string;
      cidade: string;
      bairro: string;
      logradouro: string;
      numero: string;
    };
  }) => {
    try {
      // Formata a data para o formato esperado pelo backend (ISO string)
      const formattedData = {
        ...userData,
        dataNascimento: new Date(userData.dataNascimento).toISOString(),
      };

      const response = await authRepository.register(formattedData);

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao registrar usuário");
      }

      return response.data;
    } catch (error) {
      console.error("Erro no registro:", error);
      throw new Error(error instanceof Error ? error.message : "Erro desconhecido ao registrar");
    }
  };

  return { login, logout, register };
}

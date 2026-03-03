import { AxiosAdapter } from "@/infra/http/axios";
import { type IStatusProps, StatusRepository } from "@/repository/http/status";

export function useStatusService() {
  const statusRepository = new StatusRepository(new AxiosAdapter());

  async function mudarStatus(props: IStatusProps) {
    try {
      const response = await statusRepository.mudarStatus(props);
      if (!response.sucesso) throw new Error(response.mensagem);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao mudar status";

      throw new Error(`Erro ao mudar status:${message}`);
    }
  }

  return { mudarStatus };
}

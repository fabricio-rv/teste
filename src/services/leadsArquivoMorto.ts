import { AxiosAdapter } from "@/infra/http/axios";
import {
  type ILeadsArquivoMortoProps,
  LeadsArquivoMortoRepository,
} from "@/repository/http/leadsArquivoMorto";

export function useLeadsArquivoMortoService() {
  const leadsRepository = new LeadsArquivoMortoRepository(new AxiosAdapter());

  async function leadsArquivoMorto(props: ILeadsArquivoMortoProps) {
    try {
      const response = await leadsRepository.leadsArquivoMorto(props);

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao mover lead para arquivo morto");
      }

      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao mover lead para arquivo morto";

      throw new Error(message);
    }
  }

  return { leadsArquivoMorto };
}

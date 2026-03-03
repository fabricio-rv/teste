import type { HttpClient } from "@/domain/interfaces/HttpClient";
import { type IEmitirNotificacao, NotificacoesRepository } from "@/repository/http/notificacoes";

export function useNotificacaosService({ httpClient }: { httpClient: HttpClient }) {
  const notificacoesRepository = new NotificacoesRepository(httpClient);

  async function emitirNotificacoes(props: IEmitirNotificacao) {
    try {
      const response = await notificacoesRepository.emitirNotificacoes(props);

      if (!response.sucesso) throw new Error(response.mensagem);

      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao emitir notificações";

      throw new Error(message);
    }
  }

  return {
    emitirNotificacoes,
  };
}

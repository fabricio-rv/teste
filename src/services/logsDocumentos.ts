import { AxiosAdapter } from "@/infra/http/axios";
import type { ListarLogsParams } from "@/repository/http/logs";
import { LogsDocumentosRepository } from "@/repository/http/logsDocumentos";

export function useLogsDocumentosService() {
  const logsDocumentosRepository = new LogsDocumentosRepository(new AxiosAdapter());

  async function listarLogsDocumentos(props: ListarLogsParams) {
    try {
      const response = await logsDocumentosRepository.listarLogsDocumentos(props);

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao listar logs");
      }

      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar logs de documentos";

      throw new Error(message);
    }
  }

  return { listarLogsDocumentos };
}

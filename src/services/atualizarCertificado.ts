import { AxiosAdapter } from "@/infra/http/axios";
import { AtualizarCertificadoRepository } from "@/repository/http/atualizarCertificado";

export function useAtualizarCertificadoService() {
  const atualizaCeriticadoRepository = new AtualizarCertificadoRepository(new AxiosAdapter());

  async function atualizaCeriticado(base64Certificate: string, certificatePassword: string) {
    try {
      const response = await atualizaCeriticadoRepository.atualizaCeriticado(
        base64Certificate,
        certificatePassword,
      );

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao atualizar certificado");
      }

      return response;
    } catch (err) {
      console.error("Service error:", err);

      const message = err instanceof Error ? err.message : "Erro ao atualizar certificado";

      throw new Error(message);
    }
  }

  return { atualizaCeriticado };
}

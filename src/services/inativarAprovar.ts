import { AxiosAdapter } from "@/infra/http/axios";
import { InativarAprovarRepository } from "@/repository/http/inativarAtivar";

export function useInativarAprovarService() {
  const inativarAprovarRepository = new InativarAprovarRepository(new AxiosAdapter());

  async function inativarAprovar(id: number, estado: number) {
    try {
      const response = await inativarAprovarRepository.inativarAprovar(id, estado);

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao inativar/ativar usuário");
      }

      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao inativar/ativar usuário";

      throw new Error(message);
    }
  }

  return { inativarAprovar };
}

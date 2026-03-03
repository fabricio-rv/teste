import { useCallback, useMemo } from "react";
import { AxiosAdapter } from "@/infra/http/axios";
import { PlanoRepository } from "@/repository/http/planos";

export function usePlanoService() {
  const planoRepository = useMemo(() => new PlanoRepository(new AxiosAdapter()), []);

  const listarPlanos = useCallback(async () => {
    try {
      const response = await planoRepository.listarPlanos();
      if (!response.sucesso) throw new Error("Erro ao listar planos");
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar planos";
      throw new Error(`Erro ao listar planos: ${message}`);
    }
  }, [planoRepository]);

  return { listarPlanos };
}

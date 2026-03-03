import { useMemo } from "react";
import { AxiosAdapter } from "@/infra/http/axios";
import {
  EmpresaInativadasRepository,
  type ListarEmpresasParams,
} from "@/repository/http/empresasInativas";

export function useEmpresaInativasService() {
  const service = useMemo(() => {
    const authRepository = new EmpresaInativadasRepository(new AxiosAdapter());

    async function listarEmpresasInativas(props: ListarEmpresasParams) {
      try {
        const response = await authRepository.listarEmpresas(props);

        if (!response.sucesso) {
          throw new Error(response.mensagem || "Erro ao listar empresas inativas");
        }

        return response.data;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro ao listar empresas inativas";

        throw new Error(message);
      }
    }

    return { listarEmpresasInativas };
  }, []);

  return service;
}

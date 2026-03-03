import { useCallback, useMemo } from "react";

import { AxiosAdapter } from "@/infra/http/axios";
import {
  EmpresaAprovadasRepository,
  type ListarEmpresasParams,
} from "@/repository/http/empresasAprovadas";

export function useEmpresaAprovadasService() {
  const repository = useMemo(() => {
    return new EmpresaAprovadasRepository(new AxiosAdapter());
  }, []);

  const listarEmpresasAprovadas = useCallback(
    async (props: ListarEmpresasParams) => {
      try {
        const response = await repository.listarEmpresas(props);

        if (!response.sucesso) {
          throw new Error(response.mensagem || "Erro ao listar empresas aprovadas");
        }

        return response.data;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro ao listar empresas aprovadas";

        throw new Error(message);
      }
    },
    [repository],
  );

  return useMemo(() => ({ listarEmpresasAprovadas }), [listarEmpresasAprovadas]);
}

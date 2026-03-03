import { useMemo } from "react";
import { AxiosAdapter } from "@/infra/http/axios";
import { type ListReceiptParams, ReceiptRepository } from "@/repository/http/receipt";

export function useReceiptService() {
  const service = useMemo(() => {
    const receiptRepository = new ReceiptRepository(new AxiosAdapter());

    async function listReceipt(props: ListReceiptParams) {
      try {
        const response = await receiptRepository.listReceipt(props);
        if (!response.sucesso) throw new Error(response.mensagem);
        return response.data;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro ao listar recebimentos";

        throw new Error(`Erro ao listar recebimentos: ${message}`);
      }
    }

    return { listReceipt };
  }, []);

  return service;
}

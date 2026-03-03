import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { PagamentoIndividualResponse } from "@/repository/http/pagamentosIndividuais";
import { usePagamentoIndividualService } from "@/services/pagamentoIndividual";

export function usePagamentosViewModel() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagamentosAnuais, setPagamentosAnuais] = useState<PagamentoIndividualResponse[] | null>(
    null,
  );
  const pagamentoIndividualRepository = usePagamentoIndividualService();

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  const loadPagamentos = useCallback(async () => {
    if (!id) {
      setError("ID da empresa não fornecido");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const response = await pagamentoIndividualRepository.listarPagamentoIndividual(id);
      setPagamentosAnuais(response);
      // console.log("pagamentos", response);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erro ao carregar pagamentos";
      setError(message);
      console.error("Erro ao carregar pagamentos:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPagamentos();
  }, [loadPagamentos]);

  const formatarValor = (valor: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);
  };

  return {
    loading,
    error,
    pagamentosAnuais,
    empresaId: id,
    formatarValor,
    refresh: loadPagamentos,
  };
}

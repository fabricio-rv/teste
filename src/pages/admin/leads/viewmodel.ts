import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { UsuariosLeads } from "@/repository/http/leads";
import { useUsuariosLeadsService } from "@/services/leads";
import { useLeadsArquivoMortoService } from "@/services/leadsArquivoMorto";
import { formatDateToYYYYMMDD } from "@/utils/format";

type FormValues = {
  search: string;
  period?: {
    startDate: Date;
    endDate: Date;
    key: string;
  }[];
};

export function useLeadsDados() {
  const { control, watch, reset, getValues } = useForm<FormValues>({
    defaultValues: {
      search: "",
      period: undefined,
    },
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leads, setLeads] = useState<UsuariosLeads[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const leadsService = useUsuariosLeadsService();
  const leadsArquivo = useLeadsArquivoMortoService();

  const currentFilters = useRef<{
    search?: string;
    startDate?: string;
    endDate?: string;
  }>({});

  const getStatusText = (status: string): string => {
    switch (status) {
      case "1":
        return "Iniciou o cadastro";
      case "2":
        return "Abandonou Carrinho";
      case "3":
        return "Pagou / Onboarding Incompleto";
      case "4":
        return "Concluído com Sucesso";
      case "5":
        return "A atividade não está na lista";
      default:
        return "Status desconhecido";
    }
  };

  const loadUsuarios = async (
    page: number,
    searchTerm?: string,
    startDate?: string,
    endDate?: string,
  ) => {
    setLoading(true);
    setError(null);

    try {
      const searchParam = searchTerm && searchTerm.trim() !== "" ? searchTerm : undefined;

      currentFilters.current = {
        search: searchParam,
        startDate,
        endDate,
      };

      const response = await leadsService.listarUsuariosLeads({
        size: itemsPerPage,
        page,
        search: searchParam,
        startDate,
        endDate,
      });

      setLeads(response.data || []);
      setTotalData(response.totalData);
      setTotalPages(response.totalPages || Math.ceil(response.totalData / itemsPerPage));
      setCurrentPage(page);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao carregar leads";

      setError(message);
      console.error("Erro ao carregar leads:", err);
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    loadUsuarios(1);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    const subscription = watch((value) => {
      const timeoutId = setTimeout(() => {
        loadUsuarios(
          1,
          value.search,
          currentFilters.current.startDate,
          currentFilters.current.endDate,
        );
        setCurrentPage(1);
      }, 500);

      return () => clearTimeout(timeoutId);
    });

    return () => subscription.unsubscribe();
  }, [watch]);

  const handlePageChange = (newPage: number) => {
    loadUsuarios(
      newPage,
      currentFilters.current.search,
      currentFilters.current.startDate,
      currentFilters.current.endDate,
    );
  };

  const handleClearFilters = () => {
    reset({
      search: "",
      period: undefined,
    });

    currentFilters.current = {};
    loadUsuarios(1);
    setCurrentPage(1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const values = getValues();
    let startDate: string | undefined;
    let endDate: string | undefined;

    if (values.period?.[0]) {
      startDate = formatDateToYYYYMMDD(values.period[0].startDate);
      endDate = formatDateToYYYYMMDD(values.period[0].endDate);
    }

    loadUsuarios(1, values.search, startDate, endDate);
    setCurrentPage(1);
  };

  const handleArquivoMorto = async (id: number) => {
    try {
      await leadsArquivo.leadsArquivoMorto({
        usuarioId: id,
        estadoRegistro: 98,
      });

      loadUsuarios(
        currentPage,
        currentFilters.current.search,
        currentFilters.current.startDate,
        currentFilters.current.endDate,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao mover para arquivo morto";

      console.error(message, err);
    }
  };

  return {
    control,
    reset,
    getValues,
    currentPage,
    itemsPerPage,
    loading,
    error,
    leads,
    totalData,
    totalPages,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
    handleArquivoMorto,
    getStatusText,
  };
}

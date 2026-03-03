import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { LogsDocumentos } from "@/repository/http/logsDocumentos";
import { useLogsDocumentosService } from "@/services/logsDocumentos";
import { formatDateToYYYYMMDD } from "@/utils/format";

type FormValues = {
  search: string;
  period?: {
    startDate: Date;
    endDate: Date;
    key: string;
  }[];
};

export function useLogsDocumentos() {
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
  const [logs, setLogs] = useState<LogsDocumentos[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const logsDocumentosService = useLogsDocumentosService();

  const currentFilters = useRef<{
    search?: string;
    startDate?: string;
    endDate?: string;
  }>({});

  const loadLogs = async (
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

      const response = await logsDocumentosService.listarLogsDocumentos({
        size: itemsPerPage,
        page,
        search: searchParam,
        startDate,
        endDate,
      });
      setLogs(response.data.data || []);
      setTotalData(response.data.totalData);
      setTotalPages(response.data.totalPages);
      setCurrentPage(page);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao carregar logs";

      setError(message);
      console.error("Erro ao carregar logs:", err);
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    loadLogs(1);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    const subscription = watch((value) => {
      const timeoutId = setTimeout(() => {
        loadLogs(1, value.search, currentFilters.current.startDate, currentFilters.current.endDate);
        setCurrentPage(1);
      }, 500);

      return () => clearTimeout(timeoutId);
    });

    return () => subscription.unsubscribe();
  }, [watch]);

  const handlePageChange = (newPage: number) => {
    loadLogs(
      newPage,
      currentFilters.current.search,
      currentFilters.current.startDate,
      currentFilters.current.endDate,
    );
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

    loadLogs(1, values.search, startDate, endDate);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    reset({
      search: "",
      period: undefined,
    });

    currentFilters.current = {};
    loadLogs(1);
    setCurrentPage(1);
  };

  return {
    control,
    reset,
    getValues,
    currentPage,
    itemsPerPage,
    loading,
    error,
    logs,
    totalData,
    totalPages,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
  };
}

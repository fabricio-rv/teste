import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import type { EmpresaAprovada } from "@/repository/http/empresasAprovadas";
import { useEmpresaAprovadasService } from "@/services/empresasAprovadas";
import { formatDateToYYYYMMDD } from "@/utils/format";

type FormValues = {
  search: string;
  period?: {
    startDate: Date;
    endDate: Date;
    key: string;
  }[];
};

export function useApprovedCompanies() {
  const navigate = useNavigate();
  const { listarEmpresasAprovadas } = useEmpresaAprovadasService();

  const { control, watch, reset, getValues } = useForm<FormValues>({
    defaultValues: {
      search: "",
      period: undefined,
    },
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [empresas, setEmpresas] = useState<EmpresaAprovada[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentFilters = useRef<{
    search?: string;
    startDate?: string;
    endDate?: string;
  }>({});

  const loadEmpresas = useCallback(
    async (page: number, searchTerm?: string, startDate?: string, endDate?: string) => {
      setLoading(true);
      setError(null);

      try {
        const searchParam = searchTerm && searchTerm.trim() !== "" ? searchTerm : undefined;

        currentFilters.current = {
          search: searchParam,
          startDate,
          endDate,
        };

        const response = await listarEmpresasAprovadas({
          size: itemsPerPage,
          page,
          search: searchParam,
          startDate,
          endDate,
        });

        setEmpresas(response.data || []);
        setTotalData(response.totalData);
        setTotalPages(response.totalPages);
        setCurrentPage(page);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Erro ao carregar empresas");
      } finally {
        setLoading(false);
      }
    },
    [listarEmpresasAprovadas],
  );

  useEffect(() => {
    loadEmpresas(1);
  }, [loadEmpresas]);

  useEffect(() => {
    const subscription = watch((value) => {
      const timeoutId = setTimeout(() => {
        loadEmpresas(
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
  }, [watch, loadEmpresas]);

  const handlePageChange = (newPage: number) => {
    loadEmpresas(
      newPage,
      currentFilters.current.search,
      currentFilters.current.startDate,
      currentFilters.current.endDate,
    );
  };

  const handleClearFilters = () => {
    reset({ search: "", period: undefined });
    currentFilters.current = {};
    loadEmpresas(1);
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

    loadEmpresas(1, values.search, startDate, endDate);
    setCurrentPage(1);
  };

  const handleClinkOnUser = (id: number) => {
    navigate(`/admin/users/pending-businesses/${id}`);
  };

  return {
    control,
    reset,
    getValues,
    currentPage,
    itemsPerPage,
    loading,
    error,
    empresas,
    totalData,
    totalPages,
    handleClinkOnUser,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
  };
}

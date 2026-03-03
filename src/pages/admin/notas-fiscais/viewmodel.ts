// src/pages/admin/notas-fiscais/viewmodel.ts
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSessionStore } from "@/context/zustand";
import { useFiscalService } from "@/services/fiscal";
import { formatDateToYYYYMMDD } from "@/utils/format";
import { MapNotaFiscalToNotaFiscalTable } from "./map";
import type { NotaFiscalTableRow } from "./types";

type FormValues = {
  search: string;
  period?: {
    startDate: Date;
    endDate: Date;
    key: string;
  }[];
};

function normalizeSearchTerm(value?: unknown): string | undefined {
  const s = (value ?? "").toString().trim();
  return s.length > 0 ? s : undefined;
}

function isDigitsOnly(value?: string): boolean {
  return !!value && /^[0-9]+$/.test(value);
}

function filterByNumeroContains(list: NotaFiscalTableRow[], digits: string): NotaFiscalTableRow[] {
  return list.filter((row) => (row.numero ?? "").includes(digits));
}

export function useLybberxomieViewModel(cnpj?: string) {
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

  const [notasFiscais, setNotasFiscais] = useState<NotaFiscalTableRow[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const { listarNotasFiscais } = useFiscalService();
  const token = useSessionStore((state) => state.token);

  const currentFilters = useRef<{
    search?: string;
    startDate?: string;
    endDate?: string;
  }>({});

  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const loadNotasFiscais = useCallback(
    async (page: number, searchTerm?: string, startDate?: string, endDate?: string) => {
      setLoading(true);
      setError(null);

      try {
        const rawSearch = normalizeSearchTerm(searchTerm);
        const numeroDigits = isDigitsOnly(rawSearch) ? rawSearch : undefined;

        // se for numero (ex: "376" ou "7"), não envia search pra api
        // filtro por "contem" no campo numero.
        const apiSearch = numeroDigits ? undefined : rawSearch;

        currentFilters.current = {
          search: rawSearch,
          startDate,
          endDate,
        };

        const response = await listarNotasFiscais({
          search: apiSearch,
          size: itemsPerPage,
          page,
          startDate,
          endDate,
          cnpjPrestador: Number(cnpj),
        });

        const notas = MapNotaFiscalToNotaFiscalTable(response.dados) || [];

        if (numeroDigits) {
          const filtered = filterByNumeroContains(notas, numeroDigits);
          setNotasFiscais(filtered);
          setCurrentPage(1);
          setTotalData(filtered.length);
          setTotalPages(1);
          return;
        }

        setNotasFiscais(notas);
        setCurrentPage(page);
        const apiTotal = typeof response.total === "number" ? response.total : 0;
        const effectiveTotal = apiTotal === 0 && notas.length > 0 ? notas.length : apiTotal;

        setTotalData(effectiveTotal);
        setTotalPages(Math.ceil(effectiveTotal / itemsPerPage));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Falha ao buscar notas fiscais";
        setError(message);
        toast.error(message);
        // biome-ignore lint/suspicious/noConsole: troubleshooting
        console.error("Erro ao carregar notas fiscais:", err);
      } finally {
        setLoading(false);
      }
    },
    [listarNotasFiscais, cnpj],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    loadNotasFiscais(1);
  }, [cnpj]);

  useEffect(() => {
    const subscription = watch((value) => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

      debounceTimeout.current = setTimeout(() => {
        loadNotasFiscais(1, value.search, currentFilters.current.startDate, currentFilters.current.endDate);
        setCurrentPage(1);
      }, 500);
    });

    return () => {
      subscription.unsubscribe();
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [watch, loadNotasFiscais]);

  const handlePageChange = useCallback(
    (newPage: number) => {
      const rawSearch = normalizeSearchTerm(currentFilters.current.search);
      if (isDigitsOnly(rawSearch)) {
        // filtro por numero em modo sempre "1 página"
        return;
      }

      loadNotasFiscais(
        newPage,
        currentFilters.current.search,
        currentFilters.current.startDate,
        currentFilters.current.endDate,
      );
    },
    [loadNotasFiscais],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  const handleSearchSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();

    const values = getValues();

    let startDate: string | undefined;
    let endDate: string | undefined;

    if (values.period && values.period[0]) {
      startDate = formatDateToYYYYMMDD(values.period[0].startDate).replace(/\//g, '-');
      endDate = formatDateToYYYYMMDD(values.period[0].endDate).replace(/\//g, '-');
    }

    currentFilters.current = {
      search: values.search,
      startDate,
      endDate,
    };

    loadNotasFiscais(1, values.search, startDate, endDate);

    setCurrentPage(1);
  }, [getValues, loadNotasFiscais]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  const handleClearFilters = useCallback(() => {
    reset({
      search: "",
      period: undefined,
    });

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    currentFilters.current = {};
    loadNotasFiscais(1);
    setCurrentPage(1);
  }, []);

  const handleDownload = useCallback(
    async (id: number) => {
      try {
        const response = await fetch(`https://www.lybber.app.br/dashboardapi/v1/notas/download/pdf/${id}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/pdf",
          },
        });

        if (!response.ok) throw new Error("Falha no download");

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `nota_${id}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        window.URL.revokeObjectURL(url);
      } catch (downloadError) {
        // biome-ignore lint/suspicious/noConsole: troubleshooting
        console.error("Erro ao baixar nota:", downloadError);
        toast.error("Erro ao baixar nota fiscal");
      }
    },
    [token],
  );

  return {
    control,
    reset,
    getValues,
    currentPage,
    itemsPerPage,
    loading,
    error,
    notasFiscais,
    totalData,
    totalPages,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
    handleDownload,
    cnpj,
  };
}
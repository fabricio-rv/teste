import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSessionStore } from "@/context/zustand";
import { useFiscalService } from "@/services/fiscal";
import { MapNotaFiscalToNotaFiscalTable } from "./map";
import type { NotaFiscalTableRow } from "./types";
import { formatDateToYYYYMMDD } from "@/utils/format";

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
    dataInicio?: string;
    dataFim?: string;
  }>({});

  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
  const blockDebounceRef = useRef(false);
  const lastSearchRef = useRef<string>("");

  const [numericAll, setNumericAll] = useState<NotaFiscalTableRow[] | null>(null);
  const [numericDigits, setNumericDigits] = useState<string | null>(null);

  const paginate = (list: NotaFiscalTableRow[], page: number) => {
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return list.slice(start, end);
  };

  const fetchAllPagesForNumeric = useCallback(
    async (digits: string, dataInicio?: string, dataFim?: string) => {
      const first = await listarNotasFiscais({
        search: undefined,
        itensPorPagina: itemsPerPage,
        pagina: 1,
        dataInicio,
        dataFim,
        CnpjPrestador: cnpj ? String(cnpj) : undefined,
      });

      const firstRows = MapNotaFiscalToNotaFiscalTable(first.dados) || [];
      const pages = first.totalPages ?? 1;

      const all: NotaFiscalTableRow[] = [...firstRows];

      for (let p = 2; p <= pages; p++) {
        const resp = await listarNotasFiscais({
          search: undefined,
          itensPorPagina: itemsPerPage,
          pagina: p,
          dataInicio,
          dataFim,
          CnpjPrestador: cnpj ? String(cnpj) : undefined,
        });

        const rows = MapNotaFiscalToNotaFiscalTable(resp.dados) || [];
        all.push(...rows);
      }

      const filtered = filterByNumeroContains(all, digits);

      return filtered;
    },
    [listarNotasFiscais, cnpj],
  );

  const loadNotasFiscais = useCallback(
    async (page: number, searchTerm?: string, startDate?: string, endDate?: string) => {
      setLoading(true);
      setError(null);

      try {
        const rawSearch = normalizeSearchTerm(searchTerm);
        const digits = isDigitsOnly(rawSearch) ? rawSearch : null;

        currentFilters.current = {
          search: rawSearch,
          dataInicio: startDate,
          dataFim: endDate,
        };

        if (digits) {
          if (
            numericAll &&
            numericDigits === digits &&
            currentFilters.current.dataInicio === startDate &&
            currentFilters.current.dataFim === endDate
          ) {
            setNotasFiscais(paginate(numericAll, page));
            setCurrentPage(page);
            setTotalData(numericAll.length);
            setTotalPages(Math.max(Math.ceil(numericAll.length / itemsPerPage), 1));
            return;
          }

          const filteredAll = await fetchAllPagesForNumeric(digits, startDate, endDate);

          setNumericAll(filteredAll);
          setNumericDigits(digits);

          setNotasFiscais(paginate(filteredAll, 1));
          setCurrentPage(1);
          setTotalData(filteredAll.length);
          setTotalPages(Math.max(Math.ceil(filteredAll.length / itemsPerPage), 1));
          return;
        }

        setNumericAll(null);
        setNumericDigits(null);

        const response = await listarNotasFiscais({
          search: rawSearch,
          itensPorPagina: itemsPerPage,
          pagina: page,
          dataInicio: startDate,
          dataFim: endDate,
          CnpjPrestador: cnpj ? String(cnpj) : undefined,
        });

        const notas = MapNotaFiscalToNotaFiscalTable(response.dados) || [];
        setNotasFiscais(notas);

        setCurrentPage(response.pageNumber ?? page);
        setTotalData(response.total);
        setTotalPages(response.totalPages ?? Math.ceil(response.total / itemsPerPage));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Falha ao buscar notas fiscais";
        setError(message);
        toast.error(message);
        console.error("Erro ao carregar notas fiscais:", err);
      } finally {
        setLoading(false);
      }
    },
    [listarNotasFiscais, cnpj, numericAll, numericDigits, fetchAllPagesForNumeric],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    loadNotasFiscais(1);
  }, [cnpj]);

  useEffect(() => {
    const subscription = watch((value) => {
      if (blockDebounceRef.current) return;

      const nextSearch = String(value.search ?? "");
      if (nextSearch === lastSearchRef.current) return;
      lastSearchRef.current = nextSearch;

      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

      debounceTimeout.current = setTimeout(() => {
        loadNotasFiscais(1, value.search, currentFilters.current.dataInicio, currentFilters.current.dataFim);
        setCurrentPage(1);
      },);
    });

    return () => {
      subscription.unsubscribe();
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [watch, loadNotasFiscais]);

  const handlePageChange = useCallback(
    (newPage: number) => {
      loadNotasFiscais(
        newPage,
        currentFilters.current.search,
        currentFilters.current.dataInicio,
        currentFilters.current.dataFim,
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

    if (values.period?.[0]) {
      const start = values.period[0].startDate;
      const end = values.period[0].endDate ?? values.period[0].startDate;

      startDate = formatDateToYYYYMMDD(start);
      endDate = formatDateToYYYYMMDD(end);
    }

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    currentFilters.current = {
      search: values.search?.trim() || undefined,
      dataInicio: startDate,
      dataFim: endDate,
    };

    blockDebounceRef.current = true;
    setTimeout(() => (blockDebounceRef.current = false), 600);

    setNumericAll(null);
    setNumericDigits(null);

    loadNotasFiscais(1, values.search, startDate, endDate);
    setCurrentPage(1);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  const handleClearFilters = useCallback(() => {
    reset({
      search: "",
      period: undefined,
    });

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    currentFilters.current = {};
    setNumericAll(null);
    setNumericDigits(null);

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
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { Receipt } from "@/repository/http/receipt";
import { useReceiptService } from "@/services/receipt";
import { formatDateToYYYYMMDD } from "@/utils/format";

type FormValues = {
  search: string;
  period?: {
    startDate: Date;
    endDate: Date;
    key: string;
  }[];
};

export function useFinanceSubscriptionPayments() {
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
  const [receipt, setReceipt] = useState<Receipt[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const receiptService = useReceiptService();
  const currentFilters = useRef<{
    search?: string;
    startDate?: string;
    endDate?: string;
  }>({});
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const loadReceipt = useCallback(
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

        const response = await receiptService.listReceipt({
          size: itemsPerPage,
          page: page,
          search: searchParam,
          startDate,
          endDate,
        });

        setReceipt(response.data || []);
        setTotalData(response.totalData);
        setTotalPages(response.totalPages || Math.ceil(response.totalData / itemsPerPage));
        setCurrentPage(page);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Erro ao carregar empresas";

        setError(message);
        console.error("Erro ao carregar empresas:", error);
      } finally {
        setLoading(false);
      }
    },
    [receiptService],
  );

  useEffect(() => {
    loadReceipt(1);
  }, [loadReceipt]);

  useEffect(() => {
    const subscription = watch((value) => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }

      debounceTimeout.current = setTimeout(() => {
        loadReceipt(
          1,
          value.search,
          currentFilters.current.startDate,
          currentFilters.current.endDate,
        );
      }, 500);
    });

    return () => {
      subscription.unsubscribe();
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [watch, loadReceipt]);

  const handlePageChange = useCallback(
    (newPage: number) => {
      loadReceipt(
        newPage,
        currentFilters.current.search,
        currentFilters.current.startDate,
        currentFilters.current.endDate,
      );
    },
    [loadReceipt],
  );

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const values = getValues();
      let startDate: string | undefined;
      let endDate: string | undefined;
      if (values.period?.[0]) {
        startDate = formatDateToYYYYMMDD(values.period[0].startDate);
        endDate = formatDateToYYYYMMDD(values.period[0].endDate);
      }

      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }

      loadReceipt(1, values.search, startDate, endDate);
    },
    [getValues, loadReceipt],
  );

  const handleClearFilters = useCallback(() => {
    reset({
      search: "",
      period: undefined,
    });

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    currentFilters.current = {};
    loadReceipt(1);
  }, [reset, loadReceipt]);

  return {
    control,
    reset,
    getValues,
    currentPage,
    itemsPerPage,
    loading,
    error,
    receipt,
    totalData,
    totalPages,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
  };
}

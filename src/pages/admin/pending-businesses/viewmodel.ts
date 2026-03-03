import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import type { Empresa } from "@/repository/http/empresa";
import { useEmpresaService } from "@/services/empresas";
import { useInativarAprovarService } from "@/services/inativarAprovar";
import { useStatusService } from "@/services/status";
import { formatDateToYYYYMMDD } from "@/utils/format";

type FormValues = {
  search: string;
  period?: {
    startDate: Date;
    endDate: Date;
    key: string;
  }[];
};

export function usePendingBusiness() {
  const navigate = useNavigate();

  const { control, watch, reset, getValues } = useForm<FormValues>({
    defaultValues: {
      search: "",
      period: undefined,
    },
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmpresa, setSelectedEmpresa] = useState<Empresa | null>(null);
  const [showStatusOptions, setShowStatusOptions] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const empresaService = useEmpresaService();
  const inativarAprovar = useInativarAprovarService();
  const statusService = useStatusService();

  const currentFilters = useRef<{
    search?: string;
    startDate?: string;
    endDate?: string;
  }>({});

  const showPopupMessage = (message: string, type: "success" | "error") => {
    setMessage(message);
    setMessageType(type);
    setShowMessage(true);
  };

  const closePopupMessage = () => {
    setShowMessage(false);
  };

  const loadEmpresas = async (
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

      const response = await empresaService.listarEmpresas({
        size: itemsPerPage,
        page: page,
        search: searchParam,
        startDate,
        endDate,
      });

      setEmpresas(response.data || []);
      setTotalData(response.totalData);
      setTotalPages(response.totalPages);
      setCurrentPage(page);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao carregar empresas";

      setError(message);
      console.error("Erro ao carregar empresas:", err);
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    loadEmpresas(1);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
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
  }, [watch]);

  const handlePageChange = (newPage: number) => {
    loadEmpresas(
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

  const statusSolicitacaoEmpresa = [
    { label: "Em analise Lybber", value: 1 },
    { label: "Em analise prefeitura", value: 2 },
    { label: "Validado Prefeitura", value: 3 },
    { label: "Recusado", value: 4 },
  ];

  const getStatusSolicitacaoLabel = (value: number) => {
    const status = statusSolicitacaoEmpresa.find((item) => item.value === value);
    return status ? status.label : "Desconhecido";
  };

  const handleStatusChange = async (newStatus: number, empresaId: number) => {
    if (selectedEmpresa) {
      try {
        await statusService.mudarStatus({
          empresaId: empresaId,
          statusSolicitacaoEmpresa: newStatus,
        });
        setShowStatusOptions(false);

        loadEmpresas(
          currentPage,
          currentFilters.current.search,
          currentFilters.current.startDate,
          currentFilters.current.endDate,
        );

        showPopupMessage("Status da empresa atualizado com sucesso!", "success");
      } catch (error) {
        console.error("Erro ao atualizar status:", error);
        showPopupMessage("Erro ao atualizar status da empresa", "error");
      }
    }
  };

  const handleAprovarEmpresa = async (idUsuario: number) => {
    try {
      await inativarAprovar.inativarAprovar(idUsuario, 99);

      loadEmpresas(
        currentPage,
        currentFilters.current.search,
        currentFilters.current.startDate,
        currentFilters.current.endDate,
      );

      showPopupMessage("Empresa aprovada com sucesso!", "success");
    } catch (error) {
      console.error("Erro ao aprovar usuario:", error);
      showPopupMessage("Erro ao aprovar empresa", "error");
    }
  };

  const handleInativarEmpresa = async (idUsuario: number) => {
    try {
      await inativarAprovar.inativarAprovar(idUsuario, 98);
      loadEmpresas(
        currentPage,
        currentFilters.current.search,
        currentFilters.current.startDate,
        currentFilters.current.endDate,
      );

      showPopupMessage("Empresa inativada com sucesso!", "success");
    } catch (error) {
      console.error("Erro ao inativar usuario:", error);
      showPopupMessage("Erro ao inativar empresa", "error");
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
    empresas,
    totalData,
    totalPages,
    selectedEmpresa,
    setSelectedEmpresa,
    showStatusOptions,
    setShowStatusOptions,
    showMessage,
    message,
    messageType,
    handleClinkOnUser,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
    getStatusSolicitacaoLabel,
    handleStatusChange,
    handleAprovarEmpresa,
    handleInativarEmpresa,
    showPopupMessage,
    closePopupMessage,
    statusSolicitacaoEmpresa,
  };
}

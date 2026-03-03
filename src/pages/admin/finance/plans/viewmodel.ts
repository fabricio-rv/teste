import { useEffect, useState } from "react";
import type { Plano } from "@/repository/http/planos";
import { usePlanoService } from "@/services/planos";

export function usePlans() {
  const [isOpen, setIsOpen] = useState(false);
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { listarPlanos } = usePlanoService();

  useEffect(() => {
    const fetchPlanos = async () => {
      try {
        setLoading(true);
        const resp = await listarPlanos();
        setPlanos(resp.data);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro desconhecido";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchPlanos();
  }, [listarPlanos]);

  return {
    isOpen,
    setIsOpen,
    planos,
    loading,
    error,
  };
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTicketService } from "@/services/ticket";
import type { TicketResumo, TicketStatus } from "../types/ticket";
import { TICKET_STATUS_ORDER } from "../types/ticket";

const DEFAULT_LIMIT = 100;

const STATUS_MAP: Record<number, TicketStatus> = {
  0: "Aberto",
  1: "EmAndamento",
  2: "Resolvido",
  3: "Fechado",
  4: "Cancelado",
};

function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function getDefaultPeriodo() {
  const today = new Date();
  const fim = endOfDay(today);
  const inicio = startOfDay(new Date(today));
  inicio.setDate(inicio.getDate() - 30);
  return { inicio, fim };
}

type Periodo = { inicio: Date; fim: Date };

export function useTicketsList(options?: { limit?: number }) {
  const [tickets, setTickets] = useState<TicketResumo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(options?.limit ?? DEFAULT_LIMIT);
  const [statusFiltro, setStatusFiltro] = useState<any>("Aberto");
  const [solicitanteFiltro, setSolicitanteFiltro] = useState("");
  const [ticketFiltro, setTicketFiltro] = useState("");
  const [periodo, setPeriodo] = useState<Periodo>(getDefaultPeriodo);
  const [lastLoadedAt, setLastLoadedAt] = useState<Date | null>(null);
  const ticketServiceRef = useRef(useTicketService());
  const { listarTickets } = ticketServiceRef.current;

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listarTickets({
        status: statusFiltro,
        limite: limit,
      });
      const mapped: TicketResumo[] = data.map((t) => ({
        id: String(t.id),
        titulo: t.titulo,
        status: (typeof t.status === "number" ? STATUS_MAP[t.status] : t.status) as TicketStatus,
        criadoEm: t.criadoEm,
        atualizadoEm: t.atualizadoEm,
        fechadoEm: t.fechadoEm,
        codigoEmpresa: t.codigoEmpresa ?? null,
        criadoPorUsuarioId: String(t.criadoPorUsuarioId),
        solicitante: t.solicitante
          ? {
              id: null,
              nomeCompleto: t.solicitante.nomeCompleto ?? null,
              email: t.solicitante.email ?? null,
            }
          : null,
      }));
      setTickets(mapped);
      setLastLoadedAt(new Date());
    } catch (err: any) {
      const message = err?.message || "Não foi possível carregar os tickets.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [limit, statusFiltro]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const normalizedPeriodo = useMemo(() => {
    const inicioTime = periodo.inicio.getTime();
    const fimTime = periodo.fim.getTime();
    if (inicioTime <= fimTime) return periodo;
    return { inicio: periodo.fim, fim: periodo.inicio };
  }, [periodo]);

  const filteredTickets = useMemo(() => {
    const solicitanteTerm = solicitanteFiltro.trim().toLowerCase();
    const ticketTerm = ticketFiltro.trim().toLowerCase();
    const startMs = normalizedPeriodo.inicio.getTime();
    const endMs = normalizedPeriodo.fim.getTime();

    return tickets.filter((ticket) => {
      if (statusFiltro && ticket.status !== statusFiltro) return false;

      const criadoEm = new Date(ticket.criadoEm).getTime();
      if (!Number.isNaN(criadoEm)) {
        if (criadoEm < startMs || criadoEm > endMs) {
          return false;
        }
      }

      if (solicitanteTerm) {
        const alvo = [
          ticket.solicitante?.nomeCompleto,
          ticket.solicitante?.email,
          ticket.criadoPorUsuarioId,
        ]
          .filter(Boolean)
          .map((value) => value!.toString().toLowerCase());
        const hasMatch = alvo.some((value) => value.includes(solicitanteTerm));
        if (!hasMatch) return false;
      }

      if (ticketTerm) {
        if (!ticket.titulo.toLowerCase().includes(ticketTerm)) {
          return false;
        }
      }

      return true;
    });
  }, [tickets, statusFiltro, solicitanteFiltro, ticketFiltro, normalizedPeriodo]);

  const toggleStatus = useCallback((status: TicketStatus) => {
    setStatusFiltro((prev: TicketStatus | null) => (prev === status ? null : status));
  }, []);

  const clearFilters = useCallback(() => {
    setStatusFiltro("Aberto");
    setSolicitanteFiltro("");
    setTicketFiltro("");
    setPeriodo(getDefaultPeriodo());
  }, []);

  const upsertTicket = useCallback((ticket: TicketResumo) => {
    setTickets((prev) => {
      const exists = prev.findIndex((item) => item.id === ticket.id);
      if (exists >= 0) {
        const clone = [...prev];
        clone[exists] = ticket;
        return clone;
      }
      return [ticket, ...prev];
    });
  }, []);

  return {
    tickets: filteredTickets,
    total: filteredTickets.length,
    loading,
    error,
    statusFiltro,
    toggleStatus,
    setStatusFiltro,
    solicitanteFiltro,
    setSolicitanteFiltro,
    ticketFiltro,
    setTicketFiltro,
    periodo: normalizedPeriodo,
    setPeriodo,
    clearFilters,
    refresh: fetchTickets,
    setLimit,
    limit,
    lastLoadedAt,
    insertTicket: upsertTicket,
    rawTickets: tickets,
    allStatuses: TICKET_STATUS_ORDER,
  };
}

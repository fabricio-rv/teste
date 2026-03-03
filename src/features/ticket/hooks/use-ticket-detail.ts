"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AxiosAdapter } from "@/infra/http/axios";
import { TicketRepository } from "@/repository/http/ticket";
import type { TicketAnexoUpload, TicketStatus } from "../types/ticket";

const STATUS_MAP: Record<number, TicketStatus> = {
  0: "Aberto",
  1: "EmAndamento",
  2: "Resolvido",
  3: "Fechado",
  4: "Cancelado",
};

// Which statuses can transition to which
const STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  Aberto: ["EmAndamento", "Cancelado"],
  EmAndamento: ["Resolvido", "Cancelado"],
  Resolvido: ["Fechado", "EmAndamento"],
  Fechado: [],
  Cancelado: [],
};

export interface TicketAnexoData {
  id: string;
  nomeArquivo: string;
  contentType: string;
  tamanhoBytes: number;
}

export interface TicketNotaData {
  id: string;
  autorId: string | null;
  autorNome?: string | null;
  conteudo: string;
  ehInterno: boolean;
  criadoEm: string;
  anexos: TicketAnexoData[];
}

export interface TicketDetalheData {
  id: string;
  numero: string;
  codigoEmpresa: string | null;
  titulo: string;
  descricao: string | null;
  status: TicketStatus;
  criadoPorUsuarioId: string;
  criadoEm: string;
  atualizadoEm: string | null;
  fechadoEm: string | null;
  solicitante: {
    id: string | null;
    nomeCompleto: string | null;
    email: string | null;
  } | null;
  notas: TicketNotaData[];
  anexos: TicketAnexoData[];
}

export function useTicketDetail(ticketId: string) {
  const [ticket, setTicket] = useState<TicketDetalheData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const repoRef = useRef(new TicketRepository(new AxiosAdapter()));

  const mapTicket = useCallback(
    (raw: any): TicketDetalheData => ({
      id: String(raw.id),
      numero: String(raw.numero ?? raw.id),
      codigoEmpresa: raw.codigoEmpresa || null,
      titulo: raw.titulo,
      descricao: raw.descricao ?? null,
      status:
        typeof raw.status === "number"
          ? (STATUS_MAP[raw.status] ?? "Aberto")
          : (raw.status as TicketStatus),
      criadoPorUsuarioId: String(raw.criadoPorUsuarioId),
      criadoEm: raw.criadoEm,
      atualizadoEm: raw.atualizadoEm ?? null,
      fechadoEm: raw.fechadoEm ?? null,
      solicitante: raw.solicitante
        ? {
            id: raw.solicitante.id != null ? String(raw.solicitante.id) : null,
            nomeCompleto: raw.solicitante.nomeCompleto ?? null,
            email: raw.solicitante.email ?? null,
          }
        : null,
      notas: (raw.notas ?? []).map((n: any) => ({
        id: String(n.id),
        autorId: n.autorId != null ? String(n.autorId) : null,
        autorNome: n.autorNome ?? null,
        conteudo: n.conteudo,
        ehInterno: n.ehInterno,
        criadoEm: n.criadoEm,
        anexos: (n.anexos ?? []).map((a: any) => ({
          id: String(a.id),
          nomeArquivo: a.nomeArquivo,
          contentType: a.contentType,
          tamanhoBytes: a.tamanhoBytes,
        })),
      })),
      anexos: (raw.anexos ?? []).map((a: any) => ({
        id: String(a.id),
        nomeArquivo: a.nomeArquivo,
        contentType: a.contentType,
        tamanhoBytes: a.tamanhoBytes,
      })),
    }),
    [],
  );

  const fetchTicket = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await repoRef.current.obterTicket(Number(ticketId));
      if (!response.sucesso) throw new Error(response.mensagem);
      setTicket(mapTicket(response.data));
    } catch (err: any) {
      setError(err?.message || "Não foi possível carregar o ticket.");
    } finally {
      setLoading(false);
    }
  }, [ticketId, mapTicket]);

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  const updateStatus = useCallback(
    async (novoStatus: TicketStatus) => {
      if (!ticket) return;
      setSavingStatus(true);
      try {
        const statusNumerico = Object.entries(STATUS_MAP).find(([, v]) => v === novoStatus)?.[0];
        const response = await repoRef.current.atualizarStatus(
          Number(ticket.id),
          Number(statusNumerico),
        );
        if (!response.sucesso) throw new Error(response.mensagem);
        setTicket((prev) =>
          prev
            ? {
                ...prev,
                status: novoStatus,
                atualizadoEm: new Date().toISOString(),
              }
            : prev,
        );
      } finally {
        setSavingStatus(false);
      }
    },
    [ticket],
  );

  const addNote = useCallback(
    async (conteudo: string, ehInterno: boolean, anexos: TicketAnexoUpload[]) => {
      if (!ticket) return;
      setSavingNote(true);
      try {
        const response = await repoRef.current.adicionarNota(Number(ticket.id), {
          conteudo,
          ehInterno,
          anexos,
        });
        if (!response.sucesso) throw new Error(response.mensagem);
        const raw = (response.data as any)?.data ?? response.data;
        setTicket(mapTicket(raw));
      } finally {
        setSavingNote(false);
      }
    },
    [ticket, mapTicket],
  );

  const downloadAttachment = useCallback(
    async (anexoId: string): Promise<Blob | null> => {
      if (!ticket) return null;
      return repoRef.current.downloadAnexo(Number(ticket.id), Number(anexoId));
    },
    [ticket],
  );

  const downloadNoteAttachment = useCallback(
    async (notaId: string, anexoId: string): Promise<Blob | null> => {
      if (!ticket) return null;
      return repoRef.current.downloadAnexoNota(Number(ticket.id), Number(notaId), Number(anexoId));
    },
    [ticket],
  );

  const addAttachments = useCallback(
    async (uploads: TicketAnexoUpload[]) => {
      if (!ticket) return;
      const response = await repoRef.current.adicionarAnexos(Number(ticket.id), {
        anexos: uploads,
      });
      if (!response.sucesso) throw new Error(response.mensagem);
      const raw = (response.data as any)?.data ?? response.data;
      setTicket(mapTicket(raw));
    },
    [ticket, mapTicket],
  );

  const availableStatuses = ticket ? STATUS_TRANSITIONS[ticket.status] : [];

  return {
    ticket,
    loading,
    error,
    refresh: fetchTicket,
    savingStatus,
    savingNote,
    updateStatus,
    addNote,
    availableStatuses,
    canCreateInternalNote: true, // adjust based on user role if needed
    downloadAttachment,
    downloadNoteAttachment,
    addAttachments,
    isAdministrador: true, // adjust based on user role if needed
  };
}

"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { TicketCreateModal } from "@/features/ticket/components/ticket-create-modal";
import { TicketFilters } from "@/features/ticket/components/ticket-filters";
import { TicketsTable } from "@/features/ticket/components/ticket-table";
import { useTicketsList } from "@/features/ticket/hooks/use-tickets-list";
import { type TicketStatus } from "../types/ticket";

export function TicketsPage() {
  const {
    tickets,
    loading,
    error,
    statusFiltro,
    toggleStatus,
    periodo,
    setPeriodo,
    clearFilters,
    refresh,
    lastLoadedAt,
    insertTicket,
    allStatuses,
  } = useTicketsList();

  const [createModalOpen, setCreateModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        category="Suporte"
        title="Central de tickets"
        description="Visualize solicitações recentes, aplique filtros rápidos e acompanhe o status em tempo real."
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-primary/90"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
          </svg>
          Novo ticket
        </button>
      </div>

      <TicketFilters
        statuses={statusFiltro}
        allStatuses={allStatuses}
        onToggleStatus={toggleStatus}
        periodo={periodo}
        onPeriodoChange={setPeriodo}
        onClear={clearFilters}
        onRefresh={refresh}
        loading={loading}
      />

      <TicketsTable tickets={tickets} loading={loading} error={error} lastUpdated={lastLoadedAt} />

      <TicketCreateModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreated={(ticket) => {
          insertTicket({
            id: String(ticket.id),
            titulo: ticket.titulo,
            status: ticket.status as TicketStatus,
            criadoEm: ticket.criadoEm,
            atualizadoEm: null,
            fechadoEm: null,
            codigoEmpresa: null,
            criadoPorUsuarioId: String(ticket.criadoPorUsuarioId),
            solicitante: ticket.solicitante
              ? {
                  id: null,
                  nomeCompleto: ticket.solicitante.nomeCompleto ?? null,
                  email: ticket.solicitante.email ?? null,
                }
              : null,
          });
          setCreateModalOpen(false);
        }}
      />
    </div>
  );
}

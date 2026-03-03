import clsx from "clsx";
import { useNavigate } from "react-router-dom";
import type { TicketResumo, TicketStatus } from "../types/ticket";

// import { Spinner } from '../ui/spinner'

interface TicketsTableProps {
  tickets: TicketResumo[];
  loading: boolean;
  error?: string | null;
  lastUpdated?: Date | null;
  empresasPorCodigo?: Record<string, string>;
}

const STATUS_COLORS: Record<TicketStatus, string> = {
  Aberto: "bg-primary/10 text-primary",
  EmAndamento: "bg-amber-100 text-amber-700",
  Resolvido: "bg-emerald-100 text-emerald-700",
  Fechado: "bg-muted text-muted-foreground",
  Cancelado: "bg-secondary/10 text-secondary",
};

const STATUS_LABELS: Record<TicketStatus, string> = {
  Aberto: "Aberto",
  EmAndamento: "Em andamento",
  Resolvido: "Resolvido",
  Fechado: "Finalizado",
  Cancelado: "Cancelado",
};

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TicketsTable({
  tickets,
  loading,
  error,
  lastUpdated,
  empresasPorCodigo,
}: TicketsTableProps) {
  const empty = tickets.length === 0 && !loading;

  const navigate = useNavigate();

  return (
    <section className="mt-6 rounded-3xl border border-muted/60 bg-white shadow-sm ring-1 ring-black/5 dark:bg-bg">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-muted/50 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-fg">Tickets ({tickets.length})</p>
          {lastUpdated ? (
            <p className="text-xs text-muted-foreground">
              Atualizado às{" "}
              {lastUpdated.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
            </p>
          ) : null}
        </div>
        {loading ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 px-3 py-1 text-xs text-primary">
            Carregando
          </div>
        ) : null}
      </header>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto text-left text-sm text-fg">
          <thead className="bg-bg/70 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-semibold">Ticket</th>
              <th className="px-5 py-3 font-semibold">Empresa</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Solicitante</th>
              <th className="px-5 py-3 font-semibold">Criado</th>
              <th className="px-5 py-3 font-semibold">Atualizado</th>
              <th className="px-5 py-3" aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr
                key={ticket.id}
                className="border-t border-muted/40 text-sm transition hover:bg-primary/5"
              >
                <td className="px-5 py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-fg">{ticket.id}</span>
                    <span className="text-xs text-muted-foreground">{ticket.titulo}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm">
                  <span className="font-medium">
                    {ticket.codigoEmpresa
                      ? (empresasPorCodigo?.[ticket.codigoEmpresa.trim()] ?? ticket.codigoEmpresa)
                      : "—"}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={clsx(
                      "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
                      STATUS_COLORS[ticket.status],
                    )}
                  >
                    {STATUS_LABELS[ticket.status]}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col">
                    <span className="font-medium text-fg">
                      {ticket.solicitante?.nomeCompleto || "—"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {ticket.solicitante?.email || ticket.criadoPorUsuarioId || ""}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-muted-foreground">
                  {formatDate(ticket.criadoEm)}
                </td>
                <td className="px-5 py-4 text-sm text-muted-foreground">
                  {formatDate(ticket.atualizadoEm)}
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    onClick={() => navigate(`/admin/tickets/${encodeURIComponent(ticket.id)}`)}
                    className="inline-flex items-center gap-2 rounded-full border border-muted/50 px-3 py-1 text-xs font-semibold text-muted-foreground transition hover:border-primary hover:text-primary"
                  >
                    Detalhes
                  </button>
                </td>
              </tr>
            ))}
            {empty ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-sm text-muted-foreground">
                  Nenhum ticket encontrado com os filtros selecionados.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {error ? (
        <div className="border-t border-secondary/20 bg-secondary/5 px-5 py-3 text-sm text-secondary">
          {error}
        </div>
      ) : null}
    </section>
  );
}

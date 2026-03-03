import clsx from "clsx";
import { DateInputBR } from "@/components/controls/date-input-br";
import type { TicketStatus } from "../types/ticket";

const STATUS_LABELS: Record<TicketStatus, string> = {
  Aberto: "Aberto",
  EmAndamento: "Em andamento",
  Resolvido: "Resolvido",
  Fechado: "Finalizado",
  Cancelado: "Cancelado",
};

interface TicketFiltersProps {
  statuses: TicketStatus | null;
  allStatuses: TicketStatus[];
  onToggleStatus: (status: TicketStatus) => void;
  periodo: { inicio: Date; fim: Date };
  onPeriodoChange: (periodo: { inicio: Date; fim: Date }) => void;
  onClear: () => void;
  onRefresh: () => void;
  loading?: boolean;
}

function parseIsoDate(value: string, fallback: Date) {
  const parts = value.split("-").map(Number);
  if (parts.length !== 3) return fallback;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day)
    return fallback;
  return date;
}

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

export function TicketFilters({
  statuses,
  allStatuses,
  onToggleStatus,
  periodo,
  onPeriodoChange,
  onClear,
  onRefresh,
  loading,
}: TicketFiltersProps) {
  return (
    <section className="mt-6 rounded-3xl border border-muted/60 bg-white/80 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur dark:bg-bg">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Status
          </p>
          <div className="flex flex-wrap gap-2">
            {allStatuses.map((status) => {
              const active = statuses === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onToggleStatus(status)}
                  className={clsx(
                    "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
                    active
                      ? "border-primary bg-primary/10 text-primary shadow"
                      : "border-muted/60 text-muted-foreground hover:border-primary/40 hover:text-primary",
                  )}
                >
                  {STATUS_LABELS[status]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 hidden">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Período
          </p>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2 rounded-2xl border border-muted/50 bg-white px-3 py-1.5 text-muted-foreground dark:bg-bg">
              <span className="text-xs uppercase">De</span>
              <DateInputBR
                value={periodo.inicio}
                onChange={(iso) => {
                  if (!iso) return;
                  const parsed = startOfDay(parseIsoDate(iso, periodo.inicio));
                  onPeriodoChange({ inicio: parsed, fim: periodo.fim });
                }}
                variant="bare"
                className="bg-transparent text-sm text-fg focus:outline-none"
              />
            </label>
            <span className="text-muted-foreground">até</span>
            <label className="flex items-center gap-2 rounded-2xl border border-muted/50 bg-white px-3 py-1.5 text-muted-foreground dark:bg-bg">
              <span className="text-xs uppercase">Até</span>
              <DateInputBR
                value={periodo.fim}
                onChange={(iso) => {
                  if (!iso) return;
                  const parsed = endOfDay(parseIsoDate(iso, periodo.fim));
                  onPeriodoChange({ inicio: periodo.inicio, fim: parsed });
                }}
                variant="bare"
                className="bg-transparent text-sm text-fg focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onClear}
          className="text-xs font-semibold uppercase tracking-wide text-muted-foreground transition hover:text-secondary"
        >
          Limpar filtros
        </button>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white shadow hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={loading}
        >
          {loading ? "Atualizando..." : "Atualizar lista"}
          {!loading && (
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v6h6M20 20v-6h-6M5 19A9 9 0 0 1 19 5"
              />
            </svg>
          )}
        </button>
      </div>
    </section>
  );
}

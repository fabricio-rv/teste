"use client";
import * as Popover from "@radix-ui/react-popover";
import clsx from "clsx";
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { Calendar } from "lucide-react";
import type { ChangeEvent, HTMLAttributes } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

const displayFromValue = (value?: string | Date | null) => {
  if (!value) return "";
  const date = value instanceof Date ? value : parseIso(value);
  if (!date) return "";
  return formatDisplay(date);
};

const formatDisplay = (date: Date) => {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const parseIso = (value: string) => {
  const parts = value.split("-");
  if (parts.length !== 3) return null;
  const [year, month, day] = parts.map(Number);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day)
    return null;
  return date;
};

const parseDisplayToIso = (display: string) => {
  const match = display.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const day = Number(dd);
  const month = Number(mm);
  const year = Number(yyyy);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day)
    return null;
  const isoMonth = String(month).padStart(2, "0");
  const isoDay = String(day).padStart(2, "0");
  return `${year}-${isoMonth}-${isoDay}`;
};

const applyMask = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

type DateInputBRProps = {
  id?: string;
  name?: string;
  value?: string | Date | null;
  onChange?: (isoDate: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  variant?: "default" | "bare";
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  withCalendar?: boolean;
};

export function DateInputBR({
  id,
  name,
  value,
  onChange,
  placeholder = "dd/mm/aaaa",
  disabled,
  className,
  variant = "default",
  inputMode = "numeric",
  autoComplete = "off",
  withCalendar = true,
}: DateInputBRProps) {
  const [display, setDisplay] = useState(() => displayFromValue(value));
  const lastIso = useRef(display ? (parseDisplayToIso(display) ?? "") : "");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const parsed = displayFromValue(value);
    const base = parsed ? parseDisplayToIso(parsed) : null;
    return base ? (parseIso(base) ?? new Date()) : new Date();
  });

  const resolvedClasses = useMemo(
    () =>
      clsx(
        variant === "default"
          ? "h-12 w-full rounded-full border border-muted/60 bg-white px-4 pr-12 text-sm text-fg shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-bg"
          : "bg-transparent text-sm text-fg focus:outline-none border-none px-0 py-0",
        className,
      ),
    [className, variant],
  );

  useEffect(() => {
    const nextDisplay = displayFromValue(value);
    setDisplay(nextDisplay);
    lastIso.current = nextDisplay ? (parseDisplayToIso(nextDisplay) ?? "") : "";
    if (nextDisplay) {
      const parsed = parseDisplayToIso(nextDisplay);
      const d = parsed ? parseIso(parsed) : null;
      if (d) setViewMonth(d);
    }
  }, [value]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const cursor = event.target.selectionStart ?? raw.length;
    const masked = applyMask(raw);
    setDisplay(masked);

    if (masked.length === 0) {
      lastIso.current = "";
      onChange?.("");
      return;
    }

    const iso = parseDisplayToIso(masked);
    if (iso) {
      lastIso.current = iso;
      onChange?.(iso);
    }

    // preserva posição do cursor para permitir editar cada campo (dia/mês/ano) individualmente
    const delta = masked.length - raw.length;
    const nextPos = Math.max(0, Math.min(masked.length, cursor + delta));
    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.setSelectionRange(nextPos, nextPos);
      }
    });
  };

  const handleBlur = () => {
    if (!display) {
      lastIso.current = "";
      onChange?.("");
      return;
    }

    const iso = parseDisplayToIso(display);
    if (iso) {
      lastIso.current = iso;
      onChange?.(iso);
    }
    // Se estiver parcial/ inválido, mantém o que o usuário digitou para permitir ajustes pontuais (não limpa mais o campo).
  };

  const handleSelect = (date: Date) => {
    const isoMonth = String(date.getMonth() + 1).padStart(2, "0");
    const isoDay = String(date.getDate()).padStart(2, "0");
    const iso = `${date.getFullYear()}-${isoMonth}-${isoDay}`;
    lastIso.current = iso;
    setDisplay(formatDisplay(date));
    onChange?.(iso);
    setOpen(false);
  };

  const renderCalendar = () => {
    const start = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 0 });
    const days: Date[] = [];
    for (let day = start; day <= end; day = addDays(day, 1)) {
      days.push(day);
    }

    const selectedDate = lastIso.current ? parseIso(lastIso.current) : null;

    return (
      <div className="w-72 rounded-2xl border border-muted/50 bg-white p-3 shadow-lg ring-1 ring-black/5 dark:bg-bg">
        <div className="mb-3 flex items-center justify-between text-sm font-semibold text-fg">
          <button
            type="button"
            className="rounded-md px-2 py-1 text-muted-foreground hover:bg-muted/40"
            onClick={() => setViewMonth((prev) => addMonths(prev, -1))}
          >
            ◀
          </button>
          <span className="text-center text-sm font-semibold">
            {viewMonth.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
          </span>
          <button
            type="button"
            className="rounded-md px-2 py-1 text-muted-foreground hover:bg-muted/40"
            onClick={() => setViewMonth((prev) => addMonths(prev, 1))}
          >
            ▶
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase text-muted-foreground">
          {["D", "S", "T", "Q", "Q", "S", "S"].map((d, idx) => (
            <div key={`${d}-${idx}`}>{d}</div>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1 text-sm">
          {days.map((day) => {
            const isOutside = !isSameMonth(day, viewMonth);
            const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => handleSelect(day)}
                className={clsx(
                  "h-9 rounded-md text-center transition",
                  isSelected && "bg-primary text-white shadow",
                  !isSelected && !isOutside && "hover:bg-muted/60 text-fg",
                  isOutside && "text-muted-foreground/70 hover:bg-muted/30",
                )}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const inputElement = (
    <input
      ref={inputRef}
      id={id}
      name={name}
      type="text"
      inputMode={inputMode}
      autoComplete={autoComplete}
      pattern="\d{2}/\d{2}/\d{4}"
      placeholder={placeholder}
      value={display}
      onChange={handleChange}
      onBlur={handleBlur}
      disabled={disabled}
      className={resolvedClasses}
    />
  );

  if (!withCalendar) return <div className="relative flex w-full items-center">{inputElement}</div>;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <div className="relative flex w-full items-center">
        {inputElement}
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-label="Abrir calendário"
            className="absolute right-3 flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted/40"
          >
            <Calendar className="h-4 w-4" aria-hidden />
          </button>
        </Popover.Trigger>
      </div>
      <Popover.Portal>
        <Popover.Content sideOffset={8} align="start" className="z-50">
          {renderCalendar()}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

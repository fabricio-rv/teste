"use client";

import {
  type CSSProperties,
  type DragEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTicketDetail } from "../hooks/use-ticket-detail";
import type { TicketAnexoUpload, TicketStatus } from "../types/ticket";

const STATUS_LABELS: Record<TicketStatus, string> = {
  Aberto: "Aberto",
  EmAndamento: "Em andamento",
  Resolvido: "Resolvido",
  Fechado: "Finalizado",
  Cancelado: "Cancelado",
};

const STATUS_COLORS: Record<TicketStatus, string> = {
  Aberto: "bg-primary/10 text-primary",
  EmAndamento: "bg-amber-100 text-amber-700",
  Resolvido: "bg-emerald-100 text-emerald-700",
  Fechado: "bg-muted text-muted-foreground",
  Cancelado: "bg-secondary/10 text-secondary",
};

const MAX_ANEXO_BYTES = 10 * 1024 * 1024;
const TIPOS_PERMITIDOS = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "video/mp4",
  "application/octet-stream",
];

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatBytes(bytes?: number | null) {
  if (!bytes || Number.isNaN(bytes)) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index++;
  }
  return `${value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`;
}

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result?.toString() ?? "";
      resolve(result.includes(",") ? (result.split(",").pop() ?? "") : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

function normalizarContentType(tipo: string) {
  const lower = (tipo || "application/octet-stream").toLowerCase();
  return lower === "image/jpg" ? "image/jpeg" : lower;
}

function hashStringToHue(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 360;
}

function getUserColor(
  id?: string | null,
  nome?: string | null,
): { dotStyle: CSSProperties; labelStyle: CSSProperties } {
  const hue = hashStringToHue((id || nome || "anon").trim());
  return {
    dotStyle: { backgroundColor: `hsl(${hue} 75% 48%)` },
    labelStyle: { color: `hsl(${hue} 78% 32%)` },
  };
}

type LocalAnexo = TicketAnexoUpload & { tamanhoBytes: number };

function SectionCard({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-muted/60 bg-white p-5 shadow-sm ring-1 ring-black/5 dark:bg-bg">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-fg">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-muted/50 px-4 py-1.5 text-sm font-semibold text-muted-foreground transition hover:border-primary hover:text-primary"
    >
      <svg
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
      Voltar para lista
    </button>
  );
}

function RefreshButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-sm font-semibold text-primary hover:underline"
    >
      Atualizar
    </button>
  );
}

export function TicketDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    ticket,
    loading,
    error,
    refresh,
    savingStatus,
    savingNote,
    updateStatus,
    addNote,
    availableStatuses,
    canCreateInternalNote,
    downloadAttachment,
    downloadNoteAttachment,
    addAttachments,
    isAdministrador,
  } = useTicketDetail(id!);

  const [notaTexto, setNotaTexto] = useState("");
  const [notaInterna, setNotaInterna] = useState(false);
  const [notaAnexos, setNotaAnexos] = useState<LocalAnexo[]>([]);
  const [uploadingAnexos, setUploadingAnexos] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadingNotaAnexoId, setDownloadingNotaAnexoId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; nome: string } | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const showFeedback = useCallback((type: "success" | "error", message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 3000);
  }, []);

  useEffect(() => {
    if (!canCreateInternalNote && notaInterna) setNotaInterna(false);
  }, [canCreateInternalNote, notaInterna]);

  const visibleNotes = useMemo(() => {
    if (!ticket?.notas) return [];
    const sorted = [...ticket.notas].sort(
      (a, b) => new Date(a.criadoEm).getTime() - new Date(b.criadoEm).getTime(),
    );
    return isAdministrador ? sorted : sorted.filter((n) => !n.ehInterno);
  }, [ticket?.notas, isAdministrador]);

  const processFiles = useCallback(
    async (fileList: FileList | File[]): Promise<LocalAnexo[]> => {
      const uploads: LocalAnexo[] = [];
      for (const file of Array.from(fileList)) {
        const contentType = normalizarContentType(file.type);
        if (file.size > MAX_ANEXO_BYTES) {
          showFeedback("error", `${file.name} excede o limite de 10 MB.`);
          continue;
        }
        if (!TIPOS_PERMITIDOS.includes(contentType)) {
          showFeedback("error", `Tipo não permitido: ${file.type}`);
          continue;
        }
        try {
          const base64Conteudo = await toBase64(file);
          uploads.push({
            nomeArquivo: file.name,
            contentType,
            base64Conteudo,
            tamanhoBytes: file.size,
          });
        } catch {
          showFeedback("error", `Não foi possível ler ${file.name}.`);
        }
      }
      return uploads;
    },
    [showFeedback],
  );

  // ── Download helpers ──────────────────────────────────────────────────────────
  const openBlob = (blob: Blob, nome: string, contentType: string) => {
    const url = URL.createObjectURL(blob);
    // For images, open lightbox; otherwise trigger download
    if (contentType.startsWith("image/")) {
      setLightbox({ url, nome });
    } else {
      const link = document.createElement("a");
      link.href = url;
      link.download = nome;
      link.target = "_blank";
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    }
  };

  const handleDownloadAnexo = async (anexoId: string, nomeArquivo: string, contentType: string) => {
    setDownloadingId(anexoId);
    try {
      const blob = await downloadAttachment(anexoId);
      if (!blob) {
        showFeedback("error", "Não foi possível baixar o anexo.");
        return;
      }
      openBlob(blob, nomeArquivo, contentType);
    } catch {
      showFeedback("error", "Erro ao abrir o anexo.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadNotaAnexo = async (
    notaId: string,
    anexoId: string,
    nomeArquivo: string,
    contentType: string,
  ) => {
    const key = `${notaId}:${anexoId}`;
    setDownloadingNotaAnexoId(key);
    try {
      const blob = await downloadNoteAttachment(notaId, anexoId);
      if (!blob) {
        showFeedback("error", "Não foi possível baixar o anexo.");
        return;
      }
      openBlob(blob, nomeArquivo, contentType);
    } catch {
      showFeedback("error", "Erro ao baixar o anexo da nota.");
    } finally {
      setDownloadingNotaAnexoId(null);
    }
  };

  const handleUploadAnexosTicket = useCallback(
    async (files: FileList | File[]) => {
      const uploads = await processFiles(files);
      if (!uploads.length) return;
      setUploadingAnexos(true);
      try {
        await addAttachments(uploads);
        showFeedback("success", "Anexos enviados.");
      } catch {
        showFeedback("error", "Não foi possível enviar os anexos.");
      } finally {
        setUploadingAnexos(false);
      }
    },
    [addAttachments, processFiles, showFeedback],
  );

  const handleNotaFiles = useCallback(
    async (files: FileList | File[]) => {
      const uploads = await processFiles(files);
      if (uploads.length) setNotaAnexos((prev) => [...prev, ...uploads]);
    },
    [processFiles],
  );

  const handleTicketDrop = useCallback(
    async (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (e.dataTransfer.files?.length) await handleUploadAnexosTicket(e.dataTransfer.files);
    },
    [handleUploadAnexosTicket],
  );

  const handleNotaDrop = useCallback(
    async (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (e.dataTransfer.files?.length) await handleNotaFiles(e.dataTransfer.files);
    },
    [handleNotaFiles],
  );

  const handleEnviarNota = async () => {
    if (!notaTexto.trim()) return;
    try {
      await addNote(
        notaTexto,
        notaInterna,
        notaAnexos.map(({ nomeArquivo, contentType, base64Conteudo }) => ({
          nomeArquivo,
          contentType,
          base64Conteudo,
        })),
      );
      setNotaTexto("");
      setNotaAnexos([]);
      showFeedback("success", "Nota registrada.");
    } catch {
      showFeedback("error", "Não foi possível registrar a nota.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-100 text-emerald-700"
              : "bg-secondary/10 text-secondary"
          }`}
        >
          {feedback.message}
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Suporte
          </p>
          <h1 className="text-2xl font-bold text-fg">Ticket {ticket?.numero ?? id}</h1>
          <p className="text-sm text-muted-foreground">
            Acompanhe status, notas e ações relacionadas a este ticket.
          </p>
        </div>
        <BackButton onClick={() => navigate("/admin/tickets")} />
      </div>

      {/* Main card */}
      <div className="rounded-3xl border border-muted/60 bg-white p-5 shadow-sm ring-1 ring-black/5 dark:bg-bg">
        {loading ? (
          <p className="text-sm text-muted-foreground">Carregando ticket...</p>
        ) : error ? (
          <div className="space-y-2">
            <p className="text-sm text-secondary">{error}</p>
            <button
              onClick={refresh}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Tentar novamente
            </button>
          </div>
        ) : ticket ? (
          <div className="space-y-5">
            {/* Status + last updated */}
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLORS[ticket.status]}`}
              >
                {STATUS_LABELS[ticket.status]}
              </span>
              <span className="text-sm text-muted-foreground">
                Última atualização {formatDate(ticket.atualizadoEm)}
              </span>
            </div>

            {/* Meta grid */}
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-xs uppercase text-muted-foreground">Empresa</p>
                <p className="text-base font-semibold text-fg">{ticket.codigoEmpresa || "—"}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-muted-foreground">Solicitante</p>
                <p className="text-base font-semibold text-fg">
                  {ticket.solicitante?.nomeCompleto || "—"}
                </p>
                <p className="text-sm text-muted-foreground">{ticket.solicitante?.email || "—"}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-muted-foreground">Criado em</p>
                <p className="text-base font-semibold text-fg">{formatDate(ticket.criadoEm)}</p>
              </div>
            </div>

            {/* Title + description */}
            <div>
              <p className="text-xs uppercase text-muted-foreground">Título</p>
              <p className="text-lg font-semibold text-fg">{ticket.titulo}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-muted-foreground">Descrição</p>
              <p className="whitespace-pre-wrap text-sm text-fg">
                {ticket.descricao || "Sem descrição fornecida."}
              </p>
            </div>

            {/* Attachments */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Anexos</p>
                <RefreshButton onClick={refresh} />
              </div>

              {/* Drop zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleTicketDrop}
                className="rounded-2xl border border-dashed border-muted/70 bg-bg px-4 py-3"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-fg">Adicionar anexos</span>
                  <span className="text-xs text-muted-foreground">
                    Máx. 10 MB cada — arraste ou clique
                  </span>
                </div>
                <label className="flex cursor-pointer items-center justify-center rounded-xl border border-muted/50 bg-white px-3 py-2 text-sm font-semibold text-primary transition hover:border-primary hover:bg-primary/5">
                  <input
                    type="file"
                    className="hidden"
                    multiple
                    accept={TIPOS_PERMITIDOS.join(",")}
                    onChange={(e) => {
                      if (e.target.files?.length) handleUploadAnexosTicket(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  {uploadingAnexos ? "Enviando..." : "Selecionar arquivos"}
                </label>
              </div>

              {ticket.anexos.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum anexo enviado.</p>
              ) : (
                <div className="space-y-2">
                  {ticket.anexos.map((anexo) => {
                    const isImage = anexo.contentType.startsWith("image/");
                    const isDownloading = downloadingId === anexo.id;
                    return (
                      <div
                        key={anexo.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-muted/50 bg-white/80 px-3 py-3"
                      >
                        <div className="min-w-0">
                          <p
                            className="truncate text-sm font-semibold text-fg"
                            title={anexo.nomeArquivo}
                          >
                            {anexo.nomeArquivo}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {anexo.contentType} · {formatBytes(anexo.tamanhoBytes)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleDownloadAnexo(anexo.id, anexo.nomeArquivo, anexo.contentType)
                          }
                          disabled={isDownloading}
                          className="rounded-full border border-muted/60 px-3 py-1 text-xs font-semibold text-fg transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isDownloading ? "Abrindo..." : isImage ? "Visualizar" : "Abrir / baixar"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Ticket não encontrado.</p>
        )}
      </div>

      {ticket && (
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          {/* Notes */}
          <SectionCard title="Notas" action={<RefreshButton onClick={refresh} />}>
            {visibleNotes.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma nota registrada ainda.</p>
            ) : (
              <div className="space-y-4">
                {visibleNotes.map((nota) => {
                  const color = getUserColor(nota.autorId, nota.autorNome);
                  const autorNome =
                    nota.autorNome?.trim() ||
                    (nota.autorId && nota.autorId === ticket.solicitante?.id
                      ? ticket.solicitante?.nomeCompleto
                      : null) ||
                    nota.autorId ||
                    "Sistema";

                  return (
                    <div
                      key={nota.id}
                      className="rounded-2xl border border-muted/50 bg-white/80 p-4 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full" style={color.dotStyle} />
                            <p className="text-sm font-semibold" style={color.labelStyle}>
                              {autorNome}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(nota.criadoEm)}
                          </p>
                        </div>
                        {nota.ehInterno && (
                          <span className="rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary">
                            Interna
                          </span>
                        )}
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-sm text-fg">{nota.conteudo}</p>

                      {nota.anexos.length > 0 && (
                        <div className="mt-3 space-y-2 rounded-2xl border border-muted/50 bg-white px-3 py-3">
                          {nota.anexos.map((anexo) => {
                            const key = `${nota.id}:${anexo.id}`;
                            const isImage = anexo.contentType.startsWith("image/");
                            return (
                              <div
                                key={anexo.id}
                                className="flex flex-wrap items-center justify-between gap-3 text-sm"
                              >
                                <div className="min-w-0">
                                  <p
                                    className="truncate font-semibold text-fg"
                                    title={anexo.nomeArquivo}
                                  >
                                    {anexo.nomeArquivo}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {anexo.contentType} · {formatBytes(anexo.tamanhoBytes)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDownloadNotaAnexo(
                                      nota.id,
                                      anexo.id,
                                      anexo.nomeArquivo,
                                      anexo.contentType,
                                    )
                                  }
                                  disabled={downloadingNotaAnexoId === key}
                                  className="rounded-full border border-muted/60 px-3 py-1 text-xs font-semibold text-fg transition hover:border-primary hover:text-primary disabled:opacity-60"
                                >
                                  {downloadingNotaAnexoId === key
                                    ? "Baixando..."
                                    : isImage
                                      ? "Visualizar"
                                      : "Baixar"}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>

          {/* Quick actions */}
          <SectionCard title="Ações rápidas">
            <p className="mb-4 text-sm text-muted-foreground">
              Atualize o status ou registre uma nova nota.
            </p>

            {/* Status change */}
            <div className="mb-5 space-y-2">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Alterar status
              </p>
              {availableStatuses.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhuma transição disponível.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {availableStatuses.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => updateStatus(status)}
                      disabled={savingStatus}
                      className="rounded-2xl border border-muted/60 px-3 py-2 text-left text-sm font-semibold text-fg transition hover:border-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Marcar como {STATUS_LABELS[status]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Note form */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Nova nota</p>
              <textarea
                value={notaTexto}
                onChange={(e) => setNotaTexto(e.target.value)}
                rows={5}
                placeholder="Descreva a atualização..."
                className="w-full rounded-2xl border border-muted/60 bg-white px-3 py-2 text-sm text-fg focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-bg"
              />

              {/* Note attachments drop zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleNotaDrop}
                className="space-y-2 rounded-2xl border border-dashed border-muted/70 bg-bg px-4 py-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-fg">Anexos da nota</span>
                  <span className="text-xs text-muted-foreground">
                    Arraste ou clique (máx. 10 MB)
                  </span>
                </div>
                <label className="flex cursor-pointer items-center justify-center rounded-xl border border-muted/50 bg-white px-3 py-2 text-sm font-semibold text-primary transition hover:border-primary hover:bg-primary/5">
                  <input
                    type="file"
                    className="hidden"
                    multiple
                    accept={TIPOS_PERMITIDOS.join(",")}
                    onChange={(e) => {
                      if (e.target.files?.length) handleNotaFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  Adicionar arquivos
                </label>
                {notaAnexos.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-muted/60 bg-white p-3">
                    {notaAnexos.map((anexo, i) => (
                      <div
                        key={`${anexo.nomeArquivo}-${i}`}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-fg">{anexo.nomeArquivo}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatBytes(anexo.tamanhoBytes)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setNotaAnexos((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          className="rounded-full border border-secondary/40 px-3 py-1 text-xs font-semibold text-secondary hover:bg-secondary/10"
                        >
                          Remover
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                {canCreateInternalNote && (
                  <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={notaInterna}
                      onChange={(e) => setNotaInterna(e.target.checked)}
                      className="h-4 w-4 rounded border-muted/60 text-primary focus:ring-primary/20"
                    />
                    Nota interna
                  </label>
                )}
                <button
                  type="button"
                  onClick={handleEnviarNota}
                  disabled={savingNote || !notaTexto.trim()}
                  className="ml-auto rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingNote ? "Enviando..." : "Registrar nota"}
                </button>
              </div>
            </div>
          </SectionCard>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => {
            URL.revokeObjectURL(lightbox.url);
            setLightbox(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => {
              URL.revokeObjectURL(lightbox.url);
              setLightbox(null);
            }}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={lightbox.url}
            alt={lightbox.nome}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}

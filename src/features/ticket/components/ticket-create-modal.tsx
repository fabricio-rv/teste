"use client";

import { useRef, useState } from "react";
import { useTicketService } from "@/services/ticket";
import type { RequestTicketAnexo, ResponseTicketDetalhe } from "../types/ticket";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (ticket: ResponseTicketDetalhe) => void;
}

const MAX_FILE_SIZE_MB = 10;
const ACCEPTED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g. "data:image/png;base64,")
      resolve(result.split(",")[1]);
    };
    reader.onerror = () => reject(new Error("Falha ao ler arquivo"));
    reader.readAsDataURL(file);
  });
}

interface AnexoPreview {
  file: File;
  previewUrl?: string;
}

export function TicketCreateModal({ open, onClose, onCreated }: Props) {
  const { criarTicket } = useTicketService();

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [anexos, setAnexos] = useState<AnexoPreview[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError(null);
    const files = Array.from(e.target.files ?? []);

    const invalid = files.find((f) => !ACCEPTED_TYPES.includes(f.type));
    if (invalid) {
      setFileError(`Tipo de arquivo não suportado: ${invalid.name}`);
      return;
    }

    const tooBig = files.find((f) => f.size > MAX_FILE_SIZE_MB * 1024 * 1024);
    if (tooBig) {
      setFileError(`Arquivo muito grande (máx ${MAX_FILE_SIZE_MB} MB): ${tooBig.name}`);
      return;
    }

    const previews: AnexoPreview[] = files.map((file) => ({
      file,
      previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
    }));

    setAnexos((prev) => [...prev, ...previews]);
    // Reset input so same file can be re-added if removed
    e.target.value = "";
  }

  function removeAnexo(index: number) {
    setAnexos((prev) => {
      const clone = [...prev];
      if (clone[index].previewUrl) URL.revokeObjectURL(clone[index].previewUrl!);
      clone.splice(index, 1);
      return clone;
    });
  }

  async function handleSubmit() {
    if (!titulo.trim()) {
      setError("O título é obrigatório.");
      return;
    }
    if (!descricao.trim()) {
      setError("A descrição é obrigatória.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const anexosPayload: RequestTicketAnexo[] = await Promise.all(
        anexos.map(async ({ file }) => ({
          nomeArquivo: file.name,
          contentType: file.type,
          base64Conteudo: await fileToBase64(file),
        })),
      );

      const ticket = (await criarTicket({
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        anexos: anexosPayload,
      })) as ResponseTicketDetalhe;

      onCreated(ticket);
      handleClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro desconhecido";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    if (loading) return;
    setTitulo("");
    setDescricao("");
    setAnexos([]);
    setError(null);
    setFileError(null);
    onClose();
  }

  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Novo ticket</h2>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition disabled:opacity-40"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Título */}
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">
              Título <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Resumo curto do problema"
              maxLength={150}
              className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
            />
          </div>

          {/* Descrição */}
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">
              Descrição <span className="text-red-500">*</span>
            </label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva o problema em detalhes…"
              rows={5}
              className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition resize-none"
            />
          </div>

          {/* Anexos */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Anexos</label>

            {/* Drop zone / button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-lg border-2 border-dashed border-gray-200 px-4 py-6 text-center text-sm text-gray-500 hover:border-primary hover:text-primary transition"
            >
              <svg
                className="mx-auto mb-1.5 h-6 w-6 opacity-60"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 16.5v-9m0 0-3 3m3-3 3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.338-2.32 5.75 5.75 0 0 1 1.83 11.095H6.75Z"
                />
              </svg>
              Clique para selecionar arquivos
              <span className="block text-xs text-gray-400 mt-0.5">
                PNG, JPG, PDF, DOC — máx {MAX_FILE_SIZE_MB} MB
              </span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_TYPES.join(",")}
              className="hidden"
              onChange={handleFileChange}
            />

            {fileError && <p className="text-xs text-red-500">{fileError}</p>}

            {/* Preview list */}
            {anexos.length > 0 && (
              <ul className="space-y-2">
                {anexos.map((a, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
                  >
                    {a.previewUrl ? (
                      <img
                        src={a.previewUrl}
                        alt={a.file.name}
                        className="h-10 w-10 rounded object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded bg-gray-200 text-gray-500">
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.5}
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M18.375 12.739 10.5 20.614a4.125 4.125 0 0 1-5.836-5.836l7.875-7.875a2.625 2.625 0 0 1 3.712 3.712L9.75 18.75a1.125 1.125 0 0 1-1.591-1.591l7.072-7.073"
                          />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-gray-800">{a.file.name}</p>
                      <p className="text-xs text-gray-400">{(a.file.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAnexo(i)}
                      className="flex-shrink-0 rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500 transition"
                    >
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
                          d="M6 18 18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-full px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 transition disabled:opacity-40"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-primary/90 disabled:opacity-60"
          >
            {loading && (
              <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            )}
            {loading ? "Enviando…" : "Abrir ticket"}
          </button>
        </div>
      </div>
    </div>
  );
}

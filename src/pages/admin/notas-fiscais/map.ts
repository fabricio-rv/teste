import type { NotaFiscal } from "@/domain/entities/fiscal/notaFiscal";
import { formatToBRL } from "@/utils/utils";
import type { NotaFiscalTableRow } from "./types";

export function MapNotaFiscalToNotaFiscalTable(list: NotaFiscal[]): NotaFiscalTableRow[] {
  // Verificação defensiva
  if (!list) {
    console.error("Lista está undefined ou null");
    return [];
  }

  if (!Array.isArray(list)) {
    console.error("Lista não é um array:", typeof list, list);
    return [];
  }

  try {
    return list.map((nota) => ({
      id: nota.id,
      cliente: nota.nomeCliente,
      data: new Date(nota.dataEmissao).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      numero: nota.numeroNota.toString(),
      status: nota.status === 1 ? "Emitida" : "Cancelada",
      valor: formatToBRL(nota.valor),
      cnpj: nota.cnpj,
      servico: nota.servico,
      municipio: nota.municipio,
    }));
  } catch (error) {
    console.error("Erro ao mapear notas:", error);
    return [];
  }
}

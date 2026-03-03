import type { z } from "zod";
import type { filtersSchema } from "./schema";

export interface NotaFiscalTableRow {
  id: number;
  cliente: string;
  numero: string;
  data: string;
  valor: string;
  status: string;
  cnpj: number;
  servico: string;
  municipio: string;
}

export type Filters = z.infer<typeof filtersSchema>;

export interface NotaFiscal {
  id: number;
  dataEmissao: string;
  valor: number;
  numeroNota: number;
  status: number;
  imagemBase64: string;
  nomeCliente: string;
  cnpj: number;
  servico: string;
  municipio: string;
}

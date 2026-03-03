import { Building2, CalendarDays, DollarSign, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePagamentosViewModel } from "./viewmodel";

export function PagamentosView() {
  const viewModel = usePagamentosViewModel();

  const { loading, error, pagamentosAnuais, formatarValor, refresh, empresaId } = viewModel;

  if (loading) {
    return (
      <Card className="p-4">
        <CardContent className="flex justify-center items-center min-h-[400px]">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-gray-500 mx-auto mb-4" />
            <p className="text-gray-500">Carregando pagamentos...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-4">
        <CardContent className="flex justify-center items-center min-h-[400px]">
          <div className="text-center text-red-500">
            <p className="text-lg font-semibold mb-2">Erro ao carregar dados</p>
            <p>{error}</p>
            <Button onClick={refresh} variant="outline" className="mt-4">
              Tentar novamente
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!pagamentosAnuais || pagamentosAnuais.length === 0) {
    return (
      <Card className="p-4">
        <CardContent className="flex justify-center items-center min-h-[400px]">
          <div className="text-center text-gray-500">
            <p className="text-lg">Nenhum pagamento encontrado para este CNPJ</p>
            <p className="text-sm mt-2">CNPJ: {empresaId}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const totais = {
    pago: pagamentosAnuais.reduce((acc, p) => acc + Number(p.valorPago), 0),
    pagos: pagamentosAnuais.filter((p) => p.status === "PAGO").length,
    emAberto: pagamentosAnuais.filter((p) => p.status === "Em aberto").length,
    pendente: pagamentosAnuais.filter((p) => p.status === "Pendente").length,
    ativos: pagamentosAnuais.filter((p) => p.ativo === "S").length,
  };

  const primeiraEmpresa = pagamentosAnuais[0];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-2 flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Pagamentos Anuais - {primeiraEmpresa.razaoSocial}
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Pago</p>
                <p className="text-2xl font-bold">{formatarValor(totais.pago)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Meses Pagos</p>
                <p className="text-2xl font-bold">{totais.pagos}/12</p>
              </div>
              <CalendarDays className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Em Aberto</p>
                <p className="text-2xl font-bold">{totais.emAberto}</p>
              </div>
              <CalendarDays className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pagamentos por Mês</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-center">Competência</TableHead>
                <TableHead className="text-center">Razão Social</TableHead>
                <TableHead className="text-center">Valor</TableHead>
                <TableHead className="text-center">Tipo</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagamentosAnuais.map((pagamento) => (
                <TableRow key={`${pagamento.mes}-${pagamento.cnpj}`}>
                  <TableCell className="text-center">{pagamento.competencia}</TableCell>
                  <TableCell className="text-center max-w-[150px] break-words whitespace-normal px-2 py-1">
                    {pagamento.razaoSocial}
                  </TableCell>
                  <TableCell className="text-center">
                    {Number(pagamento.valorPago) > 0 ? (
                      formatarValor(Number(pagamento.valorPago))
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {pagamento.tipoPagamento}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {pagamento.status === "PAGO" ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Pago
                      </span>
                    ) : pagamento.status === "PENDENTE" ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Pendente
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {pagamento.status}
                      </span>
                    )}

                    {pagamento.ativo === "S" && (
                      <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Ativo
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

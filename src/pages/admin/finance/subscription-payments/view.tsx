import type { RangeKeyDict } from "react-date-range";
import { Controller } from "react-hook-form";
import { DatePickerWithRange } from "@/components/form/datePickerWithRange";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/utils/format";
import type { useFinanceSubscriptionPayments } from "./viewmodel";

type Props = ReturnType<typeof useFinanceSubscriptionPayments>;

export function FinanceSubscriptionPaymentsView(props: Props) {
  const {
    control,
    currentPage,
    loading,
    error,
    receipt,
    totalData,
    totalPages,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
  } = props;

  if (loading && receipt.length === 0) {
    return (
      <Card className="p-4 px-8 gap-2">
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-10 w-full mb-4" />
        <Skeleton className="h-64 w-full" />
      </Card>
    );
  }

  function CartaoPix(dado: string) {
    if (dado === "CartaoCredito") {
      return "Cartão";
    } else if (dado === "Pix") {
      return "Pix";
    } else {
      return "";
    }
  }

  return (
    <Card className="p-4 px-8 gap-2">
      <h2 className="text-xl font-bold mb-2">Recebimentos</h2>

      {loading && receipt.length > 0 && (
        <div className="flex justify-center py-2">
          <p>Atualizando...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
          <Button onClick={() => handlePageChange(1)} variant="outline" size="sm" className="ml-4">
            Tentar novamente
          </Button>
        </div>
      )}

      <div className="flex items-center">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-4 items-end flex-1">
          <div className="flex flex-col gap-1 justify-center">
            <Label className="cursor-pointer" htmlFor="filter-client">
              Filtrar por nome aqui
            </Label>
            <Controller
              name="search"
              control={control}
              render={({ field }) => (
                <Input
                  id="filter-client"
                  className="w-80"
                  placeholder="Digite o nome da empresa..."
                  {...field}
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label className="cursor-pointer" htmlFor="filter-periodo">
              Filtrar por Período
            </Label>
            <Controller
              name="period"
              control={control}
              render={({ field }) => (
                <DatePickerWithRange
                  ranges={
                    field.value || [
                      {
                        startDate: new Date(),
                        endDate: new Date(),
                        key: "selection",
                      },
                    ]
                  }
                  onChange={(ranges: RangeKeyDict) => {
                    field.onChange([ranges.selection]);
                  }}
                />
              )}
            />
          </div>

          <Button type="submit" className="ml-auto" disabled={loading}>
            Pesquisar
          </Button>
          <Button
            type="button"
            onClick={handleClearFilters}
            variant="outline"
            className="ml-2"
            disabled={loading}
          >
            Limpar Filtros
          </Button>
        </form>
      </div>

      <p>Total de itens encontrados: {totalData}</p>

      <div className="rounded-md border">
        <div className="rounded-md border overflow-hidden">
          <Table className="w-full">
            <TableHeader>
              <TableRow>
                <TableHead>Plano</TableHead>
                <TableHead>Tipo de pagamento</TableHead>
                <TableHead>Data do pagamento</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {receipt.length > 0 ? (
                receipt.map((usuario) => (
                  <TableRow key={usuario.id} className="cursor-pointer hover:bg-gray-50">
                    <TableCell className="text-center">{usuario.plano}</TableCell>
                    {usuario.id === 1175 ? (
                      <TableCell className="text-center">Pix</TableCell>
                    ) : (
                      <TableCell className="text-center">
                        {CartaoPix(usuario.tipoPagamento)}
                      </TableCell>
                    )}

                    <TableCell className="text-center">
                      {formatDate(usuario.dataPagameto.toString())}
                    </TableCell>
                    <TableCell className="text-center max-w-[200px] truncate">
                      {usuario.nomeEmpresa}
                    </TableCell>
                    <TableCell className="text-center">R${usuario.valorPlano},00</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    {loading ? "Carregando..." : "Nenhum registro encontrado."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 text-sm text-muted-foreground">
            Página {currentPage} de {Math.ceil(totalPages)}
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || loading}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= Math.ceil(totalPages) || loading}
            >
              Próximo
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

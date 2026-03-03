import type { RangeKeyDict } from "react-date-range";
import { Controller } from "react-hook-form";
import { DatePickerWithRange } from "@/components/form/datePickerWithRange";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCNPJ, formatDate } from "@/utils/format";
import type { useApprovedCompanies } from "./viewmodel";

type Props = ReturnType<typeof useApprovedCompanies>;

export function ApprovedCompaniesView(props: Props) {
  const {
    control,
    currentPage,
    itemsPerPage,
    loading,
    error,
    empresas,
    totalData,
    totalPages,
    handleClinkOnUser,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
  } = props;

  function CartaoPix(dado: string) {
    if (dado === "CartaoCredito") {
      return "Cartão";
    } else if (dado === "Pix") {
      return "Pix";
    } else {
      return "";
    }
  }
  //console.log("empresas", empresas)
  return (
    <div className="w-full px-4">
      <Card className="w-full p-4 gap-2 overflow-hidden">
        <h2 className="text-xl font-bold mb-2">Empresas aprovadas</h2>

        {loading && (
          <div className="flex justify-center py-4">
            <p>Carregando...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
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

            <Button type="submit" className="ml-auto">
              Pesquisar
            </Button>
            <Button type="button" onClick={handleClearFilters} variant="outline" className="ml-2">
              Limpar Filtros
            </Button>
          </form>
        </div>

        <p>Total de itens encontrados: {totalData}</p>

        <div className="rounded-md border overflow-hidden w-full">
          <div>
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>Empresa</TableHead>
                  <TableHead>CNPJ</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Primeira atividade</TableHead>
                  <TableHead>Data da solicitação</TableHead>
                  <TableHead>Municipio</TableHead>
                  <TableHead>Tipo de pagamento</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {empresas.length > 0 ? (
                  empresas.map((empresa) => (
                    <TableRow
                      key={empresa.id}
                      onClick={() => handleClinkOnUser(empresa.id)}
                      className="cursor-pointer hover:bg-gray-50"
                    >
                      <TableCell className="text-center max-w-[150px] break-words whitespace-normal px-2 py-1">
                        {empresa.razaoSocial}
                      </TableCell>
                      <TableCell className="text-center">{formatCNPJ(empresa.cnpj)}</TableCell>
                      <TableCell className="text-center">
                        {empresa.cnpj ? "Troca de contador" : "Empresa nova"}
                      </TableCell>
                      <TableCell className="text-center max-w-[150px] break-words whitespace-normal px-2 py-1">
                        {empresa.atividades}
                      </TableCell>
                      <TableCell className="text-center">
                        {formatDate(empresa.dataSolicitacao)}
                      </TableCell>
                      <TableCell className="text-center">{empresa.municipio}</TableCell>

                      <TableCell className="text-center">
                        {CartaoPix(empresa.tipoPagamento)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4">
                      {loading ? "Carregando..." : "Nenhuma empresa encontrada."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-2 mt-4">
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
              disabled={currentPage === Math.ceil(totalData / itemsPerPage) || loading}
            >
              Próximo
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

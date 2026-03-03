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
import { formatDateTime } from "@/utils/format";
import type { useLogs } from "./viewmodel";

type Props = ReturnType<typeof useLogs>;

export function LogsView(props: Props) {
  const {
    control,
    currentPage,
    itemsPerPage,
    loading,
    error,
    logs,
    totalData,
    totalPages,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
  } = props;

  return (
    <Card className="p-4 px-8 gap-2">
      <h2 className="text-xl font-bold mb-2">Registros de acesso</h2>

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
                  placeholder="Digite o nome da usuário..."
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

      <div className="rounded-md border">
        <div className="rounded-md border overflow-hidden">
          <Table className="w-full">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Ip</TableHead>
                <TableHead>Data e Hora</TableHead>
                <TableHead>Tipo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length > 0 ? (
                logs.map((usuario) => (
                  <TableRow key={usuario.id} className="cursor-pointer hover:bg-gray-50">
                    <TableCell className="text-center">{usuario.nome}</TableCell>
                    <TableCell className="text-center">{usuario.email}</TableCell>
                    <TableCell className="text-center">{usuario.nomeEmpresa}</TableCell>
                    <TableCell className="text-center">{usuario.ip}</TableCell>
                    <TableCell className="text-center">
                      {" "}
                      {formatDateTime(usuario.dataDeAcesso)}
                    </TableCell>
                    <TableCell className="text-center">{usuario.tipo}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-4">
                    {loading ? "Carregando..." : "Nenhum registro encontrado."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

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
            disabled={currentPage === Math.ceil(totalData / itemsPerPage) || loading}
          >
            Próximo
          </Button>
        </div>
      </div>
    </Card>
  );
}

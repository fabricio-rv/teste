import type { RangeKeyDict } from "react-date-range";
import { Controller } from "react-hook-form";
import { useParams } from "react-router-dom";
import { DatePickerWithRange } from "@/components/form/datePickerWithRange";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { useLybberxomieViewModel } from "./viewmodel";

export function NotasFiscaisView() {
  const { id } = useParams<{ id: string }>();

  const viewModel = useLybberxomieViewModel(id);

  const {
    control,
    currentPage,
    loading,
    error,
    notasFiscais,
    totalData,
    totalPages,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
    handleDownload,
  } = viewModel;

  const isInitialPage = currentPage === 1;
  const isLastPage = currentPage >= Math.ceil(totalPages);

  return (
    <Card className="p-4">
      <CardContent className="pb-0">
        <h2 className="text-xl font-bold mb-4">Consulta de Notas Fiscais</h2>

        {loading && notasFiscais.length === 0 && (
          <div className="flex justify-center py-4">
            <p>Carregando...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSearchSubmit} className="flex gap-4 mb-4 items-end">
          <div className="flex flex-col gap-1">
            <Label htmlFor="search-input">Filtrar por Número</Label>
            <Controller
              name="search"
              control={control}
              render={({ field }) => (
                <Input
                  id="search-input"
                  className="w-80"
                  placeholder="Digite o número da NF..."
                  {...field}
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label>Filtrar por Período</Label>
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

          <div className="flex gap-2 ml-auto">
            <Button type="submit">Pesquisar</Button>
            <Button type="button" variant="outline" onClick={handleClearFilters}>
              Limpar Filtros
            </Button>
          </div>
        </form>

        <p>Total de itens encontrados: {totalData}</p>

        {loading && notasFiscais.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            {id ? "Nenhuma nota fiscal encontrada para este CNPJ" : "Nenhum dado encontrado"}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-center">Nº NF</TableHead>
                <TableHead className="text-center">Cliente</TableHead>
                <TableHead className="text-center">Data de Geração</TableHead>
                <TableHead className="text-center">Serviço</TableHead>
                <TableHead className="text-center">Valor</TableHead>
                <TableHead className="text-center">Municipio</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {notasFiscais.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-center">{row.numero || "-"}</TableCell>
                  <TableCell className="text-center max-w-[150px] break-words whitespace-normal px-2 py-1">
                    {row.cliente || "-"}
                  </TableCell>
                  <TableCell className="text-center">{row.data || "-"}</TableCell>
                  <TableCell className="text-center max-w-[150px] break-words whitespace-normal px-2 py-1">
                    {row.servico || "-"}
                  </TableCell>
                  <TableCell className="text-center">{row.valor || "-"}</TableCell>
                  <TableCell className="text-center">{row.municipio || "-"}</TableCell>
                  <TableCell className="text-center">{row.status || "-"}</TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="default"
                      className="bg-green-500 hover:bg-green-600 text-black"
                      size="sm"
                      onClick={() => handleDownload(row.id)}
                    >
                      Download
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <div className="flex items-center justify-end space-x-2 pt-8">
          <div className="flex-1 text-sm text-muted-foreground">
            Página {currentPage} de {Math.ceil(totalPages)}
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={isInitialPage || loading}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={isLastPage || loading}
            >
              Próximo
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

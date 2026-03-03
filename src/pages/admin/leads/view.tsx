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
import { formatDateTime, formatPhoneNumber } from "@/utils/format";
import type { useLeadsDados } from "./viewmodel";

type Props = ReturnType<typeof useLeadsDados>;

export function LeadsDadosView(props: Props) {
  const {
    control,
    currentPage,
    loading,
    error,
    leads,
    totalData,
    totalPages,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
    handleArquivoMorto,
    getStatusText,
  } = props;

  return (
    <Card className="p-4 px-8 gap-2">
      <h2 className="text-xl font-bold mb-2">Dados Leads</h2>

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
                  placeholder="Digite o nome..."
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
                <TableHead className="text-center w-[3%]">Nome</TableHead>
                <TableHead className="text-center w-[5%]">Telefone</TableHead>
                <TableHead className="text-center w-[7%]">E-mail</TableHead>
                <TableHead className="text-center w-[5%]">Status</TableHead>
                <TableHead className="text-center w-[3%]">Cidade</TableHead>
                <TableHead className="text-center w-[2%]">Data</TableHead>
                <TableHead className="text-center w-[8%]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.length > 0 ? (
                leads.map((usuario) => (
                  <TableRow key={usuario.id} className="cursor-pointer hover:bg-gray-50">
                    <TableCell className="text-center max-w-[150px] break-words whitespace-normal px-2 py-1 ">
                      {usuario.nome}
                    </TableCell>
                    <TableCell className="text-center">
                      {formatPhoneNumber(usuario.contato)}
                    </TableCell>
                    <TableCell className="text-center">{usuario.email}</TableCell>
                    <TableCell className="text-center max-w-[140px] truncate">
                      {getStatusText(usuario.tela)}
                    </TableCell>
                    <TableCell className="text-center">{usuario.cidade}</TableCell>
                    <TableCell className="text-center">
                      {formatDateTime(usuario.dataRastreio)}
                    </TableCell>
                    <TableCell className="align-middle text-center">
                      <div className="flex justify-center items-center gap-2">
                        <Button
                          variant="default"
                          className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 text-xs"
                        >
                          CRM
                        </Button>
                        <Button
                          variant="default"
                          className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 text-xs"
                        >
                          WHATSAPP
                        </Button>
                        <Button
                          onClick={() => handleArquivoMorto(usuario.id)}
                          variant="default"
                          className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 text-xs"
                        >
                          ARQ. MORTO
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-4">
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
            disabled={currentPage >= Math.ceil(totalPages) || loading}
          >
            Próximo
          </Button>
        </div>
      </div>
    </Card>
  );
}

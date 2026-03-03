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
import { formatDate, formatPhoneNumber } from "@/utils/format";
import { MessagePopup } from "./modal";
import type { useSolicitacaoExclusao } from "./viewmodel";

type Props = ReturnType<typeof useSolicitacaoExclusao>;

export interface Atividade {
  cod: string;
  descricao: string;
  servico: string;
  principal: boolean;
}

export function SolicitacaoExclusaoView(props: Props) {
  const {
    control,
    currentPage,
    itemsPerPage,
    loading,
    error,
    solicitacoes,
    totalData,
    totalPages,
    showMessage,
    message,
    messageType,
    handleClinkOnUser,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
    closePopupMessage,
  } = props;

  return (
    <div className="w-full px-4">
      <Card className="w-full p-4 gap-2 overflow-hidden">
        <h2 className="text-xl font-bold mb-2">Solicitações de exclusão</h2>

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
                    placeholder="Digite o nome do usuario..."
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
                  <TableHead>Usuario</TableHead>
                  <TableHead>Contato</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Motivo</TableHead>
                  <TableHead>Data da solicitação</TableHead>
                  {/* <TableHead>Ações</TableHead> */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {solicitacoes.length > 0 ? (
                  solicitacoes.map((solicitacoes) => (
                    <TableRow
                      key={solicitacoes.id}
                      onClick={() => handleClinkOnUser(solicitacoes.id)}
                      className="cursor-pointer hover:bg-gray-50"
                    >
                      <TableCell className="text-center max-w-[150px] break-words whitespace-normal px-2 py-1">
                        {/* {solicitacoes.idUsuario} */}
                        {"Dados mocados"}
                      </TableCell>
                      <TableCell className="text-center">
                        {/* {formatPhoneNumber(solicitacoes.contato)} */}
                        {formatPhoneNumber("+5538998452635")}
                      </TableCell>
                      <TableCell className="text-center">
                        {/* {solicitacoes.email} */}
                        {"solicitacoes@email.com"}
                      </TableCell>
                      <TableCell className="text-center max-w-[150px] break-words whitespace-normal px-2 py-1">
                        {/* {solicitacoes.motivo} */}
                        {
                          "Testando loyout para ver se precisa fazer algum ajuste quando o texto for muito grande para e tela ja que ele tem que se acomocar para um tamanho de caixa especifica"
                        }
                      </TableCell>
                      <TableCell className="text-center">
                        {/* {formatDate(solicitacoes.dataSolicitacaoExclusao)} */}
                        {formatDate("12-10-2025")}
                      </TableCell>
                      {/* <TableCell className="text-center">
                        <div className="flex gap-2 justify-center">
                          <Button
                            variant="default"
                            size="sm"
                            className="bg-green-500 hover:bg-green-600 text-white"
                            onClick={(e) => {
                              e.stopPropagation();
                              // handleAprovarEmpresa(solicitacoes.idUsuario);
                            }}
                          >
                            Aprovar
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              // handleInativarEmpresa(solicitacoes.idUsuario);
                            }}
                          >
                            Inativar
                          </Button>
                        </div>
                      </TableCell> */}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-4">
                      {loading ? "Carregando..." : "Nenhuma solicitações de exclusão encontrada."}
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

      <MessagePopup
        message={message}
        type={messageType}
        isVisible={showMessage}
        onClose={closePopupMessage}
      />
    </div>
  );
}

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
import { MessagePopup } from "./modal";
import type { usePendingBusiness } from "./viewmodel";

type Props = ReturnType<typeof usePendingBusiness>;

export interface Atividade {
  cod: string;
  descricao: string;
  servico: string;
  principal: boolean;
}

export function PendingBusinessView(props: Props) {
  const {
    control,
    currentPage,
    itemsPerPage,
    loading,
    error,
    empresas,
    totalData,
    totalPages,
    selectedEmpresa,
    setSelectedEmpresa,
    showStatusOptions,
    setShowStatusOptions,
    showMessage,
    message,
    messageType,
    handleClinkOnUser,
    handlePageChange,
    handleSearchSubmit,
    handleClearFilters,
    getStatusSolicitacaoLabel,
    handleStatusChange,
    handleAprovarEmpresa,
    handleInativarEmpresa,
    closePopupMessage,

    // Utils
  } = props;

  const getPrimeiraAtividade = (atividades: Atividade[]) => {
    if (!atividades || atividades.length === 0) {
      return "Nenhuma atividade";
    }

    const atividadePrincipal = atividades.find((atividade) => atividade.principal);
    if (atividadePrincipal) {
      return atividadePrincipal.descricao;
    }

    return atividades[0].descricao;
  };

  return (
    <div className="w-full px-4">
      <Card className="w-full p-4 gap-2 overflow-hidden">
        <h2 className="text-xl font-bold mb-2">Aberturas de empresas solicitadas</h2>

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
                  <TableHead>Status</TableHead>
                  <TableHead>Tipo de pagamento</TableHead>
                  <TableHead>Ações</TableHead>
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
                        {getPrimeiraAtividade(empresa.atividades)}
                      </TableCell>
                      <TableCell className="text-center">
                        {formatDate(empresa.dataCadastro)}
                      </TableCell>
                      <TableCell className="text-center">{empresa.endereco.cidade}</TableCell>
                      <TableCell
                        className="text-center cursor-pointer hover:underline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEmpresa(empresa);
                          setShowStatusOptions(true);
                        }}
                      >
                        {getStatusSolicitacaoLabel(empresa.statusSolicitacaoEmpresa)}
                      </TableCell>
                      <TableCell className="text-center">Cartão</TableCell>
                      <TableCell className="text-center">
                        <div className="flex gap-2 justify-center">
                          <Button
                            variant="default"
                            size="sm"
                            className="bg-green-500 hover:bg-green-600 text-white"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAprovarEmpresa(empresa.idUsuario);
                            }}
                          >
                            Aprovar
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleInativarEmpresa(empresa.idUsuario);
                            }}
                          >
                            Inativar
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-4">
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

      <MessagePopup
        message={message}
        type={messageType}
        isVisible={showMessage}
        onClose={closePopupMessage}
      />

      {showStatusOptions && selectedEmpresa && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Alterar status da empresa</h3>
              <button
                type="button"
                onClick={() => setShowStatusOptions(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Button
                variant={selectedEmpresa.statusSolicitacaoEmpresa === 1 ? "default" : "outline"}
                disabled={selectedEmpresa.statusSolicitacaoEmpresa > 1}
                className={
                  selectedEmpresa.statusSolicitacaoEmpresa === 1
                    ? "bg-green-500 hover:bg-green-600 text-white"
                    : selectedEmpresa.statusSolicitacaoEmpresa > 1
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                }
                onClick={() => handleStatusChange(1, selectedEmpresa.id)}
              >
                Em análise Lybber
              </Button>
              <Button
                variant={selectedEmpresa.statusSolicitacaoEmpresa === 2 ? "default" : "outline"}
                disabled={
                  selectedEmpresa.statusSolicitacaoEmpresa > 2 ||
                  selectedEmpresa.statusSolicitacaoEmpresa < 1
                }
                className={
                  selectedEmpresa.statusSolicitacaoEmpresa === 2
                    ? "bg-green-500 hover:bg-green-600 text-white"
                    : selectedEmpresa.statusSolicitacaoEmpresa > 2
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                }
                onClick={() => handleStatusChange(2, selectedEmpresa.id)}
              >
                Em análise Prefeitura
              </Button>
              <Button
                variant={selectedEmpresa.statusSolicitacaoEmpresa === 3 ? "default" : "outline"}
                disabled={
                  selectedEmpresa.statusSolicitacaoEmpresa > 3 ||
                  selectedEmpresa.statusSolicitacaoEmpresa < 2
                }
                className={
                  selectedEmpresa.statusSolicitacaoEmpresa === 3
                    ? "bg-green-500 hover:bg-green-600 text-white"
                    : selectedEmpresa.statusSolicitacaoEmpresa > 3
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                }
                onClick={() => handleStatusChange(3, selectedEmpresa.id)}
              >
                Validado Prefeitura
              </Button>
              <Button
                variant={selectedEmpresa.statusSolicitacaoEmpresa === 4 ? "destructive" : "outline"}
                disabled={selectedEmpresa.statusSolicitacaoEmpresa === 4}
                className={
                  selectedEmpresa.statusSolicitacaoEmpresa === 4
                    ? "bg-red-500 hover:bg-red-600 text-white"
                    : ""
                }
                onClick={() => handleStatusChange(4, selectedEmpresa.id)}
              >
                Recusado
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

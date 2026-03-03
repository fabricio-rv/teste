import { useEffect, useRef, useState } from "react";
import type { RangeKeyDict } from "react-date-range";
import { Controller, useForm } from "react-hook-form";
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
import type { User } from "@/repository/http/user";
import { useuserService } from "@/services/user";
import { formatCPF, formatDate, formatDateToYYYYMMDD, formatPhoneNumber } from "@/utils/format";

type FormValues = {
  search: string;
  period?: {
    startDate: Date;
    endDate: Date;
    key: string;
  }[];
};

export function UserView() {
  const { control, watch, reset, getValues } = useForm<FormValues>({
    defaultValues: {
      search: "",
      period: undefined,
    },
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [users, setUser] = useState<User[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userService = useuserService();

  const currentFilters = useRef<{
    search?: string;
    startDate?: string;
    endDate?: string;
  }>({});

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    loadUser(1);
  }, []);

  const loadUser = async (
    page: number,
    searchTerm?: string,
    startDate?: string,
    endDate?: string,
  ) => {
    setLoading(true);
    setError(null);

    try {
      const searchParam = searchTerm && searchTerm.trim() !== "" ? searchTerm : undefined;

      currentFilters.current = {
        search: searchParam,
        startDate,
        endDate,
      };

      const response = await userService.list({
        itensPorPagina: itemsPerPage,
        pagina: page,
        search: searchParam,
        dataInicio: startDate,
        dataFim: endDate,
      });

      setUser(response.list || []);
      setTotalData(response.total);
      setTotalPages(Math.ceil(response.total / itemsPerPage));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao carregar dados dos usuários";

      setError(message);
      console.error("Erro ao carregar dados dos usuários:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    loadUser(
      newPage,
      currentFilters.current.search,
      currentFilters.current.startDate,
      currentFilters.current.endDate,
    );
    setCurrentPage(newPage);
  };

  const handleClearFilters = () => {
    reset({
      search: "",
      period: undefined,
    });
    currentFilters.current = {};
    loadUser(1);
    setCurrentPage(1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const values = getValues();
    let startDate: string | undefined;
    let endDate: string | undefined;
    if (values.period?.[0]) {
      startDate = formatDateToYYYYMMDD(values.period[0].startDate);
      endDate = formatDateToYYYYMMDD(values.period[0].endDate);
    }

    loadUser(1, values.search, startDate, endDate);
    setCurrentPage(1);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    const subscription = watch((value) => {
      const timeoutId = setTimeout(() => {
        loadUser(1, value.search, currentFilters.current.startDate, currentFilters.current.endDate);
        setCurrentPage(1);
      }, 500);

      return () => clearTimeout(timeoutId);
    });

    return () => subscription.unsubscribe();
  }, [watch]);

  return (
    <div className="w-full px-4">
      <Card className="w-full p-4 gap-2 overflow-hidden">
        <h2 className="text-xl font-bold mb-2">Usuários</h2>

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
                    placeholder="Digite o nome do usuário..."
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
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>CPF</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead>Data de Cadastro</TableHead>
                  <TableHead>Município</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.length > 0 ? (
                  users.map((user: User) => (
                    <TableRow key={user.id} className="cursor-pointer hover:bg-gray-50">
                      <TableCell className="text-center max-w-[150px] break-words whitespace-normal px-2 py-1">
                        {user.nome}
                      </TableCell>
                      <TableCell className="text-center">{user.email}</TableCell>
                      <TableCell className="text-center">
                        {user.cpf ? formatCPF(user.cpf) : "N/A"}
                      </TableCell>
                      <TableCell className="text-center">
                        {user.telefone ? formatPhoneNumber(user.telefone) : "N/A"}
                      </TableCell>
                      <TableCell className="text-center">{formatDate(user.dataCadastro)}</TableCell>
                      <TableCell className="text-center">{user.municipio || "N/A"}</TableCell>
                      <TableCell className="text-center">
                        {user.ativo ? "Ativo" : "Inativo"}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-4">
                      {loading ? "Carregando..." : "Nenhum usuário encontrado."}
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
              disabled={currentPage === Math.ceil(totalPages) || loading}
            >
              Próximo
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

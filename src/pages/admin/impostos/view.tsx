import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import "react-day-picker/dist/style.css";

type Apuracao = {
  dataGeracao: string;
  status: "Processando" | "Concluído" | "Erro";
  totalEmpresas: number;
  erros: number;
};

export function ApurarImpostosEmpresasView() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [apuracaoData, setApuracaoData] = useState<Apuracao[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Formatador para os dias da semana
  const formatWeekdayName = (date: Date) => {
    const weekdays = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SAB"];
    return weekdays[date.getDay()];
  };

  // Gerar anos para o seletor
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 20 }, (_, i) => currentYear - 10 + i);

  // Manipulador de mudança de ano
  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDate = new Date(currentMonth);
    newDate.setFullYear(Number.parseInt(e.target.value, 10));
    setCurrentMonth(newDate);
  };

  // Navegação entre meses
  const goToPreviousMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentMonth(newDate);
  };

  const goToNextMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentMonth(newDate);
  };
  const handleEmit = async () => {
    if (!selectedDate) {
      alert("Por favor, selecione uma data");
      return;
    }

    setIsLoading(true);

    try {
      // Criamos uma cópia da data selecionada para não alterar o estado original
      const dataBase = new Date(selectedDate);

      // Simulação de dados usando a cópia
      const mockData: Apuracao[] = [
        {
          dataGeracao: dataBase.toLocaleDateString("pt-BR"),
          status: "Concluído",
          totalEmpresas: 42,
          erros: 2,
        },
        {
          dataGeracao: dataBase.toLocaleDateString("pt-BR"),
          status: "Processando",
          totalEmpresas: 35,
          erros: 0,
        },
        {
          dataGeracao: dataBase.toLocaleDateString("pt-BR"),
          status: "Erro",
          totalEmpresas: 18,
          erros: 5,
        },
      ];

      setApuracaoData(mockData);
    } catch (error) {
      console.error("Erro ao buscar apurações:", error);
      alert("Ocorreu um erro ao buscar os dados");
    } finally {
      setIsLoading(false);
    }
  };

  // Componente personalizado para o cabeçalho
  const CustomCaption = ({ displayMonth }: { displayMonth: Date }) => {
    const monthName = [
      "Janeiro",
      "Fevereiro",
      "Março",
      "Abril",
      "Maio",
      "Junho",
      "Julho",
      "Agosto",
      "Setembro",
      "Outubro",
      "Novembro",
      "Dezembro",
    ][displayMonth.getMonth()];

    return (
      <div className="flex items-center justify-between px-2">
        <button
          type="button"
          onClick={goToPreviousMonth}
          className="p-1 hover:bg-gray-100 rounded"
          aria-label="Mês anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="font-medium">{monthName}</span>
          <select
            value={displayMonth.getFullYear()}
            onChange={handleYearChange}
            className="p-1 border rounded-md bg-transparent text-sm focus:outline-none"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={goToNextMonth}
          className="p-1 hover:bg-gray-100 rounded"
          aria-label="Próximo mês"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    );
  };

  return (
    <Card className="p-4 px-8 flex-1 gap-2">
      <div className="flex flex-col gap-4 items-center">
        <h2 className="text-xl font-semibold">Selecione uma data para apurar impostos</h2>

        <DayPicker
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          locale={ptBR}
          month={currentMonth}
          onMonthChange={setCurrentMonth}
          formatters={{
            formatWeekdayName,
          }}
          components={{
            Caption: CustomCaption,
          }}
          className="border rounded-md p-2"
        />

        <div className="flex gap-2">
          <Button onClick={handleEmit} disabled={isLoading}>
            {isLoading ? "Processando..." : "Emitir"}
          </Button>
          {selectedDate && (
            <Button
              variant="outline"
              onClick={() => {
                setSelectedDate(undefined);
                setApuracaoData([]);
              }}
            >
              Limpar seleção
            </Button>
          )}
        </div>

        {selectedDate && (
          <p className="text-sm text-muted-foreground">
            Data selecionada: {selectedDate.toLocaleDateString("pt-BR")}
          </p>
        )}

        {apuracaoData.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-4">CONSULTA DE APURAÇÕES</h3>
            <div className="border rounded-md">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="font-semibold text-center">DATA DA GERAÇÃO</TableHead>
                    <TableHead className="font-semibold text-center">STATUS</TableHead>
                    <TableHead className="font-semibold text-center">TOTAL DE EMPRESAS</TableHead>
                    <TableHead className="font-semibold text-center">ERROS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apuracaoData.map((item) => (
                    <TableRow
                      key={`${item.dataGeracao}-${item.status}`}
                      className={apuracaoData.indexOf(item) % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    >
                      <TableCell className="text-center">{item.dataGeracao}</TableCell>
                      <TableCell className="text-center">
                        <span
                          className={`inline-flex items-center justify-center px-2 py-1 rounded text-xs font-medium min-w-[100px] ${
                            item.status === "Concluído"
                              ? "bg-green-100 text-green-800"
                              : item.status === "Processando"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {item.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">{item.totalEmpresas}</TableCell>
                      <TableCell className="text-center">{item.erros}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

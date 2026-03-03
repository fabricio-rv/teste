"use client";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { useState } from "react";
import { DateRange, type RangeKeyDict } from "react-date-range";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

export function DatePickerWithRange({
  onChange,
  ranges,
}: {
  onChange: (ranges: RangeKeyDict) => void;
  ranges: {
    startDate: Date;
    endDate: Date;
    key: string;
  }[];
}) {
  const [open, setOpen] = useState(false);
  const [focusedRange, setFocusedRange] = useState<any>([0, 1]);

  const customPtBR = {
    ...ptBR,
    localize: {
      ordinalNumber: (n: number) => n.toString(),
      era: (n: number) => (n === 0 ? "AC" : "DC"),
      quarter: (n: number) => ["1º", "2º", "3º", "4º"][n - 1],
      month: (n: number) =>
        [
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
        ][n],
      day: (n: number) => ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"][n],
      dayPeriod: (n: number) => (n === 0 ? "AM" : "PM"),
    },
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
          <CalendarIcon className="mr-2 h-4 w-4" />
          {ranges[0].startDate ? (
            ranges[0].endDate ? (
              <>
                {format(ranges[0].startDate, "dd/MM/yyyy", { locale: ptBR })} -{" "}
                {format(ranges[0].endDate, "dd/MM/yyyy", { locale: ptBR })}
              </>
            ) : (
              format(ranges[0].startDate, "dd/MM/yyyy", { locale: ptBR })
            )
          ) : (
            <span>Escolha uma data</span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0" align="start">
        <div className="hidden">{format(new Date(), "MMM d, yyyy", { locale: ptBR })}</div>

        <DateRange
          editableDateInputs={true}
          onChange={(r) => {
            onChange(r);
            setFocusedRange([0, 1]); // apos qualquer seleção, mantem foco no endDate
          }}
          moveRangeOnFirstSelection={false}
          ranges={ranges}
          focusedRange={focusedRange}
          onRangeFocusChange={(fr) => {
            const next = fr ?? [0, 1];
            setFocusedRange(next);
            if (next?.[1] === 0) setFocusedRange([0, 1]);
          }}
          months={2}
          direction="horizontal"
          locale={customPtBR}
          rangeColors={["#3b82f6"]}
          className="border-0"
          showDateDisplay={false}
          disabledDates={[]}
        />
      </PopoverContent>
    </Popover>
  );
}

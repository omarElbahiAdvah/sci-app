import * as React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DateRangePickerProps {
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
  onDateFromChange: (date: Date | undefined) => void;
  onDateToChange: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
}

export function DateRangePicker({
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  placeholder = "Filtrer par date",
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);

  const clearDates = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDateFromChange(undefined);
    onDateToChange(undefined);
  };

  const hasDateFilter = dateFrom || dateTo;

  const formatDateRange = () => {
    if (dateFrom && dateTo) {
      return `${format(dateFrom, "dd/MM/yyyy", { locale: fr })} - ${format(dateTo, "dd/MM/yyyy", { locale: fr })}`;
    }
    if (dateFrom) {
      return `Depuis ${format(dateFrom, "dd/MM/yyyy", { locale: fr })}`;
    }
    if (dateTo) {
      return `Jusqu'au ${format(dateTo, "dd/MM/yyyy", { locale: fr })}`;
    }
    return placeholder;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "justify-start text-left font-normal",
            !hasDateFilter && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          <span className="flex-1 truncate">{formatDateRange()}</span>
          {hasDateFilter && (
            <X
              className="ml-2 h-4 w-4 hover:text-destructive"
              onClick={clearDates}
            />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="p-3 border-b">
          <p className="text-sm font-medium">Sélectionner une période</p>
        </div>
        <div className="flex gap-2 p-3">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium">Date début</p>
            <Calendar
              mode="single"
              selected={dateFrom}
              onSelect={onDateFromChange}
              locale={fr}
              initialFocus
            />
          </div>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium">Date fin</p>
            <Calendar
              mode="single"
              selected={dateTo}
              onSelect={onDateToChange}
              locale={fr}
              disabled={(date) => dateFrom ? date < dateFrom : false}
            />
          </div>
        </div>
        <div className="flex gap-2 p-3 border-t">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              const today = new Date();
              const weekAgo = new Date(today);
              weekAgo.setDate(weekAgo.getDate() - 7);
              onDateFromChange(weekAgo);
              onDateToChange(today);
            }}
          >
            7 derniers jours
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              const today = new Date();
              const monthAgo = new Date(today);
              monthAgo.setMonth(monthAgo.getMonth() - 1);
              onDateFromChange(monthAgo);
              onDateToChange(today);
            }}
          >
            30 derniers jours
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onDateFromChange(undefined);
              onDateToChange(undefined);
              setOpen(false);
            }}
          >
            Effacer
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

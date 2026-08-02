import { addMonthsToMonth, currentMonth, monthLabel } from "@/lib/dates";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function MonthPicker({
  value,
  onChange,
  months = 18,
}: {
  value: string;
  onChange: (month: string) => void;
  months?: number;
}) {
  const base = currentMonth();
  const options = Array.from({ length: months }, (_, i) => addMonthsToMonth(base, -i));
  if (!options.includes(value)) options.unshift(value);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full xs:w-[170px] sm:w-[190px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((m) => (
          <SelectItem key={m} value={m}>
            {monthLabel(m)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

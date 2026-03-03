import { forwardRef } from "react";
import type { Control, FieldValues, Path } from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type InputProps = React.ComponentProps<typeof Input>;

interface InputFormProps<T extends FieldValues> extends InputProps {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  description?: string;
  classNameItem?: string;
  type?: "text" | "password" | "select" | "date" | "number" | "email";
  options?: { value: string; label: string }[];
}

const InputForm = <T extends FieldValues>(
  {
    name,
    control,
    label,
    description,
    classNameItem,
    type = "text",
    options = [],
    ...props
  }: InputFormProps<T>,
  ref?: React.Ref<HTMLInputElement>,
) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn("w-full", classNameItem)}>
          {label && <FormLabel>{label}</FormLabel>}

          <FormControl>
            {type === "select" ? (
              <select
                {...field}
                className={cn(
                  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                  props.className,
                )}
              >
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <Input {...field} {...props} type={type} ref={ref} />
            )}
          </FormControl>

          {description && <FormDescription>{description}</FormDescription>}

          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default forwardRef(InputForm) as <T extends FieldValues>(
  props: InputFormProps<T> & { ref?: React.Ref<HTMLInputElement> },
) => JSX.Element;

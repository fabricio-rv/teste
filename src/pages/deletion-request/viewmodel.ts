import { useForm } from "react-hook-form";
import type { FormSchema } from "./schema";

export function useDeletionRequest() {
  const deletionRequestFormControl = useForm<FormSchema>({
    defaultValues: {
      email: "",
      phone: "",
      description: "",
    },
  });

  return {
    deletionRequestFormControl,
  };
}

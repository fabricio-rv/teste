import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import type { HttpClient } from "@/domain/interfaces/HttpClient";
import { useNotificacaosService } from "@/services/notificacoes";
import { type FormSchema, formSchema } from "./schema";

export function usePushNotificationsViewmodel({ httpClient }: { httpClient: HttpClient }) {
  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      titulo: "",
      body: "",
    },
  });
  const { emitirNotificacoes } = useNotificacaosService({ httpClient });

  const onSubmit = async (data: FormSchema) => {
    try {
      await emitirNotificacoes(data);

      form.reset();
      toast.success("Notificação enviada com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("falha ao enviar notificação");
    }
  };

  return {
    form,
    onSubmit,
  };
}

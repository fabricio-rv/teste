import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { usePushNotificationsViewmodel } from "./viewmodel";

type Props = ReturnType<typeof usePushNotificationsViewmodel>;

export function PushNotificationsView(props: Props) {
  const { form, onSubmit } = props;
  return (
    <>
      <div className="flex flex-col max-w-[640px] mx-auto mt-8">
        <h1 className="text-lg">Emissão de notificações</h1>
        <p className="text-sm font-normal text-neutral-600">
          Envie notificações para todos os usuários Lybber.
        </p>
      </div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="border border-neutral-300 rounded-md mt-6 flex-col p-4 space-y-6 max-w-[640px] mx-auto"
        >
          <FormField
            control={form.control}
            name="titulo"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-neutral-800">
                  Título (cabeçalho da notificação)
                </FormLabel>
                <FormControl>
                  <Input placeholder="Digite um título para sua notificação" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="body"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-neutral-800">Descrição (corpo da notificação)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Descrição para sua notificação"
                    {...field}
                    cols={20}
                    rows={10}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full">
            Enviar
          </Button>
        </form>
      </Form>
    </>
  );
}

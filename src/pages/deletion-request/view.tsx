import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { useDeletionRequest } from "./viewmodel";

type Props = ReturnType<typeof useDeletionRequest>;

export function DeletionRequestView(props: Props) {
  const { deletionRequestFormControl } = props;

  return (
    <div className="h-[100dvh] flex items-center justify-center flex-col max-w-[600px] mx-auto">
      <header className="flex flex-col mb-6 w-full">
        <h2 className="text-[#282828] text-2xl font-medium mb-2">Exclusão de dados</h2>
        <p>Preencha os campos abaixo para solicitar a exclusão dos seus dados.</p>
      </header>
      <form className="flex flex-col gap-4 mb-4 items-stretch w-full ">
        <div className="flex flex-col gap-1 justify-center flex-1">
          <Label className="cursor-pointer" htmlFor="deletion-request-email">
            E-mail
          </Label>
          <Controller
            name="email"
            control={deletionRequestFormControl.control}
            render={({ field }) => (
              <Input
                id="deletion-request-email flex-1"
                placeholder="Digite seu e-mail"
                {...field}
              />
            )}
          />
        </div>

        <div className="flex flex-col gap-1 justify-center">
          <Label className="cursor-pointer" htmlFor="deletion-request-email">
            Telefone
          </Label>
          <Controller
            name="email"
            control={deletionRequestFormControl.control}
            render={({ field }) => (
              <Input
                id="deletion-request-email"
                placeholder="Digite seu número de contato"
                {...field}
              />
            )}
          />
        </div>

        <div className="flex flex-col gap-1 justify-center">
          <Label className="cursor-pointer" htmlFor="deletion-request-email">
            Motivo
          </Label>
          <Controller
            name="description"
            control={deletionRequestFormControl.control}
            render={({ field }) => (
              <Textarea
                rows={800}
                id="deletion-request-email"
                placeholder="Nos conte o motivo da decisão"
                {...field}
              />
            )}
          />
        </div>

        <Button type="submit" className="mt-auto">
          Enviar
        </Button>
      </form>
    </div>
  );
}

import { Check } from "lucide-react";
import { ModalEditPlan } from "@/components/modal/edit-plan";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { usePlans } from "./viewmodel";

type Props = ReturnType<typeof usePlans>;

export function PlansView(props: Props) {
  const { isOpen, setIsOpen, planos, loading, error } = props;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  if (loading) {
    return (
      <Card className="p-4 px-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="flex gap-4 flex-col sm:flex-row">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="flex-1 max-w-[360px] h-[600px]" />
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-4 px-8">
        <div className="text-center py-8">
          <p className="text-red-500">Erro ao carregar planos: {error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Tentar novamente
          </Button>
        </div>
      </Card>
    );
  }

  if (planos.length === 0) {
    return (
      <Card className="p-4 px-8">
        <div className="text-center py-8">
          <p>Nenhum plano disponível no momento</p>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className="p-4 px-8 justify-center flex-col">
        <header>
          <h2 className="text-xl font-bold">Planos Lybber</h2>
        </header>

        <section className="flex items-stretch justify-between gap-4 flex-col sm:flex-row">
          {planos.map((plano) => {
            const precoAtivo = plano.prices.find((p) => p.ativo) || plano.prices[0];

            return (
              <div
                key={plano.id}
                className="flex-1 max-w-[360px] border-2 border-black p-4 flex flex-col rounded-md bg-white"
              >
                <div className="flex flex-col flex-1">
                  <header className="flex flex-col mb-4">
                    <h2 className="text-lg font-bold text-gray-900">{plano.nome}</h2>
                    <p className="text-sm text-gray-600 mt-1">{plano.descricao}</p>
                  </header>

                  <div className="mb-4">
                    <div className="flex items-end gap-1">
                      <span className="text-3xl font-bold text-gray-900">
                        {formatPrice(precoAtivo?.preco || 0)}
                      </span>
                      <span className="text-sm text-gray-600 mb-1">/mês</span>
                    </div>
                  </div>

                  <Separator className="my-2" />

                  <ul className="flex flex-col gap-3 my-4 flex-1">
                    {plano.spans.map((span) => (
                      <li key={span} className="flex items-start gap-2">
                        <Check className="text-green-500 mt-0.5 flex-shrink-0" size={16} />
                        <span className="text-sm">{span}</span>
                      </li>
                    ))}
                  </ul>

                  {/* <Button className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white">
                    Dados do Plano
                  </Button> */}
                </div>
              </div>
            );
          })}
        </section>
      </Card>

      <ModalEditPlan isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

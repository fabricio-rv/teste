import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import Modal from ".";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export function ModalEditPlan({ isOpen, onClose }: Props) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Editar informações do plano">
      <form onSubmit={() => {}} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <Label>Nome do plano</Label>
          <Input placeholder="Digite um nome para o plano" />
        </div>
        <div className="flex flex-col gap-1">
          <Label>Descrição do plano</Label>
          <Input placeholder="Digite uma descrição para o plano" />
        </div>
        <Button className="w-full mt-2">Salvar</Button>
      </form>
    </Modal>
  );
}

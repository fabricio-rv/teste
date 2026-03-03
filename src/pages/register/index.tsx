import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import InputForm from "@/components/form/input";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useAuthService } from "@/services/auth";

const RegisterSchema = z.object({
  nome: z
    .string()
    .min(1, { message: "Obrigatório" })
    .min(3, { message: "Nome deve ter pelo menos 3 caracteres" }),
  cpf: z
    .string()
    .min(1, { message: "Obrigatório" })
    .min(11, { message: "CPF deve ter 11 dígitos" }),
  genero: z.string().min(1, { message: "Obrigatório" }),
  email: z.string().min(1, { message: "Obrigatório" }).email({ message: "E-mail inválido" }),
  senha: z
    .string()
    .min(1, { message: "Obrigatório" })
    .min(4, { message: "Senha deve ter pelo menos 4 caracteres" }),
  telefone: z.string().min(1, { message: "Obrigatório" }).min(11, { message: "Telefone inválido" }),
  dataNascimento: z
    .string()
    .min(1, { message: "Obrigatório" })
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Data de nascimento inválida",
    }),
  endereco: z.object({
    cep: z.string().min(1, { message: "Obrigatório" }).min(8, { message: "CEP inválido" }),
    estado: z.string().min(1, { message: "Obrigatório" }).min(2, { message: "Estado inválido" }),
    cidade: z.string().min(1, { message: "Obrigatório" }).min(2, { message: "Cidade inválida" }),
    bairro: z.string().min(1, { message: "Obrigatório" }).min(2, { message: "Bairro inválido" }),
    logradouro: z
      .string()
      .min(1, { message: "Obrigatório" })
      .min(2, { message: "Logradouro inválido" }),
    numero: z.string().min(1, { message: "Obrigatório" }).min(1, { message: "Número inválido" }),
  }),
});

type RegisterData = z.infer<typeof RegisterSchema>;

export function RegisterPage() {
  const { register } = useAuthService();
  const form = useForm<RegisterData>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      nome: "",
      cpf: "",
      genero: "",
      email: "",
      senha: "",
      telefone: "",
      dataNascimento: "",
      endereco: {
        cep: "",
        estado: "",
        cidade: "",
        bairro: "",
        logradouro: "",
        numero: "",
      },
    },
  });

  // Função para buscar CEP
  const fetchCEP = async (cep: string) => {
    if (cep.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (!data.erro) {
          form.setValue("endereco.estado", data.uf);
          form.setValue("endereco.cidade", data.localidade);
          form.setValue("endereco.bairro", data.bairro);
          form.setValue("endereco.logradouro", data.logradouro);
        }
      } catch (err) {
        console.error("Erro ao buscar CEP:", err);
        toast.error("Erro ao buscar CEP");
      }
    }
  };

  async function onSubmit(data: RegisterData) {
    const toastPendingId = toast.loading("Criando sua conta...");
    try {
      await register(data);
      toast.success("Conta criada com sucesso!", { id: toastPendingId });
      form.reset({
        nome: "",
        cpf: "",
        genero: "",
        email: "",
        senha: "",
        telefone: "",
        dataNascimento: "",
        endereco: {
          cep: "",
          estado: "",
          cidade: "",
          bairro: "",
          logradouro: "",
          numero: "",
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao criar conta.";

      console.error(err);
      toast.error(message, { id: toastPendingId });
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-white">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full max-w-2xl bg-white border border-gray-300 shadow-sm p-6 rounded-lg"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-4">
              <h2 className="font-semibold text-lg text-gray-900">Dados Pessoais</h2>

              <InputForm name="nome" label="Nome Completo" control={form.control} />

              <InputForm name="cpf" label="CPF" control={form.control} />

              <InputForm
                name="genero"
                label="Gênero"
                control={form.control}
                type="select"
                options={[
                  { value: "masculino", label: "Masculino" },
                  { value: "feminino", label: "Feminino" },
                  { value: "outro", label: "Outro" },
                ]}
              />

              <InputForm
                name="dataNascimento"
                label="Data de Nascimento"
                control={form.control}
                type="date"
              />
            </div>

            <div className="space-y-4">
              <h2 className="font-semibold text-lg text-gray-900">Contato</h2>

              <InputForm name="email" label="E-mail" control={form.control} type="email" />

              <InputForm name="telefone" label="Telefone" control={form.control} />

              <InputForm name="senha" label="Senha" control={form.control} type="password" />
            </div>
          </div>

          <div className="mb-6">
            <h2 className="font-semibold text-lg mb-4 text-gray-900">Endereço</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <InputForm
                name="endereco.cep"
                label="CEP"
                control={form.control}
                onBlur={(e) => fetchCEP(e.target.value.replace(/\D/g, ""))}
              />

              <InputForm name="endereco.estado" label="Estado" control={form.control} />

              <InputForm name="endereco.cidade" label="Cidade" control={form.control} />

              <InputForm name="endereco.bairro" label="Bairro" control={form.control} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="md:col-span-2">
                <InputForm name="endereco.logradouro" label="Logradouro" control={form.control} />
              </div>

              <InputForm name="endereco.numero" label="Número" control={form.control} />
            </div>
          </div>

          <Button type="submit" className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white">
            Criar conta
          </Button>
        </form>
      </Form>
    </div>
  );
}

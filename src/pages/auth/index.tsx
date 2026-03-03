import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import InputForm from "@/components/form/input";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useSessionStore } from "@/context/zustand";
import { useAuthService } from "@/services/auth";

const FormSchema = z.object({
  email: z.string().email({ message: "Por favor, insira um endereço de e-mail válido." }),
  password: z.string().min(4, { message: "A senha deve ter pelo menos 4 caracteres." }),
});

type FormData = z.infer<typeof FormSchema>;

export function AuthPage() {
  const { isFetching, setName } = useSessionStore((store) => store);
  const { login } = useAuthService();
  const navigate = useNavigate();
  const form = useForm<FormData>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: FormData) {
    const toastPendingId = toast.loading("Fazendo login...");
    try {
      const response = await login({ login: data.email, senha: data.password });
      toast.success(`Bem-vindo, ${response.nome}!`, { id: toastPendingId });
      setName(response.nome);
      navigate("/admin");
    } catch (err) {
      const message =
        // err instanceof Error
        //   ? err.message
        //   : 'Erro ao fazer login.';
        err instanceof Error ? err.message : "Erro ao fazer login.";

      console.error(err);
      toast.error(message, { id: toastPendingId });
    }
  }

  return (
    <div className="flex items-center justify-center h-screen w-screen">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col bg-accent items-center justify-between gap-2 max-w-sm w-full m-auto border border-stone-200 shadow-md p-6 rounded-lg"
        >
          <img src="/images/logo-sidebar.png" className="mt-8 w-[200px] h-auto" alt="Logo" />
          <div className="w-full gap-4">
            <h1 className="font-bold text-4xl text-center text-accent-foreground mb-4">Login</h1>
            <InputForm
              name="email"
              label="E-mail"
              placeholder="email@example.com"
              type="email"
              control={form.control}
            />
            <InputForm
              name="password"
              label="Senha"
              placeholder="Insira sua senha"
              type="password"
              control={form.control}
            />
          </div>

          <Button type="submit" disabled={isFetching} className="w-full">
            Login
          </Button>

          {/* <div className="text-center mt-4">
            <span className="text-sm text-muted-foreground">
              Não tem uma conta?{' '}
              <Link
                to="/auth/register"
                className="text-primary hover:underline font-medium"
              >
                Cadastre-se
              </Link>
            </span>
          </div> */}
        </form>
      </Form>
    </div>
  );
}

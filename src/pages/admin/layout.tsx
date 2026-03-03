import { useEffect } from "react";
import toast from "react-hot-toast";
import { Outlet, useNavigate } from "react-router-dom";
import { AppSidebar } from "@/components/sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AdminLayout() {
  const navigate = useNavigate();

  useEffect(() => {
    const sessionData = localStorage.getItem("session-store");
    //console.log("dados aqui")
    if (!sessionData) {
      navigate("/auth/login");
      toast.error("Autenticação necessária, faça login novamente");
      return;
    }

    // Verifica se o token não está presente e redireciona
    const { state } = JSON.parse(sessionData); // Extraindo o token corretamente
    const token = state.token;

    if (!token) {
      toast.error("Autenticação necessária, faça login novamente");
      navigate("/auth/login");
    }
  }, [navigate]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="w-full px-4 mt-6 font-roboto">
        <Outlet />
      </main>
    </SidebarProvider>
  );
}

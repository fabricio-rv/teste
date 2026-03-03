import {
  Bell,
  Briefcase,
  Building2,
  Calculator,
  ChevronRight,
  CreditCard,
  DollarSign,
  FileKey,
  FileText,
  LayoutPanelLeft,
  LogOut,
  type LucideIcon,
  Target,
  Users,
  Wrench,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSessionStore } from "@/context/zustand";
import { cn } from "@/lib/utils";
import { useAuthService } from "@/services/auth";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import SidebarRow from "./item";

interface SidebarItem {
  label: string;
  url: string;
  adminOnly?: boolean;
}

interface SidebarSection {
  title: string;
  icon: LucideIcon;
  items: SidebarItem[];
}

const baseSidebarSections: SidebarSection[] = [
  {
    title: "Dashboard",
    icon: LayoutPanelLeft,
    items: [
      {
        label: "Geral",
        url: "/admin/dados-usuarios",
      },
    ],
  },
  {
    title: "Financeiro",
    icon: DollarSign,
    items: [
      {
        label: "Planos",
        url: "/admin/finance/plans",
      },
      {
        label: "Recebimentos",
        url: "/admin/finance/subscription-payments",
      },
      {
        label: "Relatórios",
        url: "#",
      },
    ],
  },
  {
    title: "Clientes",
    icon: Briefcase,
    items: [
      {
        label: "Gestão de Empresas",
        url: "/admin/users/pending-businesses",
      },
      {
        label: "Empresas aprovadas",
        url: "/admin/users/approved-companies",
      },
      {
        label: "Empresas inativas",
        url: "/admin/users/inactive-companies",
      },
    ],
  },
  {
    title: "Auditoria",
    icon: FileText,
    items: [
      {
        label: "Logs de acesso",
        url: "/admin/logs-acesso",
      },
      {
        label: "Logs de documentos",
        url: "/admin/logs-documentos",
      },
    ],
  },
  {
    title: "Recursos Humanos",
    icon: Users,
    items: [
      {
        label: "Cadastrar funcionários",
        url: "/admin/cadastrar-funcionario",
        adminOnly: true,
      },
      {
        label: "Dados",
        url: "/admin/dados-usuarios-web",
        adminOnly: false,
      },
      {
        label: "Ticket de Suporte",
        url: "/admin/tickets",
      },
    ],
  },
  {
    title: "Cobranças",
    icon: CreditCard,
    items: [
      {
        label: "Inadimplentes",
        url: "#",
      },
    ],
  },
  {
    title: "Manutenção",
    icon: Wrench,
    items: [
      // {
      //   label: "Api QUESTOR",
      //   url: "#",
      // },
      // {
      //   label: "Api Prefeituras",
      //   url: "#",
      // },
      {
        label: "Solicitação de Exclusão",
        url: "/admin/solicitacao-exclusao",
      },
    ],
  },
  {
    title: "Lybber X Omie",
    icon: Building2,
    items: [
      {
        label: "Consulta",
        url: "",
      },
    ],
  },
  {
    title: "Transmissões",
    icon: Bell,
    items: [
      {
        label: "Emitir notificação",
        url: "/admin/broadcasts/push-notifications",
      },
    ],
  },
  {
    title: "Apurar impostos",
    icon: Calculator,
    items: [
      {
        label: "Apurar",
        url: "/admin/apurar-impostas-empresas",
      },
    ],
  },
  {
    title: "Leads",
    icon: Target,
    items: [
      {
        label: "Dados",
        url: "/admin/leads/dados",
      },
    ],
  },
];

// Seções exclusivas para administradores
const adminOnlySections: SidebarSection[] = [
  {
    title: "Atualizar Certificado",
    icon: FileKey,
    items: [
      {
        label: "Certificado",
        url: "/admin/atualizar-certificado",
      },
    ],
  },
];

export function AppSidebar() {
  const { toggleSidebar, open } = useSidebar();
  const { logout } = useAuthService();
  const { pathname } = useLocation();
  const { name } = useSessionStore((store) => store);

  const isAdmin =
    name === "Rodrigo" ||
    name === "Silvio Eduado da silva" ||
    name === "Henrique Serra Oliveiras" ||
    name === "Monique de Souza Marques" ||
    name === "Pedro Vinícius de Carvalho" ||
    name === "Raiane Mara Godoi da Conceição" ||
    name === "Leonardo Schneider" ||
    name === "Julia Maria Rosalina Secco Cristóvão";

  const getFilteredSections = (sections: SidebarSection[], admin: boolean) => {
    return sections
      .map((section) => ({
        ...section,
        items: section.items.filter((item) => !item.adminOnly || (item.adminOnly && admin)),
      }))
      .filter((section) => !section.items.every((item) => item.adminOnly) || admin);
  };

  const allSections = isAdmin
    ? [...baseSidebarSections, ...adminOnlySections]
    : baseSidebarSections;

  const sidebarSections = getFilteredSections(allSections, isAdmin);

  function handleLogout() {
    logout();
  }

  return (
    <Sidebar>
      <SidebarHeader className="flex items-center justify-center h-[10%]">
        <img src="/images/logo-sidebar.png" alt="Logo" width={150} height={50} />
        <button
          className="w-7 h-16 rounded-r-md bg-sidebar border border-sidebar-border absolute -right-7 flex items-center justify-center"
          onClick={toggleSidebar}
          type="button"
        >
          <ChevronRight className={cn(open && "transition-all rotate-180")} />
        </button>
      </SidebarHeader>
      <Separator />
      <SidebarContent className="flex h-[90%] styled-scroll">
        <SidebarGroup>
          <SidebarGroupLabel>Lybber Dashboard</SidebarGroupLabel>
          <SidebarGroupContent>
            {sidebarSections.map((section, index) => (
              <SidebarRow key={`${section.title}-${index}`} section={section} pathName={pathname} />
            ))}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <Separator />
      <SidebarFooter>
        <Button onClick={handleLogout} variant={"ghost"} className="cursor-pointer">
          <LogOut />
          Sair
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}

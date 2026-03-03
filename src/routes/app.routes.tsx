// AppRouter.tsx

import { Navigate, Route, Routes } from "react-router-dom";
import { useSessionStore } from "@/context/zustand";
import TicketDetailPage from "@/features/ticket/components/ticket-detail-page";
import { TicketsPage } from "@/features/ticket/components/ticket-page";
import ApprovedCompaniesPage from "@/pages/admin/approved-companies";
import { AtualizarCertificadoPage } from "@/pages/admin/atualizar-certificado";
import { PushNotificationsPage } from "@/pages/admin/broadcasts/push-notifications";
import { PlansPage } from "@/pages/admin/finance/plans";
import { FinanceSubscriptionPaymentsPage } from "@/pages/admin/finance/subscription-payments";
import { ApurarImpostosEmpresas } from "@/pages/admin/impostos";
import InactiveCompaniesPage from "@/pages/admin/inactive-companies";
import AdminLayout from "@/pages/admin/layout";
import { LeadsDadosPage } from "@/pages/admin/leads";
import { LogsPage } from "@/pages/admin/logsAcessos";
import { LogsDocumentosPage } from "@/pages/admin/logsDocumentos";
import { NotasFiscaisPage } from "@/pages/admin/notas-fiscais";
import { PagamentosPage } from "@/pages/admin/pagamentos";
import PendingBusinessPage from "@/pages/admin/pending-businesses";
import { PendingBusinessDetailsPage } from "@/pages/admin/pending-businesses/id";
import PendingBusinessPageQueries from "@/pages/admin/pending-businesses-queries";
import AdminProvider from "@/pages/admin/provider";
import SolicitacaoExclusaoPage from "@/pages/admin/solicitacao-exclusao";
import UserPage from "@/pages/admin/user";
import UserWebPage from "@/pages/admin/userWeb";
import { AuthPage } from "@/pages/auth";
import { DeletionRequestPage } from "@/pages/deletion-request";
import { RegisterPage } from "@/pages/register";

export default function AppRouter() {
  const { token } = useSessionStore((store) => store);

  return (
    <Routes>
      {/* Rotas públicas */}
      <Route path="/auth/login" element={<AuthPage />} />
      <Route path="/*" element={<Navigate to="/auth/login" replace />} />
      <Route path="/deletion-request" element={<DeletionRequestPage />} />

      {/* Rotas privadas */}
      {token ? (
        <Route
          path="/admin/*"
          element={
            <AdminProvider>
              <AdminLayout />
            </AdminProvider>
          }
        >
          <Route index element={<div />} />
          <Route path="broadcasts/push-notifications" element={<PushNotificationsPage />} />
          <Route path="notas-fiscais/:id" element={<NotasFiscaisPage />} />
          <Route path="pagamentos/:id" element={<PagamentosPage />} />
          <Route
            path="finance/subscription-payments"
            element={<FinanceSubscriptionPaymentsPage />}
          />
          <Route path="finance/plans" element={<PlansPage />} />
          <Route path="logs-acesso" element={<LogsPage />} />
          <Route path="logs-documentos" element={<LogsDocumentosPage />} />
          <Route path="users/pending-businesses" element={<PendingBusinessPage />} />
          <Route path="users/approved-companies" element={<ApprovedCompaniesPage />} />
          <Route path="users/inactive-companies" element={<InactiveCompaniesPage />} />
          <Route path="users/pending-businesses/:id" element={<PendingBusinessDetailsPage />} />
          <Route path="users/pending-businesses-queries" element={<PendingBusinessPageQueries />} />
          <Route path="apurar-impostas-empresas" element={<ApurarImpostosEmpresas />} />
          <Route path="leads/dados" element={<LeadsDadosPage />} />
          <Route path="cadastrar-funcionario" element={<RegisterPage />} />
          <Route path="dados-usuarios" element={<UserPage />} />
          <Route path="dados-usuarios-web" element={<UserWebPage />} />
          <Route path="atualizar-certificado" element={<AtualizarCertificadoPage />} />
          <Route path="solicitacao-exclusao" element={<SolicitacaoExclusaoPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="tickets/:id" element={<TicketDetailPage />} />
        </Route>
      ) : (
        <Route path="admin/*" element={<Navigate to="/auth/login" replace />} />
      )}
    </Routes>
  );
}

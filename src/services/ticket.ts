import type {
  RequestAdicionarAnexosTicket,
  RequestCriarTicket,
  ResponseTicketDetalhe,
} from "@/features/ticket/types/ticket";
import { AxiosAdapter } from "@/infra/http/axios";
import { type TicketListQuery, TicketRepository } from "@/repository/http/ticket";

export function useTicketService() {
  const ticketRepository = new TicketRepository(new AxiosAdapter());

  async function criarTicket(body: RequestCriarTicket) {
    try {
      const response = await ticketRepository.criarTicket(body);
      if (!response.sucesso) throw new Error(response.mensagem);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao criar ticket";
      throw new Error(`Erro ao criar ticket: ${message}`);
    }
  }

  async function adicionarAnexos(id: number, body: RequestAdicionarAnexosTicket) {
    try {
      const response = await ticketRepository.adicionarAnexos(id, body);
      if (!response.sucesso) throw new Error(response.mensagem);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao adicionar anexos";
      throw new Error(`Erro ao adicionar anexos: ${message}`);
    }
  }

  async function listarTickets(params?: TicketListQuery) {
    try {
      const response = await ticketRepository.listarTickets(params ?? {});
      if (!response.sucesso) throw new Error(response.mensagem);
      return response.data as ResponseTicketDetalhe[];
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar tickets";
      throw new Error(`Erro ao listar tickets: ${message}`);
    }
  }

  return { criarTicket, adicionarAnexos, listarTickets };
}

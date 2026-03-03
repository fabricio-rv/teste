import type { HttpClient } from "@/domain/interfaces/HttpClient";

export interface Documento {
  nome: string;
  base64: string;
}

export interface Socio {
  id: string;
  nome: string;
  telefone: string;
  dataNascimento: string;
  retiraProLabore: boolean;
  cpf: string;
  email: string;
  participacao: number;
  pis: string;
  documentoSocios: Documento[];
  socioAdministrador: boolean;
}

export interface Empresa {
  id: string;
  nomeUsuario: string;
  cnpj: string;
  razaoSocial: string;
  nomeContadorAntigo: string;
  telefoneContadorAntigo: string;
  emailContadorAntigo: string;
  telefone: string;
  endereco: string;
  bairro: string;
  cidade: string;
  cep: string;
  uf: string;
  regimeTributarioSimplesNacional: number;
  detalheAtividades: string;
  possuiAlvara: boolean;
  possuiCertificadoDigital: boolean;
  registroConselhoClasse: boolean;
  dataVencimentoCertificado: string;
  inicioContabilidade: string;
  documentosEmpresas: Documento[];
  socios: Socio[];
}

export interface ListarEmpresasParams {
  size: number;
  page: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export class EmpresaIdRepository {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  public async obterEmpresaPorId(idEmpresa: number) {
    return await this.httpClient.request<Empresa>({
      method: "get",
      url: "/empresas/empresa/solicitacao-detalhada",
      params: {
        idEmpresa: idEmpresa,
      },
    });
  }
}

import { useEffect, useState } from "react";
import type { RangeKeyDict } from "react-date-range";
import { Controller, useForm } from "react-hook-form";
import { DatePickerWithRange } from "@/components/form/datePickerWithRange";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/utils/format";
import type { usePendingBusinessQueries } from "./viewmodel";

type Props = ReturnType<typeof usePendingBusinessQueries>;

type FormValues = {
  search: string;
  period?: {
    startDate: Date;
    endDate: Date;
    key: string;
  }[];
};

export function PendingBusinessView(props: Props) {
  // const { handleSubmit, data, handleClinkOnUser } = props;
  const { handleSubmit, handleClinkOnUser } = props;
  const { control, watch, reset } = useForm<FormValues>();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const empresasData = [
    {
      mensagem: "Empresa registrada com sucesso.",
      sucesso: true,
      empresas: [
        {
          id: 1,
          nomeFantasia: "TechNova",
          razaoSocial: "TechNova Soluções Ltda",
          cnpj: "12.345.678/0001-01",
          imagemBase64: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA",
          status: true,
          dataCadastro: "2025-07-01T15:22:09.500Z",
          telefone: "(11) 1234-5678",
          area: "Tecnologia",
          email: "contato@technova.com",
          capitalSocial: 500000,
          naturezaJuridica: 2062,
          endereco: {
            cep: "01001-000",
            estado: "SP",
            cidade: "São Paulo",
            bairro: "Centro",
            logradouro: "Rua da Tecnologia",
            numero: "100",
          },
          atividades: [
            {
              cod: "62.01-5-01",
              descricao: "Desenvolvimento de softwares",
              servico: "Desenvolvimento",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Cadastro realizado com êxito.",
      sucesso: true,
      empresas: [
        {
          id: 2,
          nomeFantasia: "AgroMais",
          razaoSocial: "AgroMais do Brasil S/A",
          cnpj: "23.456.789/0001-10",
          imagemBase64: "data:image/png;base64,ABCD1234",
          status: false,
          dataCadastro: "2025-07-02T15:22:09.500Z",
          telefone: "(62) 9988-7766",
          area: "Agronegócio",
          email: "sac@agromais.com.br",
          capitalSocial: 300000,
          naturezaJuridica: 2038,
          endereco: {
            cep: "74000-000",
            estado: "GO",
            cidade: "Goiânia",
            bairro: "Setor Central",
            logradouro: "Av. da Produção",
            numero: "501",
          },
          atividades: [
            {
              cod: "01.11-3-01",
              descricao: "Cultivo de grãos",
              servico: "Agricultura",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Registro concluído.",
      sucesso: true,
      empresas: [
        {
          id: 3,
          nomeFantasia: "Construcivil",
          razaoSocial: "Construcivil Engenharia LTDA",
          cnpj: "34.567.890/0001-22",
          imagemBase64: "data:image/jpeg;base64,XYZ789==",
          status: true,
          dataCadastro: "2025-07-03T15:22:09.500Z",
          telefone: "(21) 3344-5566",
          area: "Construção",
          email: "engenharia@construcivil.com",
          capitalSocial: 800000,
          naturezaJuridica: 2062,
          endereco: {
            cep: "20040-002",
            estado: "RJ",
            cidade: "Rio de Janeiro",
            bairro: "Centro",
            logradouro: "Rua da Construção",
            numero: "250",
          },
          atividades: [
            {
              cod: "41.20-4-00",
              descricao: "Construção de edifícios",
              servico: "Obras",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Empresa cadastrada.",
      sucesso: true,
      empresas: [
        {
          id: 4,
          nomeFantasia: "EdukaBrasil",
          razaoSocial: "Instituto EdukaBrasil",
          cnpj: "45.678.901/0001-33",
          imagemBase64: "data:image/png;base64,QWERTY==",
          status: true,
          dataCadastro: "2025-06-03T15:22:09.500Z",
          telefone: "(31) 9988-3344",
          area: "Educação",
          email: "contato@edukabrasil.org",
          capitalSocial: 200000,
          naturezaJuridica: 3011,
          endereco: {
            cep: "30130-000",
            estado: "MG",
            cidade: "Belo Horizonte",
            bairro: "Savassi",
            logradouro: "Av. do Saber",
            numero: "12",
          },
          atividades: [
            {
              cod: "85.99-6-99",
              descricao: "Educação profissional",
              servico: "Cursos",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Cadastro efetuado.",
      sucesso: true,
      empresas: [
        {
          id: 5,
          nomeFantasia: "VidaCare",
          razaoSocial: "VidaCare Saúde Integrada Ltda",
          cnpj: "56.789.012/0001-44",
          imagemBase64: "data:image/jpeg;base64,AAEE1122==",
          status: true,
          dataCadastro: "2025-06-02T15:22:09.500Z",
          telefone: "(41) 3322-1144",
          area: "Saúde",
          email: "contato@vidacare.com.br",
          capitalSocial: 400000,
          naturezaJuridica: 2135,
          endereco: {
            cep: "80010-000",
            estado: "PR",
            cidade: "Curitiba",
            bairro: "Centro",
            logradouro: "Rua da Saúde",
            numero: "45",
          },
          atividades: [
            {
              cod: "86.10-1-01",
              descricao: "Atividades de hospitais",
              servico: "Serviços médicos",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Empresa ativa no sistema.",
      sucesso: true,
      empresas: [
        {
          id: 6,
          nomeFantasia: "EcoLimpa",
          razaoSocial: "EcoLimpa Soluções Ambientais LTDA",
          cnpj: "67.890.123/0001-55",
          imagemBase64: "data:image/png;base64,BBCCDDEE==",
          status: true,
          dataCadastro: "2025-05-03T15:22:09.500Z",
          telefone: "(85) 9999-8888",
          area: "Meio Ambiente",
          email: "ecolimpa@ambiental.com",
          capitalSocial: 100000,
          naturezaJuridica: 2135,
          endereco: {
            cep: "60000-000",
            estado: "CE",
            cidade: "Fortaleza",
            bairro: "Aldeota",
            logradouro: "Rua Verde",
            numero: "800",
          },
          atividades: [
            {
              cod: "38.11-4-00",
              descricao: "Coleta de resíduos não-perigosos",
              servico: "Coleta",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Dados empresariais atualizados.",
      sucesso: true,
      empresas: [
        {
          id: 7,
          nomeFantasia: "LogiTrans",
          razaoSocial: "LogiTrans Transportes e Logística Ltda",
          cnpj: "78.901.234/0001-66",
          imagemBase64: "data:image/png;base64,112233==",
          status: true,
          dataCadastro: "2025-05-01T15:22:09.500Z",
          telefone: "(92) 3344-2299",
          area: "Logística",
          email: "atendimento@logitrans.com",
          capitalSocial: 750000,
          naturezaJuridica: 2062,
          endereco: {
            cep: "69000-000",
            estado: "AM",
            cidade: "Manaus",
            bairro: "Adrianópolis",
            logradouro: "Av. das Cargas",
            numero: "32",
          },
          atividades: [
            {
              cod: "49.30-2-01",
              descricao: "Transporte rodoviário de carga",
              servico: "Frete",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Empresa adicionada com sucesso.",
      sucesso: true,
      empresas: [
        {
          id: 8,
          nomeFantasia: "BioVida",
          razaoSocial: "BioVida Produtos Naturais Ltda",
          cnpj: "89.012.345/0001-77",
          imagemBase64: "data:image/png;base64,BIOVIDA==",
          status: true,
          dataCadastro: "2025-05-06T15:22:09.500Z",
          telefone: "(71) 3234-5566",
          area: "Alimentos Naturais",
          email: "contato@biovida.com.br",
          capitalSocial: 150000,
          naturezaJuridica: 2062,
          endereco: {
            cep: "40100-000",
            estado: "BA",
            cidade: "Salvador",
            bairro: "Barra",
            logradouro: "Rua das Plantas",
            numero: "90",
          },
          atividades: [
            {
              cod: "10.92-9-01",
              descricao: "Fabricação de alimentos naturais",
              servico: "Produção",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Nova empresa integrada.",
      sucesso: true,
      empresas: [
        {
          id: 9,
          nomeFantasia: "FashionMix",
          razaoSocial: "FashionMix Comércio de Roupas ME",
          cnpj: "90.123.456/0001-88",
          imagemBase64: "data:image/jpeg;base64,FASH123==",
          status: true,
          dataCadastro: "2025-05-08T15:22:09.500Z",
          telefone: "(48) 3344-7788",
          area: "Varejo",
          email: "sac@fashionmix.com",
          capitalSocial: 70000,
          naturezaJuridica: 2135,
          endereco: {
            cep: "88000-000",
            estado: "SC",
            cidade: "Florianópolis",
            bairro: "Centro",
            logradouro: "Rua da Moda",
            numero: "155",
          },
          atividades: [
            {
              cod: "47.81-4-00",
              descricao: "Comércio varejista de roupas",
              servico: "Varejo",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Empresa inserida com êxito.",
      sucesso: true,
      empresas: [
        {
          id: 10,
          nomeFantasia: "SaborCaseiro",
          razaoSocial: "SaborCaseiro Alimentos Artesanais Ltda",
          cnpj: "91.234.567/0001-99",
          imagemBase64: "data:image/png;base64,SABOR456==",
          status: true,
          dataCadastro: "2025-05-09T15:22:09.500Z",
          telefone: "(61) 9988-2233",
          area: "Alimentos",
          email: "contato@saborcaseiro.com",
          capitalSocial: 95000,
          naturezaJuridica: 2135,
          endereco: {
            cep: "70000-000",
            estado: "DF",
            cidade: "Brasília",
            bairro: "Asa Sul",
            logradouro: "Rua dos Sabores",
            numero: "10",
          },
          atividades: [
            {
              cod: "10.91-1-01",
              descricao: "Fabricação de alimentos prontos",
              servico: "Culinária",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Empresa validada e ativa.",
      sucesso: true,
      empresas: [
        {
          id: 11,
          nomeFantasia: "FinanPlus",
          razaoSocial: "FinanPlus Consultoria Financeira Ltda",
          cnpj: "92.345.678/0001-00",
          imagemBase64: "data:image/png;base64,FINANPLUS==",
          status: false,
          dataCadastro: "2025-05-10T15:22:09.500Z",
          telefone: "(11) 95555-1234",
          area: "Finanças",
          email: "financeiro@finanplus.com.br",
          capitalSocial: 320000,
          naturezaJuridica: 2062,
          endereco: {
            cep: "04500-000",
            estado: "SP",
            cidade: "São Paulo",
            bairro: "Itaim Bibi",
            logradouro: "Av. dos Investimentos",
            numero: "500",
          },
          atividades: [
            {
              cod: "66.19-3-02",
              descricao: "Consultoria em investimentos",
              servico: "Consultoria",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Cadastro empresarial finalizado.",
      sucesso: true,
      empresas: [
        {
          id: 12,
          nomeFantasia: "ArtesOnline",
          razaoSocial: "ArtesOnline Loja de Artesanato LTDA",
          cnpj: "93.456.789/0001-11",
          imagemBase64: "data:image/jpeg;base64,ARTES123==",
          status: true,
          dataCadastro: "2025-05-11T15:22:09.500Z",
          telefone: "(27) 3232-1122",
          area: "Comércio Eletrônico",
          email: "vendas@artesonline.com",
          capitalSocial: 30000,
          naturezaJuridica: 2135,
          endereco: {
            cep: "29000-000",
            estado: "ES",
            cidade: "Vitória",
            bairro: "Praia do Canto",
            logradouro: "Rua das Artes",
            numero: "20",
          },
          atividades: [
            {
              cod: "47.89-0-01",
              descricao: "Venda de produtos artesanais online",
              servico: "E-commerce",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Organização cadastrada no sistema.",
      sucesso: true,
      empresas: [
        {
          id: 13,
          nomeFantasia: "PetCareCenter",
          razaoSocial: "PetCareCenter Clínica Veterinária",
          cnpj: "94.567.890/0001-22",
          imagemBase64: "data:image/jpeg;base64,PETCARE==",
          status: true,
          dataCadastro: "2025-05-12T15:22:09.500Z",
          telefone: "(98) 98888-1122",
          area: "Serviços Veterinários",
          email: "contato@petcarecenter.com",
          capitalSocial: 125000,
          naturezaJuridica: 2135,
          endereco: {
            cep: "65000-000",
            estado: "MA",
            cidade: "São Luís",
            bairro: "Renascença",
            logradouro: "Av. dos Bichos",
            numero: "55",
          },
          atividades: [
            {
              cod: "75.00-1-00",
              descricao: "Atividades veterinárias",
              servico: "Consultas e cuidados animais",
              principal: true,
            },
          ],
        },
      ],
    },
    {
      mensagem: "Empresa conectada ao sistema.",
      sucesso: true,
      empresas: [
        {
          id: 14,
          nomeFantasia: "InovaTechLabs",
          razaoSocial: "InovaTech Laboratórios Ltda",
          cnpj: "95.678.901/0001-33",
          imagemBase64: "data:image/png;base64,INOVA456==",
          status: false,
          dataCadastro: "2025-05-13T15:22:09.500Z",
          telefone: "(62) 91234-5678",
          area: "Pesquisa e Desenvolvimento",
          email: "pesquisa@innovatech.com",
          capitalSocial: 600000,
          naturezaJuridica: 2062,
          endereco: {
            cep: "74000-123",
            estado: "GO",
            cidade: "Goiânia",
            bairro: "Jardim Goiás",
            logradouro: "Rua da Inovação",
            numero: "121",
          },
          atividades: [
            {
              cod: "72.19-9-99",
              descricao: "Pesquisa experimental em ciências",
              servico: "Pesquisa",
              principal: true,
            },
          ],
        },
      ],
    },
  ];
  //const filterUsers = (users: typeof data) => {
  // Função de filtro corrigida
  const filterUsers = (users: typeof empresasData) => {
    const period = watch("period");
    const searchTerm = (watch("search") || "").toLowerCase().trim();

    return users
      .flatMap((item) => item.empresas)
      .filter((empresa) => {
        let dateMatch = true;
        if (period?.[0]?.startDate) {
          const userDate = new Date(empresa.dataCadastro);
          const startDate = new Date(period[0].startDate);
          startDate.setHours(0, 0, 0, 0);

          const endDate = period[0].endDate
            ? new Date(period[0].endDate)
            : new Date(period[0].startDate);
          endDate.setHours(23, 59, 59, 999);

          dateMatch = userDate >= startDate && userDate <= endDate;
        }

        let nameMatch = true;
        if (searchTerm) {
          nameMatch =
            empresa.nomeFantasia.toLowerCase().includes(searchTerm) ||
            empresa.razaoSocial.toLowerCase().includes(searchTerm) ||
            empresa.cnpj.includes(searchTerm);
        }

        return dateMatch && nameMatch;
      });
  };

  //const filteredUsers = filterUsers(data);
  const filteredUsers = filterUsers(empresasData);
  const paginatedData = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    setCurrentPage(1);
  }, [watch("period"), watch("search")]);

  const handleClearFilters = () => {
    reset({
      search: "",
      period: undefined,
    });
    setCurrentPage(1);
  };
  return (
    <Card className="p-4 px-8 gap-2">
      <h2 className="text-xl font-bold mb-2">Aberturas de empresas solicitadas</h2>

      <div className="flex items-center">
        <form onSubmit={handleSubmit} className="flex gap-2 mb-4 items-end flex-1">
          <div className="flex flex-col gap-1 justify-center">
            <Label className="cursor-pointer" htmlFor="filter-client">
              Filtrar por Empresa
            </Label>
            <Controller
              name="search"
              control={control}
              render={({ field }) => (
                <Input
                  id="filter-client"
                  className="w-80"
                  placeholder="Digite o nome do usuário..."
                  {...field}
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label className="cursor-pointer" htmlFor="filter-periodo">
              Filtrar por Período
            </Label>
            <Controller
              name="period"
              control={control}
              render={({ field }) => (
                <DatePickerWithRange
                  ranges={
                    field.value || [
                      {
                        startDate: new Date(),
                        endDate: new Date(),
                        key: "selection",
                      },
                    ]
                  }
                  onChange={(ranges: RangeKeyDict) => {
                    field.onChange([ranges.selection]);
                  }}
                />
              )}
            />
          </div>

          <Button type="submit" className="ml-auto">
            Pesquisar
          </Button>
          <Button type="button" onClick={handleClearFilters} variant="outline" className="ml-2">
            Limpar Filtros
          </Button>
        </form>
      </div>

      <p>Total de itens encontrados: {filteredUsers.length}</p>

      <div className="rounded-md border">
        <ScrollArea className="h-[60vh]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empresa</TableHead>
                <TableHead>Data da Solicitação</TableHead>
                <TableHead>Atividade</TableHead>
                <TableHead>CNPJ</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length > 0 ? (
                paginatedData.map((empresa) => (
                  <TableRow
                    key={empresa.id}
                    onClick={() => handleClinkOnUser(empresa.id)}
                    className="cursor-pointer hover:bg-gray-50"
                  >
                    <TableCell className="text-center">{empresa.razaoSocial}</TableCell>
                    <TableCell className="text-center">
                      {formatDate(empresa.dataCadastro)}
                    </TableCell>
                    <TableCell className="text-center">
                      {empresa.atividades[0]?.descricao || "N/A"}
                    </TableCell>
                    <TableCell className="text-center">{empresa.cnpj}</TableCell>
                    <TableCell className="text-center">
                      {empresa.status ? "Aprovado" : "Pendente"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      <div className="flex items-center justify-end space-x-2">
        <div className="flex-1 text-sm text-muted-foreground">
          Página {currentPage} de {Math.ceil(filteredUsers.length / itemsPerPage)}
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setCurrentPage((prev) =>
                Math.min(prev + 1, Math.ceil(filteredUsers.length / itemsPerPage)),
              )
            }
            disabled={currentPage === Math.ceil(filteredUsers.length / itemsPerPage)}
          >
            Próximo
          </Button>
        </div>
      </div>
    </Card>
  );
}

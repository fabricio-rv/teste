import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import Modal from "@/components/modal";
import { Card } from "@/components/ui/card";
import type { Empresa } from "@/repository/http/empresaId";
import { useEmpresaCodeervice } from "@/services/codigo";
import { useEmpresaIdService } from "@/services/empresaId";
import { formatCEP, formatCNPJ, formatDate, formatPhoneNumber } from "@/utils/format";
import { InfoView } from "./components/info-view";
import { PdfFile } from "./components/pdf-file";
import type { usePendingBusinessDetails } from "./viewmodel";

type Props = ReturnType<typeof usePendingBusinessDetails>;

const onlyNumbers = (value: string) => {
  return value.replace(/\D/g, "");
};

type Displayable =
  | string
  | number
  | null
  | boolean
  | undefined
  | Array<unknown>
  | Record<string, unknown>;

export function PendingBusinessDetailsView(props: Props) {
  const { id } = useParams<{ id: string }>();
  const { isOpenModal, setIsOpenModal, handleClickPdf, pdfUrl } = props;
  const empresaIdService = useEmpresaIdService();
  const empresaCodeService = useEmpresaCodeervice();
  const [dados, setDados] = useState<Empresa | null>(null);
  const [loading, setLoading] = useState(true);
  const [codigo, setCodigo] = useState("");
  const [enviandoCodigo, setEnviandoCodigo] = useState(false);
  const [editando, _setEditando] = useState(false);
  const [dadosEditados, setDadosEditados] = useState<Empresa | null>(null);
  const [senhaCertificado, setSenhaCertificado] = useState("");
  const [arquivoCertificado, setArquivoCertificado] = useState<File | null>(null);
  const navigate = useNavigate();

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    const fetchDadosEmpresa = async () => {
      if (!id) return;

      try {
        const empresaData = await empresaIdService.dadosEmpresa(Number(id));
        setDados(empresaData);
      } catch (error) {
        console.error("Erro ao carregar dados da empresa:", error);
        toast.error("Erro ao carregar dados da empresa");
      } finally {
        setLoading(false);
      }
    };

    fetchDadosEmpresa();
  }, []);

  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  // const iniciarEdicao = () => {
  //   if (dados) {
  //     setDadosEditados(JSON.parse(JSON.stringify(dados)));
  //     setEditando(true);
  //   }
  // };

  const handleEnviarCodigo = async () => {
    if (!codigo.trim() || !id) {
      toast.error("Por favor, digite um código válido.");
      return;
    }

    setEnviandoCodigo(true);
    try {
      await empresaCodeService.codeEmpresa(codigo, Number(id));
      setCodigo("");
      toast.success("Código enviado com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao enviar código!");
    } finally {
      setEnviandoCodigo(false);
    }
  };

  // const handleSalvarAlteracoes = async () => {
  //   if (!dadosEditados) return;

  //   try {
  //     // const dadosParaEnviar = {
  //     //   ...dadosEditados,
  //     //   senhaCertificado: senhaCertificado || undefined,
  //     //   arquivoCertificado: arquivoCertificado || undefined
  //     // };

  //     // console.log("Dados a serem salvos:", dadosParaEnviar);

  //     setDados(dadosEditados);
  //     setEditando(false);
  //     setDadosEditados(null);
  //     setSenhaCertificado("");
  //     setArquivoCertificado(null);
  //     toast.success("Alterações salvas com sucesso!");
  //   } catch (error) {
  //     console.error("Erro ao salvar alterações:", error);
  //     toast.error("Erro ao salvar alterações!");
  //   }
  // };

  // const handleCancelarEdicao = () => {
  //   setEditando(false);
  //   setDadosEditados(null);
  //   setSenhaCertificado("");
  //   setArquivoCertificado(null);
  // };

  const handleInputChange = <K extends keyof Empresa>(field: K, value: Empresa[K]) => {
    setDadosEditados((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        [field]: value,
      };
    });
  };

  const handleCnpjChange = (value: string) => {
    const numbers = onlyNumbers(value);
    const formattedValue = formatCNPJ(numbers);
    handleInputChange("cnpj", formattedValue);
  };

  const handleTelefoneChange = (value: string) => {
    const numbers = onlyNumbers(value);
    const formattedValue = formatPhoneNumber(numbers);
    handleInputChange("telefone", formattedValue);
  };

  const handleArquivoCertificadoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (
        file.type === "application/x-pkcs12" ||
        file.name.endsWith(".pfx") ||
        file.name.endsWith(".p12")
      ) {
        setArquivoCertificado(file);
        toast.success("Arquivo de certificado selecionado com sucesso!");
      } else {
        toast.error("Por favor, selecione um arquivo de certificado válido (.pfx ou .p12)");
        e.target.value = "";
      }
    }
  };

  const shouldDisplay = (value: Displayable) => {
    if (value === null || value === undefined) return false;
    if (typeof value === "string" && value.trim() === "") return false;
    if (typeof value === "number" && value === 0) return false;
    if (Array.isArray(value) && value.length === 0) return false;
    if (typeof value === "object" && Object.keys(value).length === 0) return false;
    return true;
  };

  const getDisplayValue = (value: Displayable, formatFn?: (val: Displayable) => string) => {
    if (!shouldDisplay(value)) return "Não informado";
    return formatFn ? formatFn(value) : value;
  };

  const handleNF = () => {
    navigate(`/admin/notas-fiscais/${dados?.cnpj}`);
  };
  const handlePagamento = () => {
    navigate(`/admin/pagamentos/${dados?.cnpj}`);
  };

  if (loading) {
    return (
      <div className="w-full px-4 py-6">
        <Card className="p-8 text-center">
          <div>Carregando dados...</div>
        </Card>
      </div>
    );
  }

  if (!dados) {
    return (
      <div className="w-full px-4 py-6">
        <Card className="p-8 text-center">
          <div>Nenhum dado encontrado para esta empresa.</div>
        </Card>
      </div>
    );
  }
  const dadosParaExibir = editando ? dadosEditados : dados;

  if (!dadosParaExibir) {
    return (
      <div className="w-full px-4 py-6">
        <Card className="p-8 text-center">
          <div>Nenhum dado encontrado para esta empresa.</div>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-6">
      <Card className="p-4 px-8 gap-2 w-full">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Solicitação detalhada</h2>

          {/* <div className="flex gap-2">
            {editando ? (
              <>
                <button
                  type="button"
                  onClick={handleSalvarAlteracoes}
                  className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                >
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={handleCancelarEdicao}
                  className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
                >
                  Cancelar
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={iniciarEdicao}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Editar Informações
              </button>
            )}
          </div> */}
        </div>

        <header className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2">
            <img
              alt="Foto de perfil do usuário."
              className="rounded-full w-16 h-16"
              src="/images/customer-placeholder.jpg"
            />
            <span className="font-medium text-sm">
              {dadosParaExibir.nomeUsuario || "Nome não disponível"}
            </span>
          </div>
        </header>

        <div className="mt-6">
          <h3 className="text-base font-semibold mb-4">Dados da empresa:</h3>
          <Card className="flex flex-col gap-4 p-6 border border-gray-300">
            <div className="flex items-start gap-4">
              <label htmlFor="nomeUsuario" className="text-sm font-medium text-gray-700 w-32 mt-2">
                Razão Social:
              </label>
              {!editando ? (
                <div className="flex-1">
                  <InfoView label="" value={String(getDisplayValue(dadosParaExibir.nomeUsuario))} />
                </div>
              ) : (
                <input
                  type="text"
                  value={dadosParaExibir.nomeUsuario || ""}
                  onChange={(e) => handleInputChange("nomeUsuario", e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Digite a razão social"
                />
              )}
            </div>

            <div className="flex items-start gap-4">
              <label htmlFor="cnpj" className="text-sm font-medium text-gray-700 w-32 mt-2">
                CNPJ:
              </label>
              {!editando ? (
                <div className="flex-1">
                  <InfoView
                    label=""
                    value={String(
                      getDisplayValue(dadosParaExibir.cnpj, (val) =>
                        typeof val === "string" ? formatCNPJ(val) : "",
                      ),
                    )}
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={dadosParaExibir.cnpj || ""}
                  onChange={(e) => handleCnpjChange(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Digite o CNPJ"
                  maxLength={18}
                />
              )}
            </div>

            <div className="flex items-start gap-4">
              <label htmlFor="telefone" className="text-sm font-medium text-gray-700 w-32 mt-2">
                Telefone:
              </label>
              {!editando ? (
                <div className="flex-1">
                  <InfoView
                    label=""
                    value={String(
                      getDisplayValue(dadosParaExibir.telefone, (val) =>
                        typeof val === "string" ? formatPhoneNumber(val) : "",
                      ),
                    )}
                  />
                </div>
              ) : (
                <input
                  id="telefone"
                  type="text"
                  value={dadosParaExibir.telefone || ""}
                  onChange={(e) => handleTelefoneChange(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Digite o telefone"
                  maxLength={15}
                />
              )}
            </div>

            <div className="flex items-start gap-4">
              <label htmlFor="endereco" className="text-sm font-medium text-gray-700 w-32 mt-2">
                Endereço:
              </label>
              {!editando ? (
                <div className="flex-1">
                  <InfoView label="" value={String(getDisplayValue(dadosParaExibir.endereco))} />
                </div>
              ) : (
                <input
                  id="endereco"
                  type="text"
                  value={dadosParaExibir.endereco || ""}
                  onChange={(e) => handleInputChange("endereco", e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Digite o endereço"
                />
              )}
            </div>

            <div className="flex gap-4">
              <div className="flex-1 flex items-start gap-4">
                <label htmlFor="bairro" className="text-sm font-medium text-gray-700 w-32 mt-2">
                  Bairro:
                </label>
                {!editando ? (
                  <div className="flex-1">
                    <InfoView label="" value={String(getDisplayValue(dadosParaExibir.bairro))} />
                  </div>
                ) : (
                  <input
                    id="bairro"
                    type="text"
                    value={dadosParaExibir.bairro || ""}
                    onChange={(e) => handleInputChange("bairro", e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Digite o bairro"
                  />
                )}
              </div>
              <div className="flex-1 flex items-start gap-4">
                <label htmlFor="cidade" className="text-sm font-medium text-gray-700 w-32 mt-2">
                  Cidade:
                </label>
                {!editando ? (
                  <div className="flex-1">
                    <InfoView label="" value={String(getDisplayValue(dadosParaExibir.cidade))} />
                  </div>
                ) : (
                  <input
                    id="cidade"
                    type="text"
                    value={dadosParaExibir.cidade || ""}
                    onChange={(e) => handleInputChange("cidade", e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Digite a cidade"
                  />
                )}
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-1 flex items-start gap-4">
                <label htmlFor="uf" className="text-sm font-medium text-gray-700 w-32 mt-2">
                  UF:
                </label>
                {!editando ? (
                  <div className="flex-1">
                    <InfoView label="" value={String(getDisplayValue(dadosParaExibir.uf))} />
                  </div>
                ) : (
                  <input
                    id="uf"
                    type="text"
                    value={dadosParaExibir.uf || ""}
                    onChange={(e) => handleInputChange("uf", e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Digite a UF"
                  />
                )}
              </div>
              <div className="flex-1 flex items-start gap-4">
                <label htmlFor="cep" className="text-sm font-medium text-gray-700 w-32 mt-2">
                  CEP:
                </label>
                {!editando ? (
                  <div className="flex-1">
                    <InfoView
                      label=""
                      value={String(
                        getDisplayValue(dadosParaExibir.cep, (val) =>
                          typeof val === "string" ? formatCEP(val) : "",
                        ),
                      )}
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    value={dadosParaExibir.cep || ""}
                    onChange={(e) => handleInputChange("cep", e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Digite o CEP"
                  />
                )}
              </div>
            </div>

            <div className="flex items-start gap-4">
              <label
                htmlFor="regime-tributario"
                className="text-sm font-medium text-gray-700 w-32 mt-2"
              >
                Regime Tributário:
              </label>
              {!editando ? (
                <div className="flex-1">
                  <InfoView
                    label=""
                    value={String(
                      getDisplayValue(dadosParaExibir.regimeTributarioSimplesNacional, (val) =>
                        val === 1 ? "Simples Nacional" : "Micro empresa individual (MEI)",
                      ),
                    )}
                  />
                </div>
              ) : (
                <select
                  value={dadosParaExibir.regimeTributarioSimplesNacional || 0}
                  onChange={(e) =>
                    handleInputChange(
                      "regimeTributarioSimplesNacional",
                      Number.parseInt(e.target.value, 10),
                    )
                  }
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={0}>Micro empresa individual (MEI)</option>
                  <option value={1}>Simples Nacional</option>
                </select>
              )}
            </div>

            <div className="flex items-start gap-4">
              <label
                htmlFor="detalhes-atividade"
                className="text-sm font-medium text-gray-700 w-32 mt-2"
              >
                Detalhes das Atividades:
              </label>
              {!editando ? (
                <div className="flex-1">
                  <InfoView
                    label=""
                    value={String(getDisplayValue(dadosParaExibir.detalheAtividades))}
                  />
                </div>
              ) : (
                <textarea
                  id="detalhes-atividade"
                  value={dadosParaExibir.detalheAtividades || ""}
                  onChange={(e) => handleInputChange("detalheAtividades", e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Digite os detalhes das atividades"
                />
              )}
            </div>

            <div className="flex gap-4">
              <div className="flex-1 flex items-start gap-4">
                <label
                  htmlFor="possui-alvara"
                  className="text-sm font-medium text-gray-700 w-32 mt-2"
                >
                  Possui Alvará:
                </label>
                {!editando ? (
                  <div className="flex-1">
                    <InfoView
                      label=""
                      value={String(
                        getDisplayValue(dadosParaExibir.possuiAlvara, (val) =>
                          val ? "Sim" : "Não",
                        ),
                      )}
                    />
                  </div>
                ) : (
                  <select
                    value={dadosParaExibir.possuiAlvara ? "true" : "false"}
                    onChange={(e) => handleInputChange("possuiAlvara", e.target.value === "true")}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="false">Não</option>
                    <option value="true">Sim</option>
                  </select>
                )}
              </div>
              <div className="flex-1 flex items-start gap-4">
                <label
                  htmlFor="possui-certificado-digital"
                  className="text-sm font-medium text-gray-700 w-32 mt-2"
                >
                  Possui Certificado Digital:
                </label>
                {!editando ? (
                  <div className="flex-1">
                    <InfoView
                      label=""
                      value={String(
                        getDisplayValue(dadosParaExibir.possuiCertificadoDigital, (val) =>
                          val ? "Sim" : "Não",
                        ),
                      )}
                    />
                  </div>
                ) : (
                  <select
                    value={dadosParaExibir.possuiCertificadoDigital ? "true" : "false"}
                    onChange={(e) =>
                      handleInputChange("possuiCertificadoDigital", e.target.value === "true")
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="false">Não</option>
                    <option value="true">Sim</option>
                  </select>
                )}
              </div>
            </div>

            {dadosParaExibir.possuiCertificadoDigital && (
              <>
                <div className="flex items-start gap-4">
                  <label
                    htmlFor="vencimeto-certificado"
                    className="text-sm font-medium text-gray-700 w-32 mt-2"
                  >
                    Vencimento do Certificado:
                  </label>
                  {!editando ? (
                    <div className="flex-1">
                      <InfoView
                        label=""
                        value={String(
                          getDisplayValue(dadosParaExibir.dataVencimentoCertificado, (val) =>
                            typeof val === "string" ? formatDate(val) : "",
                          ),
                        )}
                      />
                    </div>
                  ) : (
                    <input
                      type="date"
                      value={dadosParaExibir.dataVencimentoCertificado || ""}
                      onChange={(e) =>
                        handleInputChange("dataVencimentoCertificado", e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                {editando && (
                  <>
                    <div className="flex items-start gap-4">
                      <label
                        htmlFor="senha-certificado"
                        className="text-sm font-medium text-gray-700 w-32 mt-2"
                      >
                        Senha do Certificado:
                      </label>
                      <input
                        type="password"
                        value={senhaCertificado}
                        onChange={(e) => setSenhaCertificado(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Digite a senha do certificado"
                      />
                    </div>

                    <div className="flex items-start gap-4">
                      <label
                        htmlFor="arquivo-certificado"
                        className="text-sm font-medium text-gray-700 w-32 mt-2"
                      >
                        Arquivo do Certificado:
                      </label>
                      <div className="flex-1">
                        <input
                          type="file"
                          onChange={handleArquivoCertificadoChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          accept=".pfx,.p12,application/x-pkcs12"
                        />
                        <p className="text-xs text-gray-500 mt-1">Formatos aceitos: .pfx, .p12</p>
                        {arquivoCertificado && (
                          <p className="text-sm text-green-600 mt-1">
                            Arquivo selecionado: {arquivoCertificado.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            <div className="flex items-start gap-4">
              <label
                htmlFor="registro-conselho"
                className="text-sm font-medium text-gray-700 w-32 mt-2"
              >
                Registro no Conselho:
              </label>
              {!editando ? (
                <div className="flex-1">
                  <InfoView
                    label=""
                    value={String(
                      getDisplayValue(dadosParaExibir.registroConselhoClasse, (val) =>
                        val ? "Sim" : "Não",
                      ),
                    )}
                  />
                </div>
              ) : (
                <select
                  value={dadosParaExibir.registroConselhoClasse ? "true" : "false"}
                  onChange={(e) =>
                    handleInputChange("registroConselhoClasse", e.target.value === "true")
                  }
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="false">Não</option>
                  <option value="true">Sim</option>
                </select>
              )}
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3">
                Código de acesso para a geração do DAS:
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  placeholder="Digite o código aqui..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={enviandoCodigo}
                />
                <button
                  type="button"
                  onClick={handleEnviarCodigo}
                  disabled={enviandoCodigo || !codigo.trim()}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {enviandoCodigo ? "Enviando..." : "Enviar Código"}
                </button>
              </div>
            </div>

            {dadosParaExibir.documentosEmpresas &&
              dadosParaExibir.documentosEmpresas.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium mb-3">Documentos da Empresa:</h4>
                  <div className="flex flex-row flex-wrap gap-4">
                    {dadosParaExibir.documentosEmpresas.map((doc) => (
                      <PdfFile
                        key={`empresa-doc-${doc.base64}`}
                        fileName={doc.nome}
                        handleClick={() => handleClickPdf(doc.base64, doc.nome)}
                      />
                    ))}
                  </div>
                </div>
              )}

            {(shouldDisplay(dadosParaExibir.nomeContadorAntigo) ||
              shouldDisplay(dadosParaExibir.telefoneContadorAntigo) ||
              shouldDisplay(dadosParaExibir.emailContadorAntigo)) && (
              <>
                <h3 className="text-base font-semibold mt-6 mb-4">Contador antigo:</h3>

                <div className="flex items-start gap-4">
                  <label htmlFor="nome" className="text-sm font-medium text-gray-700 w-32 mt-2">
                    Nome:
                  </label>
                  {!editando ? (
                    <div className="flex-1">
                      <InfoView
                        label=""
                        value={String(getDisplayValue(dadosParaExibir.nomeContadorAntigo))}
                      />
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={dadosParaExibir.nomeContadorAntigo || ""}
                      onChange={(e) => handleInputChange("nomeContadorAntigo", e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Digite o nome do contador"
                    />
                  )}
                </div>

                <div className="flex items-start gap-4">
                  <label htmlFor="telefone" className="text-sm font-medium text-gray-700 w-32 mt-2">
                    Telefone:
                  </label>
                  {!editando ? (
                    <div className="flex-1">
                      <InfoView
                        label=""
                        value={String(
                          getDisplayValue(dadosParaExibir.telefoneContadorAntigo, (val) =>
                            typeof val === "string" ? formatPhoneNumber(val) : "",
                          ),
                        )}
                      />
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={dadosParaExibir.telefoneContadorAntigo || ""}
                      onChange={(e) => handleTelefoneChange(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Digite o telefone"
                      maxLength={15}
                    />
                  )}
                </div>

                <div className="flex items-start gap-4">
                  <label htmlFor="email" className="text-sm font-medium text-gray-700 w-32 mt-2">
                    Email:
                  </label>
                  {!editando ? (
                    <div className="flex-1">
                      <InfoView
                        label=""
                        value={String(getDisplayValue(dadosParaExibir.emailContadorAntigo))}
                      />
                    </div>
                  ) : (
                    <input
                      type="email"
                      value={dadosParaExibir.emailContadorAntigo || ""}
                      onChange={(e) => handleInputChange("emailContadorAntigo", e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Digite o email"
                    />
                  )}
                </div>
              </>
            )}
          </Card>
        </div>

        {dadosParaExibir.socios && dadosParaExibir.socios.length > 0 && (
          <div className="mt-6">
            <h3 className="text-base font-semibold mb-4">Sócios:</h3>
            <Card className="flex flex-col gap-6 p-6 border border-gray-300">
              {dadosParaExibir.socios.map((socio, index) => (
                <div key={socio.id} className={index > 0 ? "border-t pt-6" : ""}>
                  {socio.socioAdministrador && (
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded mb-3 inline-block">
                      Responsável RF
                    </span>
                  )}

                  {socio.documentoSocios && socio.documentoSocios.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium mb-2">Documentos do Sócio:</h4>
                      <div className="flex flex-row flex-wrap gap-4">
                        {socio.documentoSocios.map((doc) => (
                          <PdfFile
                            key={`socio-${index}-doc-${doc.base64}`}
                            fileName={`${doc.nome}`}
                            handleClick={() => handleClickPdf(doc.base64, doc.nome)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </Card>
          </div>
        )}

        <div className="mt-8">
          <h3 className="text-base font-semibold mb-4">Módulos da empresa:</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <button
              type="button"
              className="flex flex-col items-center justify-center p-4 bg-blue-50 text-blue-700 rounded-lg border border-blue-200 hover:bg-blue-100 hover:border-blue-300 transition-all"
              onClick={handleNF}
            >
              <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <title>Ícone de Nota Fiscal</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span className="text-sm font-medium">NOTAS FISCAIS</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center justify-center p-4 bg-green-50 text-green-700 rounded-lg border border-green-200 hover:bg-green-100 hover:border-green-300 transition-all"
            >
              <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <title>Ícone de imposto</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-sm font-medium">IMPOSTOS</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center justify-center p-4 bg-blue-50 text-blue-700 rounded-lg border border-blue-200 hover:bg-blue-100 hover:border-blue-300 transition-all"
              onClick={handlePagamento}
            >
              <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <title>Ícone de pagamento</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
              <span className="text-sm font-medium">PAGAMENTO</span>
            </button>
            {/*
            <button
              type="button"
              className="flex flex-col items-center justify-center p-4 bg-purple-50 text-purple-700 rounded-lg border border-purple-200 hover:bg-purple-100 hover:border-purple-300 transition-all"
            >
              <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <title>Ícone de documentos</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span className="text-sm font-medium">DOCUMENTOS</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center justify-center p-4 bg-yellow-50 text-yellow-700 rounded-lg border border-yellow-200 hover:bg-yellow-100 hover:border-yellow-300 transition-all"
            >
              <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <title>Ícone de dctf</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span className="text-sm font-medium">DCTF</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center justify-center p-4 bg-gray-50 text-gray-700 rounded-lg border border-gray-200 hover:bg-gray-100 hover:border-gray-300 transition-all"
            >
              <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <title>Ícone de diversos</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
              </svg>
              <span className="text-sm font-medium">DIVERSOS</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center justify-center p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 hover:bg-red-100 hover:border-red-300 transition-all"
            >
              <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <title>Ícone de cobranças</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-sm font-medium">COBRANÇAS</span>
            </button> */}
          </div>
        </div>
      </Card>

      <Modal
        isOpen={isOpenModal}
        title="Visualizador de PDF"
        size="lg"
        onClose={() => setIsOpenModal(false)}
      >
        {pdfUrl ? (
          <div className="w-full h-full">
            <iframe
              src={pdfUrl}
              className="w-full min-h-[500px] rounded border"
              title="Visualizador de PDF"
            />
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">Nenhum PDF carregado</div>
        )}
      </Modal>
    </div>
  );
}

export enum RegisterState {
  UsuarioNaoAtivo = 0,

  DocumentacaoPendenteTrocaContador = 1,
  PagamentoPendenteTrocaContador = 2,
  DocumentacaoEnviadaTrocaContador = 3,

  DocumentacaoPendenteAberturaEmpresa = 4,
  DocumentacaoEnviadaAberturaEmpresa = 5,
  PagamentoPendenteAberturaEmpresa = 6,
  DocumentacaoValidacaoPendenteAberturaEmpresa = 7,
  DocumentacaoRecusadaAberturaEmpresa = 8,

  Completado = 99,
}

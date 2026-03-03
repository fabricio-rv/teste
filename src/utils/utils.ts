export function waitFor(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function removeNonNumbers(str: string) {
  return str.replace(/\D/g, "");
}

export function formatToBRL(value: number) {
  if (Number.isNaN(value)) return "R$0,00";

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function capitalizeFirstLetter(string: string) {
  if (!string) return ""; // Retorna uma string vazia se o valor for inválido
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

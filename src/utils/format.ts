export function formatDate(dataISO: string) {
  const data = new Date(dataISO);
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");

  // Remove o código do país se existir (55)
  let numberWithoutCountryCode = cleaned;
  if (cleaned.startsWith("55") && cleaned.length > 2) {
    numberWithoutCountryCode = cleaned.substring(2);
  }

  // Formata números de 10 dígitos (DDD + 8 dígitos)
  if (numberWithoutCountryCode.length === 10) {
    const match = numberWithoutCountryCode.match(/^(\d{2})(\d{4})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
  }

  // Formata números de 11 dígitos (DDD + 9 dígitos)
  if (numberWithoutCountryCode.length === 11) {
    const match = numberWithoutCountryCode.match(/^(\d{2})(\d{5})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
  }

  // Retorna o número original se não conseguir formatar
  return phone;
}

export function formatCurrency(value: number | string): string {
  // Converte para número se for string
  const numericValue = typeof value === "string" ? Number.parseFloat(value) : value;

  // Formata para o padrão brasileiro
  return numericValue.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
}

export function formatDateToYYYYMMDD(date: Date): string {
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}/${month}/${day}`;
}

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);

  // console.log("data", dateString)
  // Formata a data: DD/MM/YYYY HH:MM
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

// export const formatDateTimeBR = (dateString: string): string => {
//   const date = new Date(dateString);

//   // Converte para o horário de Brasília (UTC-3)
//   // Primeiro, obtém o tempo em UTC e adiciona 3 horas
//   const brasiliaOffset = -3 * 60; // Brasília é UTC-3 (em minutos)
//   const localOffset = date.getTimezoneOffset(); // offset local em minutos
//   const brasiliaTime = new Date(date.getTime() + (brasiliaOffset + localOffset) * 60000);

//   // Formata a data
//   const day = brasiliaTime.getDate().toString().padStart(2, "0");
//   const month = (brasiliaTime.getMonth() + 1).toString().padStart(2, "0");
//   const year = brasiliaTime.getFullYear();
//   const hours = brasiliaTime.getHours().toString().padStart(2, "0");
//   const minutes = brasiliaTime.getMinutes().toString().padStart(2, "0");

//   return `${day}/${month}/${year} ${hours}:${minutes}`;
// };

export const onlyNumbers = (value: string) => value.replace(/\D/g, "");

export const formatCPF = (value: string) => {
  const numbers = onlyNumbers(value);

  if (numbers.length <= 3) return numbers;
  if (numbers.length <= 6) return numbers.replace(/(\d{3})(\d+)/, "$1.$2");
  if (numbers.length <= 9) return numbers.replace(/(\d{3})(\d{3})(\d+)/, "$1.$2.$3");

  return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2}).*/, "$1.$2.$3-$4");
};

export const formatCNPJ = (value: string) => {
  const numbers = onlyNumbers(value);

  if (numbers.length <= 2) return numbers;
  if (numbers.length <= 5) return numbers.replace(/(\d{2})(\d+)/, "$1.$2");
  if (numbers.length <= 8) return numbers.replace(/(\d{2})(\d{3})(\d+)/, "$1.$2.$3");
  if (numbers.length <= 12) return numbers.replace(/(\d{2})(\d{3})(\d{3})(\d+)/, "$1.$2.$3/$4");

  return numbers.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2}).*/, "$1.$2.$3/$4-$5");
};

export const formatCEP = (value: string) => {
  const numbers = onlyNumbers(value);

  if (numbers.length <= 5) return numbers;

  return numbers.replace(/(\d{5})(\d{1,3}).*/, "$1-$2");
};

export const formatPIS = (value: string) => {
  const numbers = onlyNumbers(value);

  if (numbers.length <= 3) return numbers;
  if (numbers.length <= 8) return numbers.replace(/(\d{3})(\d+)/, "$1.$2");
  if (numbers.length <= 10) return numbers.replace(/(\d{3})(\d{5})(\d+)/, "$1.$2.$3");

  return numbers.replace(/(\d{3})(\d{5})(\d{2})(\d).*/, "$1.$2.$3-$4");
};

export function compactWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function onlyDigits(value: string): string {
  return value.replace(/\D+/g, '');
}

export function normalizeSearchTerm(value: string): string {
  return compactWhitespace(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function formatCpf(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);

  if (digits.length <= 3) {
    return digits;
  }

  if (digits.length <= 6) {
    return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  }

  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }

  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

export function formatPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);

  if (digits.length <= 2) {
    return digits;
  }

  const areaCode = digits.slice(0, 2);

  if (digits.length <= 6) {
    return `(${areaCode}) ${digits.slice(2)}`;
  }

  const firstBlockEnd = digits.length === 11 ? 7 : 6;
  return `(${areaCode}) ${digits.slice(2, firstBlockEnd)}-${digits.slice(firstBlockEnd)}`;
}

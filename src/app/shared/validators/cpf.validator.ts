import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { onlyDigits } from '../utils/string.utils';

function isValidCpf(value: string): boolean {
  const digits = onlyDigits(value);

  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  const numbers = digits.split('').map((digit) => Number(digit));

  const firstDigit =
    ((numbers.slice(0, 9).reduce((total, digit, index) => total + digit * (10 - index), 0) * 10) %
      11) %
    10;

  const secondDigit =
    ((numbers
      .slice(0, 10)
      .reduce((total, digit, index) => total + digit * (11 - index), 0) *
      10) %
      11) %
    10;

  return firstDigit === numbers[9] && secondDigit === numbers[10];
}

export function cpfValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '');

    if (!value) {
      return null;
    }

    return isValidCpf(value) ? null : { cpf: true };
  };
}

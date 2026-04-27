import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { onlyDigits } from '../utils/string.utils';

export function phoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '');

    if (!value) {
      return null;
    }

    const digits = onlyDigits(value);
    const isValid = digits.length === 10 || digits.length === 11;

    return isValid ? null : { phone: true };
  };
}

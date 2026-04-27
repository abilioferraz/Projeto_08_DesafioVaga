import { FormControl } from '@angular/forms';
import { cpfValidator } from './cpf.validator';
import { phoneValidator } from './phone.validator';

describe('custom validators', () => {
  it('accepts a valid CPF', () => {
    const validator = cpfValidator();
    const control = new FormControl('100.000.001-08');

    expect(validator(control)).toBeNull();
  });

  it('rejects an invalid CPF', () => {
    const validator = cpfValidator();
    const control = new FormControl('111.111.111-11');

    expect(validator(control)).toEqual({ cpf: true });
  });

  it('accepts a valid phone', () => {
    const validator = phoneValidator();
    const control = new FormControl('(11) 99876-1122');

    expect(validator(control)).toBeNull();
  });

  it('rejects an invalid phone', () => {
    const validator = phoneValidator();
    const control = new FormControl('123');

    expect(validator(control)).toEqual({ phone: true });
  });
});

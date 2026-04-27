import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { cpfValidator } from '../../../../shared/validators/cpf.validator';
import { phoneValidator } from '../../../../shared/validators/phone.validator';
import { formatCpf, formatPhone } from '../../../../shared/utils/string.utils';
import {
  PHONE_TYPE_OPTIONS,
  PhoneType,
  SaveUserPayload,
  UserFormDialogData,
} from '../../data-access/user.models';

type UserFormModel = {
  readonly email: FormControl<string>;
  readonly nome: FormControl<string>;
  readonly cpf: FormControl<string>;
  readonly telefone: FormControl<string>;
  readonly tipoTelefone: FormControl<PhoneType>;
};

@Component({
  selector: 'app-user-form-dialog',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './user-form-dialog.component.html',
  styleUrl: './user-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFormDialogComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly dialogRef =
    inject<MatDialogRef<UserFormDialogComponent, SaveUserPayload | undefined>>(MatDialogRef);

  protected readonly data = inject<UserFormDialogData>(MAT_DIALOG_DATA);
  protected readonly phoneTypeOptions = PHONE_TYPE_OPTIONS;
  protected readonly dialogTitle =
    this.data.mode === 'create' ? 'Adicionar novo usuario' : 'Editar usuario';

  protected readonly form: FormGroup<UserFormModel> = this.formBuilder.group({
    email: this.formBuilder.control(this.data.user?.email ?? '', {
      validators: [Validators.required, Validators.email],
    }),
    nome: this.formBuilder.control(this.data.user?.nome ?? '', {
      validators: [Validators.required, Validators.minLength(3)],
    }),
    cpf: this.formBuilder.control(this.data.user?.cpf ?? '', {
      validators: [Validators.required, cpfValidator()],
    }),
    telefone: this.formBuilder.control(this.data.user?.telefone ?? '', {
      validators: [Validators.required, phoneValidator()],
    }),
    tipoTelefone: this.formBuilder.control(this.data.user?.tipoTelefone ?? 'CELULAR', {
      validators: [Validators.required],
    }),
  });

  protected close(): void {
    this.dialogRef.close(undefined);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    this.dialogRef.close({
      id: this.data.user?.id,
      email: value.email.trim().toLowerCase(),
      nome: value.nome.trim(),
      cpf: formatCpf(value.cpf),
      telefone: formatPhone(value.telefone),
      tipoTelefone: value.tipoTelefone,
    });
  }

  protected hasError(controlName: keyof UserFormModel): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected getErrorMessage(controlName: keyof UserFormModel): string {
    const control = this.form.controls[controlName];

    if (control.hasError('required')) {
      return 'Campo obrigatorio.';
    }

    if (controlName === 'email' && control.hasError('email')) {
      return 'Informe um e-mail valido.';
    }

    if (controlName === 'nome' && control.hasError('minlength')) {
      return 'Informe pelo menos 3 caracteres.';
    }

    if (controlName === 'cpf' && control.hasError('cpf')) {
      return 'Informe um CPF valido.';
    }

    if (controlName === 'telefone' && control.hasError('phone')) {
      return 'Informe um telefone com DDD valido.';
    }

    return 'Valor invalido.';
  }

  protected formatCpfInput(): void {
    const control = this.form.controls.cpf;
    control.setValue(formatCpf(control.getRawValue()), { emitEvent: false });
  }

  protected formatPhoneInput(): void {
    const control = this.form.controls.telefone;
    control.setValue(formatPhone(control.getRawValue()), { emitEvent: false });
  }
}

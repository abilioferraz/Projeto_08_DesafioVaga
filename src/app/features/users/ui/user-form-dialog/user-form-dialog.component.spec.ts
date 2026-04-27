import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { vi } from 'vitest';
import { UserFormDialogComponent } from './user-form-dialog.component';

describe('UserFormDialogComponent', () => {
  const dialogRefMock = {
    close: vi.fn<(value: unknown) => void>(),
  };

  beforeEach(async () => {
    dialogRefMock.close.mockReset();

    await TestBed.configureTestingModule({
      imports: [UserFormDialogComponent],
      providers: [
        provideNoopAnimations(),
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            mode: 'edit',
            user: {
              id: 'usr-001',
              nome: 'Giana Sandrini',
              email: 'giana@attornatus.com.br',
              cpf: '100.000.001-08',
              telefone: '(11) 99876-1122',
              tipoTelefone: 'CELULAR',
              createdAt: '2026-04-01T09:00:00.000Z',
              updatedAt: '2026-04-01T09:00:00.000Z',
            },
          },
        },
        {
          provide: MatDialogRef,
          useValue: dialogRefMock,
        },
      ],
    }).compileComponents();
  });

  it('pre-fills the form in edit mode', () => {
    const fixture = TestBed.createComponent(UserFormDialogComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const emailInput = host.querySelector('input[formcontrolname="email"]') as HTMLInputElement;

    expect(host.textContent).toContain('Editar usuario');
    expect(emailInput.value).toBe('giana@attornatus.com.br');
  });

  it('keeps submit disabled when the form is invalid', () => {
    const fixture = TestBed.createComponent(UserFormDialogComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const emailInput = host.querySelector('input[formcontrolname="email"]') as HTMLInputElement;
    const submitButton = host.querySelector('button[type="submit"]') as HTMLButtonElement;

    emailInput.value = 'email-invalido';
    emailInput.dispatchEvent(new Event('input'));
    emailInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(submitButton.disabled).toBe(true);
    expect(host.textContent).toContain('Informe um e-mail valido.');
  });

  it('submits normalized data when the form is valid', () => {
    const fixture = TestBed.createComponent(UserFormDialogComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const nomeInput = host.querySelector('input[formcontrolname="nome"]') as HTMLInputElement;
    const cpfInput = host.querySelector('input[formcontrolname="cpf"]') as HTMLInputElement;
    const telefoneInput = host.querySelector(
      'input[formcontrolname="telefone"]',
    ) as HTMLInputElement;
    const submitButton = host.querySelector('button[type="submit"]') as HTMLButtonElement;

    nomeInput.value = '  Giana Sandrini ';
    nomeInput.dispatchEvent(new Event('input'));
    cpfInput.value = '10000000108';
    cpfInput.dispatchEvent(new Event('input'));
    telefoneInput.value = '11998761122';
    telefoneInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    submitButton.click();

    expect(dialogRefMock.close).toHaveBeenCalledWith(
      expect.objectContaining({
        nome: 'Giana Sandrini',
        cpf: '100.000.001-08',
        telefone: '(11) 99876-1122',
      }),
    );
  });
});

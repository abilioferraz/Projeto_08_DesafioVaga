import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { PageEvent, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import {
  EMPTY,
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { UsersStore } from '../../data-access/users.store';
import { SaveUserPayload, User, UserFormDialogData } from '../../data-access/user.models';
import { UserFormDialogComponent } from '../../ui/user-form-dialog/user-form-dialog.component';
import { UserCardComponent } from '../../ui/user-card/user-card.component';

@Component({
  selector: 'app-users',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatToolbarModule,
    ReactiveFormsModule,
    UserCardComponent,
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
  providers: [UsersStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly store = inject(UsersStore);
  protected readonly searchControl = new FormControl('', { nonNullable: true });

  constructor() {
    this.searchControl.valueChanges
      .pipe(
        startWith(this.searchControl.getRawValue()),
        debounceTime(300),
        distinctUntilChanged(),
        tap((search) => this.store.updateSearch(search)),
        switchMap(() => this.store.loadUsers()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  protected trackByUserId(_: number, user: User): string {
    return user.id;
  }

  protected onPageChange(event: PageEvent): void {
    this.store.updatePage(event.pageIndex, event.pageSize);
    this.store.loadUsers().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  protected retry(): void {
    this.store.loadUsers().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  protected openCreateDialog(): void {
    this.openUserDialog({ mode: 'create' });
  }

  protected openEditDialog(user: User): void {
    this.openUserDialog({ mode: 'edit', user });
  }

  private openUserDialog(data: UserFormDialogData): void {
    this.dialog
      .open(UserFormDialogComponent, {
        autoFocus: false,
        width: '720px',
        maxWidth: '96vw',
        data,
      })
      .afterClosed()
      .pipe(
        filter((payload): payload is SaveUserPayload => payload !== undefined),
        switchMap((payload) => this.store.saveUser(payload)),
        tap((user) => {
          const action = data.mode === 'create' ? 'criado' : 'atualizado';
          this.snackBar.open(`Usuario ${user.nome} ${action} com sucesso.`, 'Fechar', {
            duration: 3000,
          });
        }),
        catchError(() => {
          this.snackBar.open(
            this.store.error() ?? 'Nao foi possivel salvar o usuario.',
            'Fechar',
            { duration: 4000 },
          );
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }
}

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { UsersComponent } from './users.component';

describe('UsersComponent', () => {
  async function waitForDelay(ms: number): Promise<void> {
    await new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }

  async function bootstrapComponent(): Promise<ComponentFixture<UsersComponent>> {
    const fixture = TestBed.createComponent(UsersComponent);
    fixture.detectChanges();
    await waitForDelay(900);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersComponent],
      providers: [provideNoopAnimations()],
    }).compileComponents();
  });

  it('renders the initial users list', async () => {
    const fixture = await bootstrapComponent();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelectorAll('app-user-card').length).toBe(6);
    expect(host.textContent).toContain('Giana Sandrini');
  });

  it('filters the list based on the search term', async () => {
    const fixture = await bootstrapComponent();
    const host = fixture.nativeElement as HTMLElement;
    const searchControl = Reflect.get(
      fixture.componentInstance,
      'searchControl',
    ) as FormControl<string>;

    searchControl.setValue('giana');
    fixture.detectChanges();

    await waitForDelay(900);
    fixture.detectChanges();

    expect(host.querySelectorAll('app-user-card').length).toBe(1);
    expect(host.textContent).toContain('Giana Sandrini');
  });

  it('shows the error state when the service fails', async () => {
    const fixture = await bootstrapComponent();
    const host = fixture.nativeElement as HTMLElement;
    const searchControl = Reflect.get(
      fixture.componentInstance,
      'searchControl',
    ) as FormControl<string>;

    searchControl.setValue('__error__');
    fixture.detectChanges();

    await waitForDelay(900);
    fixture.detectChanges();

    expect(host.textContent).toContain('Falha ao carregar a listagem');
  });
});

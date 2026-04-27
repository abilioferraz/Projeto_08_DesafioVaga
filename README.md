# Desafio Front-End Attus

Aplicacao Angular construida para atender o assessment tecnico descrito em [docs/technical-assessment-answers.md](./docs/technical-assessment-answers.md), com foco em arquitetura escalavel, tipagem forte e UX pronta para avaliacao.

## Stack

- Angular 21 standalone
- Angular Material
- Signals para estado local
- RxJS com `debounceTime`, `distinctUntilChanged`, `switchMap`, `catchError`, `finalize` e `tap`
- Vitest para testes unitarios

## Como rodar

```bash
npm install
npm start
```

Aplicacao disponivel em `http://localhost:4200`.

## Scripts

```bash
npm start
npm run build
npm test
npm run test:coverage
```

## Arquitetura

```text
src/app/
  core/
    models/
  shared/
    models/
    utils/
    validators/
  features/users/
    data-access/
    pages/users/
    ui/
      user-card/
      user-form-dialog/
```

## Decisoes tecnicas

- `Signals` foram escolhidos para o estado da feature por manterem a solucao leve, previsivel e facil de argumentar em entrevista.
- O `UserService` usa uma fonte mockada em memoria com regras de negocio reais: paginacao, filtro, validacao de duplicidade e simulacao de latencia.
- A busca e reativa no componente com `FormControl` + `RxJS`, sem `nested subscribe` e com cancelamento automatico via `switchMap`.
- A store local concentra `loading`, `error`, `saving`, paginacao e snapshot de consulta, mantendo a UI fina e testavel.
- O modal usa `Reactive Forms` tipado, validadores customizados de CPF/telefone e preenchimento automatico em modo de edicao.

## Fluxos implementados

- Listagem de usuarios em cards com `OnPush` e `trackBy`
- Busca por nome com debounce de 300 ms
- Loading, empty state e error state com retry
- Cadastro e edicao em modal
- Paginacao client-side
- Feedback visual com snackbar

## Observacoes para avaliacao

- Para validar o estado de erro de forma explicita, pesquise por `__error__`.
- As respostas teoricas do assessment estao em [docs/technical-assessment-answers.md](./docs/technical-assessment-answers.md).
- A leitura fria do documento e do prompt esta consolidada em [docs/assessment-analysis.md](./docs/assessment-analysis.md).

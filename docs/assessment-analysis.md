# Leitura fria do desafio

## O que o documento realmente pede

O arquivo nao pede apenas uma tela Angular. Ele combina duas entregas:

1. respostas tecnicas sobre TypeScript, RxJS, OnPush, Signals e NgRx;
2. uma aplicacao Angular com listagem de usuarios, busca reativa, modal de cadastro/edicao, testes e README.

## O que o prompt cobre e o que ele deixa de fora

O prompt que voce trouxe acerta muito bem a parte pratica da aplicacao, mas nao cobre sozinho o assessment inteiro. Ele deixa de fora:

- a refatoracao do codigo TypeScript da verdureira;
- a funcao generica `filtrarEPaginar<T>`;
- as respostas diretas sobre `OnPush`, `trackBy` e `Default`;
- o exercicio de cart com Signals;
- a estrutura de To-do com NgRx.

## Melhor estrategia de resolucao

- Entregar a aplicacao Angular pronta para rodar e demonstrar.
- Entregar um arquivo de respostas tecnicas em Markdown seguindo a ordem do documento.
- Manter a aplicacao auto-contida, sem depender de JSON Server ou backend externo.
- Escolher `Signals` para a feature principal, porque o documento aceita Signals ou NgRx e o prompt prefere Signals.
- Responder o item de NgRx separadamente no arquivo teorico, para mostrar dominio sem inflar a complexidade da aplicacao principal.

## Criterios que mais pesam na avaliacao

- Tipagem estrita e ausencia de `any`.
- Fluxo RxJS sem `subscribe` aninhado.
- `OnPush`, `trackBy`, `takeUntilDestroyed` e componentes standalone.
- Estado de loading, erro e formulario invalidado.
- Organizacao de pastas e clareza de responsabilidades.
- Testes que cubram service, store, formulario e pagina.

## Decisao de implementacao adotada

- Angular 21 standalone com Material e Vitest.
- `UsersStore` local com Signals.
- `UserService` mockado em memoria com paginacao, filtro, normalizacao e deteccao de duplicidade.
- Busca reativa no componente com `debounceTime(300)`, `distinctUntilChanged()` e `switchMap()`.
- Modal reativo tipado com validacao de CPF e telefone.

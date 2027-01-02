# dsh-dida

> Gerencie tarefas do TickTick diretamente no cabeçalho da sessão: filtre, adicione rápido, conclua, reagende, reordene arrastando e entregue tarefas a 11 ferramentas de agente.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-dida/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-dida/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-dida?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-dida?ref=badge)

```sh
dsh plugin --profile web add dsh-dida
```

> Plugin comunitário, sem afiliação com a DeepSeek. Repositório canônico: [PerryLink/dsh-dida](https://github.com/PerryLink/dsh-dida) ([espelho no Gitee](https://gitee.com/perrylink/dsh-dida)). O pacote legado `@perrylink/dsh-ticktick` está obsoleto.

![Real DSH Web UI screenshot: dsh-dida TickTick task panel open in a live session header](docs/assets/dsh-dida-hero-real.png)

*Captura real da interface Web do DSH (2026-12-13, DSH `dsh-v0.3.0-rc.1`): painel de tarefas do TickTick aberto no cabeçalho da sessão.*

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **3,554** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-dida); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Introdução

`dsh-dida` é uma ponte de tarefas do TickTick (Dida365) para o DeepSeek Harness. Ele adiciona um painel interativo de tarefas no cabeçalho da sessão Web, um cartão de configuração editável em tempo real na página Plugins, 11 ferramentas de agente `ticktick_*` e um `TicktickService` tipado sobre o endpoint MCP oficial do TickTick (`https://mcp.dida365.com`). Todas as leituras e gravações vão diretamente para sua conta na nuvem do TickTick, sem banco de dados local de tarefas.

## Início rápido

1. Instale o plugin no seu perfil Web e reinicie `dsh web`:

```sh
dsh plugin --profile web add dsh-dida
```

2. Obtenha um token de API `dp_` no TickTick Web (Avatar → Settings → Account & Security → API Token) e forneça-o por uma destas três fontes (em ordem de prioridade):
   - Campo secreto `token` em **Plugins → TickTick → Configure** (editável em tempo real)
   - Variável de ambiente `DIDA365_TOKEN`
   - Arquivo de token (padrão `$DSH_HOME/.ticktick-token`)
3. Clique no botão `ticktick` no cabeçalho da sessão ou chame `ticktick_lists` no chat para verificar a conectividade.

## Recursos principais

- **Painel de tarefas no cabeçalho da sessão**: Filtragem por lista, alternância entre abertas e concluídas, busca de texto completo, adição rápida com data de vencimento opcional, alternância de conclusão, exclusão confirmada, etiquetas de atrasadas/hoje/amanhã, reordenação por arrastar e soltar e colagem de token em uma etapa quando não configurado.
- **11 ferramentas de agente `ticktick_*`**: Cobrem status, listas, tarefas abertas/concluídas, criação, adição em lote, conclusão, exclusão, atualização de prazo, reordenação e busca — disponíveis automaticamente no Code Mode.
- **Recarga a quente do token e proteção de tarefas**: Relê o token Bearer a cada requisição e reinicia o cliente em HTTP 401 para que a rotação de token não exija reinicialização; `protectedTaskIds` bloqueia chamadas de escrita antes de qualquer requisição de rede.
- **Contornos para limitações upstream**: Contorna automaticamente erros de projeto do `update_task` no MCP do TickTick (mover para Inbox → atualizar → mover de volta) e exibe avisos de validação por lista sem descartar dados silenciosamente.

## Como funciona

![dsh-dida architecture: session-header panel, 11 agent tools, and config card funnel through TicktickService guardrails and a streamable-HTTP MCP client to the official TickTick endpoint](docs/assets/dsh-dida-flow-v5-light.svg)

O painel do navegador (`ctx.remote.ticktick.*`), o cartão de configuração (`ctx.configForms`) e as ferramentas de agente (`ctx.tools`) delegam a um único `TicktickService` apoiado por um cliente MCP HTTP em streaming minimalista conectado a `https://mcp.dida365.com`.

## Comandos, ferramentas e interface

| Superfície | Tipo | Finalidade |
|---|---|---|
| Painel `ticktick` | UI no cabeçalho da sessão | Filtrar listas, adicionar rápido, concluir, excluir, reagendar, reordenar e verificar status |
| Cartão Configure | Formulário na página Plugins | Editar em tempo real token secreto, arquivo de token, endpoint e IDs protegidos; testar ou limpar credenciais |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | Ferramentas somente leitura | Inspecionar status de conexão, todas as listas e tarefas abertas com avisos por lista |
| `ticktick_completed` / `ticktick_search` | Ferramentas somente leitura | Consultar tarefas concluídas recentemente (padrão de 30 dias) e executar busca de texto completo |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | Ferramentas de escrita | Criar tarefas individuais ou em lote e marcar tarefas como concluídas |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | Ferramentas de escrita | Excluir tarefas, definir ou limpar datas de vencimento e atribuir o inteiro `sortOrder` |

## Configuração

As 6 chaves de configuração mais comuns estão listadas abaixo. Para todas as 16 chaves (incluindo 11 fixações de nomes de ferramentas MCP), consulte [docs/configuration.md](docs/configuration.md).

| Chave | Padrão | Descrição |
|---|---|---|
| `token` | `''` | Token Bearer secreto no cartão de configuração (maior prioridade, editável em tempo real) |
| `tokenFile` | `''` | Caminho para um arquivo de token de uma linha (vazio usa `$DSH_HOME/.ticktick-token`) |
| `mcpUrl` | `'https://mcp.dida365.com'` | URL do endpoint MCP oficial do TickTick |
| `toolCallTimeoutMs` | `30000` | Tempo limite por chamada `tools/call` em milissegundos (1000–300000) |
| `protectedTaskIds` | `[]` | IDs de tarefas rejeitados por todas as chamadas de escrita antes de atingir a rede |
| `tools.projects` | `''` | Fixação do nome bruto da ferramenta MCP para listas (deixe `tools.*` vazio para autodescoberta) |

## Limites de segurança, permissões e limitações conhecidas

- **Permissões declaradas**: `browser:local-storage`, `settings:read`, `settings:write`, `network:https://mcp.dida365.com`; `dsh.capabilities` declara `network:egress` e `tools:register`.
- **Higiene de credenciais**: Os tokens permanecem locais nas configurações do host ou no seu arquivo de token e são enviados apenas como cabeçalhos Bearer para `mcp.dida365.com`; o formulário marca `token` com `role('secret')` para mascaramento na leitura.
- **Escopo do endpoint**: Endpoints internacionais do TickTick MCP não foram testados; valide novamente `list_completed_tasks_by_date`, `search` e `batch_add_tasks` com tokens ativos usando `probes/probe-queries.mjs` antes de publicar.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Client `web` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensões e uso avançado

- **Proteger marcos críticos**: Adicione IDs de tarefas importantes a `protectedTaskIds` para que nem o modelo nem cliques acidentais na interface possam alterá-las ou excluí-las.
- **Cartão de configuração em Plugins**: Abra **Plugins → Dida → Configure** para testar a conectividade ou limpar credenciais salvas em um clique (capturado em `docs/assets/dsh-dida-config-real.png`).

## Perguntas frequentes

**P: Preciso reiniciar o DSH após rotacionar meu token de API do TickTick?**
Não. Os tokens são relidos em cada requisição e respostas HTTP 401 reiniciam automaticamente o cliente MCP.

**P: A desinstalação deixa dados locais de tarefas?**
Não. Todas as tarefas ficam na sua conta na nuvem do TickTick; clique em **Clear Credentials** no cartão Configure antes de remover o plugin para apagar o token salvo.

## Ecossistema e interoperabilidade

`dsh-dida` faz parte da família de plugins DSH da PerryLink e integra-se facilmente com plugins de memória, agendamento e fluxos de trabalho. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->

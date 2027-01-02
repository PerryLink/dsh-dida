# dsh-dida

> Gérez vos tâches TickTick directement depuis l'en-tête de session : filtrer, ajouter vite, terminer, replanifier, réordonner par glisser-déposer et déléguer à 11 outils d'agent.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-dida
```

> Plugin communautaire, non affilié à DeepSeek. Dépôt canonique : `PerryLink/dsh-dida`. L'ancien paquet `@perrylink/dsh-ticktick` est obsolète.

![Capture réelle de l'interface DSH Web : panneau de tâches TickTick de dsh-dida ouvert dans l'en-tête de session](docs/assets/dsh-dida-hero-real.png)

*Capture réelle DSH Web UI (2026-12-13, DSH `dsh-v0.3.0-rc.1`) : panneau de tâches TickTick ouvert dans l'en-tête de session.*

## Introduction

`dsh-dida` est un pont de tâches TickTick (Dida365) pour DeepSeek Harness. Il ajoute un panneau interactif dans l'en-tête de session Web, une carte de configuration modifiable à chaud sur la page Plugins, 11 outils d'agent `ticktick_*` et un `TicktickService` typé reposant sur le point de terminaison MCP officiel de TickTick (`mcp.dida365.com`). Toutes les lectures et écritures passent directement par votre compte cloud TickTick sans base locale.

## Démarrage rapide

1. Installez le plugin dans votre profil Web puis redémarrez `dsh web` :

```sh
dsh plugin --profile web add dsh-dida
```

2. Obtenez un jeton API `dp_` sur TickTick Web (Avatar → Paramètres → Compte et sécurité → Jeton API) et renseignez-le via l'une des trois sources suivantes (par ordre de priorité) :
   - Champ secret `token` dans **Plugins → TickTick → Configure** (effet immédiat)
   - Variable d'environnement `DIDA365_TOKEN`
   - Fichier de jeton (par défaut `$DSH_HOME/.ticktick-token`)
3. Cliquez sur le bouton `ticktick` dans l'en-tête de session ou appelez `ticktick_lists` dans le chat pour vérifier la connexion.

## Fonctionnalités clés

- **Panneau de tâches en en-tête de session** : filtrage par liste, bascule ouvertes/terminées, recherche plein texte, ajout rapide avec échéance, coche de complétion, suppression confirmée, pastilles d'échéance (en retard/aujourd'hui/demain), réordonnancement glisser-déposer et collage du jeton en une étape.
- **11 outils d'agent `ticktick_*`** : couvrent l'état, les listes, les tâches ouvertes/terminées, la création simple ou en lot, la complétion, la suppression, les dates d'échéance, le tri et la recherche (disponibles automatiquement en Code Mode).
- **Rechargement à chaud du jeton et protection des tâches** : relit le jeton Bearer à chaque requête et réinitialise le client sur HTTP 401 sans redémarrage ; `protectedTaskIds` bloque toute mutation avant l'envoi réseau.
- **Contournements serveur éprouvés** : contourne automatiquement les erreurs `update_task` de TickTick MCP sur les tâches de projet (déplacement vers Boîte de réception → mise à jour → retour) et remonte les avertissements par liste sans perte silencieuse.

## Fonctionnement

![Architecture dsh-dida : panneau d'en-tête, 11 outils et carte de configuration convergent vers TicktickService et un client MCP streamable-HTTP vers TickTick](docs/assets/dsh-dida-flow-v5-light.svg)

Le panneau navigateur (`ctx.remote.ticktick.*`), la carte de configuration (`ctx.configForms`) et les outils d'agent (`ctx.tools`) convergent tous vers un unique `TicktickService` relié à `mcp.dida365.com` via un client MCP streamable-HTTP minimal.

## Commandes, outils et interface

| Surface | Type | Rôle |
|---|---|---|
| Panneau `ticktick` | UI en-tête de session | Filtrer les listes, ajout rapide, compléter, supprimer, replanifier, glisser-déposer et statut |
| Carte Configure | Formulaire Plugins | Modifier à chaud le jeton secret, le fichier de jeton, le point de terminaison et les ID protégés ; tester ou effacer les identifiants |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | Outils lecture seule | Inspecter l'état de connexion, toutes les listes et les tâches ouvertes avec avertissements |
| `ticktick_completed` / `ticktick_search` | Outils lecture seule | Consulter les tâches terminées (30 jours par défaut) et lancer une recherche plein texte |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | Outils d'écriture | Créer une tâche ou un lot et marquer des tâches terminées |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | Outils d'écriture | Supprimer des tâches, définir/effacer l'échéance et attribuer `sortOrder` |

## Configuration

Les 6 clés les plus courantes figurent ci-dessous. Les 16 clés complètes sont documentées dans [docs/configuration.md](docs/configuration.md).

| Clé | Défaut | Description |
|---|---|---|
| `token` | `''` | Jeton Bearer secret de la carte de configuration (priorité maximale, effet immédiat) |
| `tokenFile` | `''` | Chemin d'un fichier contenant le jeton (vide = `$DSH_HOME/.ticktick-token`) |
| `mcpUrl` | `mcp.dida365.com` | Point de terminaison MCP officiel de TickTick (HTTPS par défaut) |
| `toolCallTimeoutMs` | `30000` | Délai maximal par appel `tools/call` en ms (1000–300000) |
| `protectedTaskIds` | `[]` | Identifiants de tâches protégées contre toute mutation avant l'envoi réseau |
| `tools.projects` | `''` | Épinglage du nom d'outil MCP brut pour les listes (vide = découverte auto) |

## Limites de sécurité, permissions et restrictions connues

- **Permissions déclarées** : `browser:local-storage`, `settings:read`, `settings:write`, accès réseau limité à `mcp.dida365.com` ; `dsh.capabilities` déclare `network:egress` et `tools:register`.
- **Hygiène des identifiants** : les jetons restent locaux et ne sont envoyés qu'en en-tête Bearer vers `mcp.dida365.com` ; le champ `token` porte `role('secret')` et est masqué par l'hôte.
- **Portée du point de terminaison** : l'endpoint MCP international TickTick n'est pas encore testé ; vérifiez `probes/probe-queries.mjs` avec un vrai jeton avant publication.

## Compatibilité

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Client `web` · Protocole `harness-profile` · Licence `Apache-2.0`

## Extensions et usage avancé

- **Protéger les jalons critiques** : ajoutez leurs ID dans `protectedTaskIds` pour empêcher toute modification ou suppression accidentelle par le modèle ou l'UI.
- **Carte de configuration Plugins** : ouvrez **Plugins → Dida → Configure** pour tester la connexion ou effacer les identifiants en un clic (`docs/assets/dsh-dida-config-real.png`).

## FAQ

**Q : Faut-il redémarrer DSH après rotation du jeton API TickTick ?**
Non. Le jeton est relu à chaque requête et une réponse HTTP 401 réinitialise automatiquement le client MCP.

**Q : La désinstallation laisse-t-elle des données de tâches en local ?**
Non. Toutes les tâches résident sur le cloud TickTick ; cliquez sur **Clear Credentials** dans la carte Configure avant de supprimer le plugin pour effacer le jeton enregistré.

## Écosystème et interopérabilité

`dsh-dida` fait partie de la famille de plugins PerryLink DSH et s'associe aux plugins de mémoire, calendrier et flux de travail. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).

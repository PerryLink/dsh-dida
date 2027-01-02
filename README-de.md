# dsh-dida

> TickTick-Aufgaben direkt im Session-Header verwalten – filtern, schnell anlegen, abhaken, umplanen, per Drag-and-Drop sortieren und an 11 Agent-Tools übergeben.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-dida
```

> Community-Plugin, nicht mit DeepSeek verbunden. Kanonisches Repository: `PerryLink/dsh-dida`. Das alte Paket `@perrylink/dsh-ticktick` ist veraltet.

![Echter DSH-Web-UI-Screenshot: dsh-dida TickTick-Aufgabenpanel im Session-Header geöffnet](docs/assets/dsh-dida-hero-real.png)

*Echte DSH-Web-UI-Aufnahme (2026-12-13, DSH `dsh-v0.3.0-rc.1`): TickTick-Aufgabenpanel im Session-Header.*

## Einführung

`dsh-dida` ist eine TickTick-(Dida365-)Aufgabenbrücke für DeepSeek Harness. Das Plugin integriert ein interaktives Aufgabenpanel in den Web-Session-Header, eine live editierbare Konfigurationskarte auf der Plugins-Seite sowie 11 `ticktick_*`-Agent-Tools und einen typisierten `TicktickService` über den offiziellen TickTick-MCP-Endpunkt (`mcp.dida365.com`). Alle Lese- und Schreibvorgänge laufen direkt gegen Ihr TickTick-Cloud-Konto ohne lokale Aufgabendatenbank.

## Schnellstart

1. Plugin im Web-Profil installieren und `dsh web` neu starten:

```sh
dsh plugin --profile web add dsh-dida
```

2. Einen `dp_`-API-Token in TickTick Web erstellen (Avatar → Einstellungen → Konto & Sicherheit → API-Token) und über eine der drei Quellen hinterlegen (höchste Priorität zuerst):
   - Secret-Feld `token` unter **Plugins → TickTick → Configure** (sofort wirksam)
   - Umgebungsvariable `DIDA365_TOKEN`
   - Token-Datei (Standard `$DSH_HOME/.ticktick-token`)
3. Im Session-Header auf `ticktick` klicken oder im Chat `ticktick_lists` aufrufen, um die Verbindung zu prüfen.

## Kernfunktionen

- **Session-Header-Aufgabenpanel**: Listenfilter, Offen/Erledigt-Umschalter, Volltextsuche, Schnellanlage mit Fälligkeit, Abhaken, bestätigtes Löschen, Fälligkeits-Badges (überfällig/heute/morgen), Drag-and-Drop-Sortierung und Ein-Schritt-Token-Eingabe im Panel.
- **11 `ticktick_*`-Agent-Tools**: Decken Status, Listen, offene/erledigte Aufgaben, Einzel- und Stapelanlage, Abschließen, Löschen, Fälligkeiten, Sortierung und Suche ab – automatisch im Code Mode verfügbar.
- **Hot-Token-Reload & Schutzliste**: Liest den Bearer-Token bei jeder Anfrage neu ein und setzt den Client bei HTTP 401 automatisch zurück; `protectedTaskIds` blockiert Schreibaufrufe bereits vor dem Netzwerkkontakt.
- **Robuste Upstream-Workarounds**: Umgeht automatisch TickTick-MCP-Fehler bei `update_task` für Projektaufgaben (Posteingang → Aktualisieren → Zurückverschieben) und reicht Listenwarnungen transparent durch.

## Funktionsweise

![dsh-dida Architektur: Session-Header-Panel, 11 Agent-Tools und Konfigurationskarte laufen über TicktickService und einen Streamable-HTTP-MCP-Client an TickTick](docs/assets/dsh-dida-flow-v5-light.svg)

Browser-Panel (`ctx.remote.ticktick.*`), Konfigurationskarte (`ctx.configForms`) und Agent-Tools (`ctx.tools`) delegieren gemeinsam an einen einzigen `TicktickService` mit integriertem Streamable-HTTP-MCP-Client zu `mcp.dida365.com`.

## Befehle, Tools & Oberfläche

| Oberfläche | Typ | Zweck |
|---|---|---|
| `ticktick`-Panel | Session-Header-UI | Listen filtern, schnell anlegen, abhaken, löschen, umplanen, sortieren und Status prüfen |
| Configure-Karte | Plugins-Formular | Secret-Token, Token-Datei, Endpunkt und geschützte IDs live bearbeiten; Verbindung testen oder Zugangsdaten löschen |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | Lese-Tools | Verbindungsstatus, alle Listen und offene Aufgaben inkl. Listenwarnungen abrufen |
| `ticktick_completed` / `ticktick_search` | Lese-Tools | Kürzlich erledigte Aufgaben (30 Tage) abfragen und Volltextsuche ausführen |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | Schreib-Tools | Einzelne oder mehrere Aufgaben anlegen und als erledigt markieren |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | Schreib-Tools | Aufgaben löschen, Fälligkeiten setzen/entfernen und `sortOrder` anpassen |

## Konfiguration

Unten stehen die 6 wichtigsten Schlüssel; alle 16 Schlüssel sind in [docs/configuration.md](docs/configuration.md) beschrieben.

| Schlüssel | Standard | Beschreibung |
|---|---|---|
| `token` | `''` | Secret-Bearer-Token der Konfigurationskarte (höchste Priorität, sofort wirksam) |
| `tokenFile` | `''` | Pfad zu einer einzeiligen Token-Datei (leer = `$DSH_HOME/.ticktick-token`) |
| `mcpUrl` | `mcp.dida365.com` | Offizieller TickTick-MCP-Endpunkt (Standard HTTPS) |
| `toolCallTimeoutMs` | `30000` | Timeout pro `tools/call` in Millisekunden (1000–300000) |
| `protectedTaskIds` | `[]` | Aufgaben-IDs, bei denen jede Mutation vor dem Netzwerkaufruf abgelehnt wird |
| `tools.projects` | `''` | Fester roher MCP-Toolname für Listen (leer = automatische Erkennung) |

## Sicherheitsgrenzen, Berechtigungen & Einschränkungen

- **Deklarierte Berechtigungen**: `browser:local-storage`, `settings:read`, `settings:write`, Netzwerkzugriff beschränkt auf `mcp.dida365.com`; `dsh.capabilities` umfasst `network:egress` und `tools:register`.
- **Zugangsdaten-Hygiene**: Tokens bleiben lokal gespeichert und werden ausschließlich als Bearer-Header an `mcp.dida365.com` gesendet; `token` nutzt `role('secret')` zur Host-Maskierung.
- **Endpunkt-Abdeckung**: Internationale TickTick-MCP-Endpunkte sind ungetestet; vor Releases empfiehlt sich `probes/probe-queries.mjs` mit Live-Token.

## Kompatibilität

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Client `web` · Protokoll `harness-profile` · Lizenz `Apache-2.0`

## Erweiterungen & Fortgeschrittene Nutzung

- **Kritische Meilensteine schützen**: Fügen Sie wichtige Aufgaben-IDs zu `protectedTaskIds` hinzu, damit weder Modell noch UI sie versehentlich ändern oder löschen können.
- **Plugins-Konfigurationskarte**: Unter **Plugins → Dida → Configure** lassen sich Verbindungstests und das Löschen gespeicherter Tokens mit einem Klick ausführen (`docs/assets/dsh-dida-config-real.png`).

## FAQ

**F: Muss DSH nach einer Rotation des TickTick-API-Tokens neu gestartet werden?**
Nein. Der Token wird bei jeder Anfrage neu eingelesen und ein HTTP 401 setzt den MCP-Client automatisch zurück.

**F: Bleiben nach der Deinstallation lokale Aufgabendaten zurück?**
Nein. Alle Aufgaben liegen in der TickTick-Cloud; klicken Sie vor dem Entfernen auf **Clear Credentials** in der Configure-Karte, um den gespeicherten Token zu löschen.

## Ökosystem & Interoperabilität

`dsh-dida` gehört zur PerryLink-DSH-Plugin-Familie und arbeitet nahtlos mit Gedächtnis-, Kalender- und Workflow-Plugins zusammen. Gesamtkatalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).

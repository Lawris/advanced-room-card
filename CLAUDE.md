# Home Assistant Configuration

This is a Home Assistant custom integration repository. Follow these best practices for every change.

## Core Principle

Use native Home Assistant constructs wherever possible. Templates bypass validation, fail silently at runtime, and make debugging opaque.

## Build & Reload

- After editing automations/scripts/scenes: use the HA config API to reload (no restart needed)
- After editing YAML-only integrations (template, mqtt platform, command_line, rest): check `.claude/references/yaml-only-integrations.md` for whether reload or restart is required
- Before any restart: confirm with the user first
- Always run `check_config` after YAML edits

## Decision Workflow (follow this sequence for every change)

### 0. Modifying existing config?
If renaming entities, replacing helpers, converting triggers, or restructuring automations: **read `.claude/references/safe-refactoring.md` first**. Complete its impact analysis workflow before touching anything.

### 1. Check for native condition/trigger
Before writing any template, check `.claude/references/automation-patterns.md` for native alternatives.

Common substitutions:
- `{{ states('x') | float > 25 }}` → `numeric_state` condition with `above: 25`
- `{{ is_state('x', 'on') and is_state('y', 'on') }}` → `condition: and` with state conditions
- `{{ now().hour >= 9 }}` → `condition: time` with `after: "09:00:00"`
- `wait_template: "{{ is_state(...) }}"` → `wait_for_trigger` with state trigger

### 2. Check for built-in helper
Before creating a template sensor, check `.claude/references/helper-selection.md`.

Common substitutions:
- Sum/average multiple sensors → `min_max` integration
- Binary any-on/all-on logic → `group` helper
- Rate of change → `derivative` integration
- Cross threshold detection → `threshold` integration
- Consumption tracking → `utility_meter` helper

If no built-in helper fits, use a **Template Helper** (UI or config flow API), not YAML `template:`.

### 3. Select correct automation mode
- Motion light with timeout → `restart`
- Sequential processing (door locks) → `queued`
- Independent per-entity actions → `parallel`
- One-shot notifications → `single`

See `.claude/references/automation-patterns.md#automation-modes`.

### 4. Use entity_id over device_id
`device_id` breaks when devices are re-added. Exception: Zigbee2MQTT autodiscovered device triggers.

### 5. For Zigbee buttons/remotes
- ZHA: Use `event` trigger with `device_ieee` (persistent)
- Z2M: Use `device` trigger (autodiscovered) or `mqtt` trigger

## Critical Anti-Patterns (never do these)

| Anti-pattern | Use instead |
|---|---|
| `condition: template` with `float > 25` | `condition: numeric_state` |
| `wait_template: "{{ is_state(...) }}"` | `wait_for_trigger` with state trigger |
| `device_id` in triggers | `entity_id` (or `device_ieee` for ZHA) |
| `mode: single` for motion lights | `mode: restart` |
| `enabled: false` as top-level key in automations.yaml | `automation.turn_off` or entity registry disable |
| Template sensor for sum/mean | `min_max` helper |
| Template binary sensor with threshold | `threshold` helper |
| `template:` sensor/binary sensor in YAML | Template Helper (UI or config flow API) |
| Editing `.storage/` files directly | Use the HA REST/WebSocket API |
| Generating YAML snippets for automations/scripts/scenes | Use the HA config API |
| Telling user to edit `configuration.yaml` for integrations | Direct to Settings > Devices & Services |
| Referring to HA "add-ons" | Use the term "Apps" (renamed in 2026.2) |
| `vacuum.send_command` with vendor room IDs | `vacuum.clean_area` with HA `area_id` |
| Using `color_temp` (mireds) in light calls | Use `color_temp_kelvin` (mireds removed in 2026.3) |
| Renaming entity IDs without impact analysis | Follow `.claude/references/safe-refactoring.md` |

## Reference Files

Read these when you need detailed information:

| File | When to read |
|------|-------------|
| `.claude/references/safe-refactoring.md` | Renaming entities, replacing helpers, restructuring automations |
| `.claude/references/automation-patterns.md` | Writing triggers, conditions, waits, choosing automation modes |
| `.claude/references/helper-selection.md` | Deciding between built-in helper vs template sensor |
| `.claude/references/template-guidelines.md` | Confirming templates ARE appropriate for a use case |
| `.claude/references/yaml-only-integrations.md` | Creating/editing YAML-only integrations (command_line, mqtt platform, rest) |
| `.claude/references/device-control.md` | Service calls, Zigbee buttons, target: structure |
| `.claude/references/dashboard-guide.md` | Designing/modifying Lovelace dashboards |
| `.claude/references/dashboard-cards.md` | Looking up card types or card-specific docs |
| `.claude/references/domain-docs.md` | Looking up integration/domain documentation |
| `.claude/references/examples.yaml` | Compound examples combining multiple best practices |

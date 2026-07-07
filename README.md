# Advanced Room Card

A custom Home Assistant Lovelace card that dynamically discovers your areas and displays a sorted room list with:

- **Lights** — badge showing how many lights are on per room
- **Motion / Presence** — green icon when motion is active, gray icon with time-since-last-motion when inactive
- **Temperature** — first valid temperature sensor reading per room

Rooms are **automatically filtered** to only show areas with at least one light or one motion/presence sensor, and **sorted by motion recency** (active motion first, then most recently cleared).

## Installation

### HACS (recommended)

1. Open HACS → Frontend → ⋮ → Custom repositories
2. Add this repository URL, category: **Dashboard**
3. Search for "Advanced Room Card" and install
4. Reload your browser

### Manual

1. Download `advanced-room-card.js` from the [latest release](../../releases/latest)
2. Copy it to `config/www/advanced-room-card.js`
3. Add the resource in Settings → Dashboards → ⋮ → Resources:
   - URL: `/local/advanced-room-card.js`
   - Type: JavaScript Module

## Usage

```yaml
type: custom:advanced-room-card
title: Rooms
```

### Options

| Name               | Type     | Default | Description                               |
| ------------------ | -------- | ------- | ----------------------------------------- |
| `title`            | string   | `Rooms` | Card title (leave empty to hide)          |
| `max_rooms`        | number   | –       | Limit the number of rooms shown           |
| `show_temperature` | boolean  | `true`  | Show temperature reading per room         |
| `show_motion`      | boolean  | `true`  | Show motion/presence badge per room       |
| `show_lights`      | boolean  | `true`  | Show light count badge per room           |
| `palette`          | string[] | –       | Custom color palette for room icons       |

### Custom palette example

```yaml
type: custom:advanced-room-card
title: My Rooms
palette:
  - "#ff6b6b"
  - "#4ecdc4"
  - "#45b7d1"
  - "#96ceb4"
```

## Development

```bash
npm install
npm run watch    # rebuilds on save
```

Point your HA instance at the dev build by adding a resource:
`http://<your-machine>:8080/dist/advanced-room-card.js` (or serve the dist folder however you like).

## License

[GNU General Public License v3.0 or later](LICENSE)

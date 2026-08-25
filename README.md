# Advanced Room Card

<img src="img/hero.webp" width="50%">

A custom Lovelace card that leverages [Home Assistant](https://www.home-assistant.io/)'s **Floors and Areas** feature to give you a **presence-aware, overview of your home**.

## Features

- **Two views in one card.** A compact **collapsed** view shows the top _N_ rooms by presence (floor-agnostic). Tap the toggle to **expand** into the full per-floor breakdown. The state can persist across reloads.
- **Dynamic presence sorting.** Currently-occupied rooms always come first on the compact view, then rooms are ordered by _most recent_ presence.
- **Live light tint.** Each room's background is tinted with the **average colour of the lights that are on**.
- **Floor headers with climate.** Each floor header shows the **median temperature and median humidity** of its rooms.
- **Presence badge.** A corner badge shows when a room is occupied, or a relative "last seen" time when it isn't.

- **Super fast and semi-automatic setup from the UI** using a full visual editor: enable floors discovered from HA, add rooms from areas, and pick presence / temperature / humidity sensors, with suggestions drawn from each area.
- **Automatic light detection.** Lights are pulled automatically from each room's HA **area**: add a bulb to the area later and it's included **with no config change**. You can exclude specific lights or add extra ones from outside the area.
- **Per-room actions.** Full Home Assistant `tap_action` / `hold_action` / `double_tap_action` support.
- **Extra sensors.** Show any additional readings (CO₂, motion count, power, …) as chips on the room card.

## Youtube video
I also made a video showcasing this card and how to install it on your Home Assistant instance:

[![Watch the Youtube video](img/yt_thumbnail.webp)](https://www.youtube.com/watch?v=msdjtYXhyrk)


## Images
### Compact view
<img src="img/compact.webp" width="50%">

### Expanded view
<img src="img/expanded.webp" width="50%">

### Configuration
<img src="img/config.webp" width="85%">

## Installation

### HACS (recommended)

1. Open HACS → **Custom repositories**.
2. Add this repository URL, category: **Dashboard**.
3. Install **Advanced Room Card**.
4. Fully reload your browser (empty-cache reload, HA caches card resources aggressively).

### Manual

1. Download `advanced-room-card.js` from the [latest release](../../releases/latest).
2. Copy it to `config/www/advanced-room-card.js`.
3. Add the resource in **Settings → Dashboards → ⋮ → Resources**:
   - URL: `/local/advanced-room-card.js`
   - Type: **JavaScript Module**

## Getting started

**⚠️ For the card to work best, make sure you have properly set up all the floors and areas, and have assigned each device to an area.**

Add the card to a dashboard, look for _Advanced Room Card_ and open its visual editor:

1. Under **Floors**, add a floor. The editor lists the floors it discovered from your Home Assistant setup — pick the ones you want. (An **Unassigned areas** bucket is offered for rooms whose areas have no floor.)
2. Inside a floor, add rooms from that floor's areas. Adding a room from an area **auto-fills** its name, icon, and the first matching presence / temperature / humidity sensors it finds.
3. Fine-tune each room: sensors, lights, extra sensors, and tap actions.

That's it! The card sorts and tints itself from there.

## How sorting works

Automatic sorting only works on the compact view to show you, in a dynamic fashion, the latest occupied rooms.
On the expanded view, the position of the floors and areas will stay as indicated in the initial configuration. You can modify the order of rooms and areas in the config UI.


## Material used and how to get the best out of this card

In order to detect presence accurately, you need to have the proper sensors and tools depending on your house layout and configuration.

A general rule of thumb is to place _presence_ sensors in rooms where people tend to stay still, such as living room, bathroom, bedroom etc. Whereas rooms dedicated for passage should get _motion_ sensors. The reason is that presence sensors are great for picking up presence even if you stay still, whereas motion sensor will stop reporting occupancy when you don't move.

The catch is that motion sensors are usually cheaper and easier to place around because they often work on batteries, whereas _most_ presence sensors need to be wired to electricity to work.
On big rooms, or open spaces, my advice is that you should pick a presence sensor that is capable of separating your monitored zone is various sub-zones. For example, a wide living room with a kitchen could be divided into 2 or more spaces, which will tremendously help with automations.

Here are some devices I can **confidently** recommend:
- [Sonoff SenseGuard Motion](https://sonoff.tech/products/sonoff-senseguard-motion-gen2-zigbee-motion-sensor-snzb-03pr2?ref=45&utm_source=affiliate) - Very affordable and efficient battery-powered motion sensor (ZigBee). I use it for the stairs and corridors
- [Sonoff SenseGuard Presence](https://sonoff.tech/products/sonoff-senseguard-presence-core-24ghz-zigbee-human-presence-sensor-snzb-06p24?ref=45&utm_source=affiliate) - Affordable presence sensor (no zone management) with custom detection range (ZigBee). Using it for my bedroom where it's pointed towards the corridor, I set the detection range on the medium setting to avoid false positives.
- [Aqara FP300](https://geni.us/plassonade_fp300) - Excellent battery-powered presence sensor (no zone management) (ZigBee or Thread). Currently using it in my small living room.
- [Aqara FP2](https://geni.us/plassonade_aqarafp2) - Great presence sensor with zone management, up to 40sqm (Wifi). I use it for the biggest rooms.
- [Shelly Presence Gen4](https://geni.us/presence_shelly_gen4) - Powerful presence sensor with zone management for advanced use, ultra customizable for specific situations (ZigBee or Matter over Wifi)


## Configuration

### Card options

| Name                | Type            | Default | Description                                              |
| ------------------- | --------------- | ------- | -------------------------------------------------------- |
| `type`              | string          | —       | `custom:advanced-room-card` (required)                   |
| `title`             | string          | —       | Card title. Leave empty to hide it.                      |
| `max_rooms`         | number          | `5`     | Number of rooms shown in the **collapsed** view.         |
| `remember_expanded` | boolean         | `true`  | Persist the expand/collapse state across page reloads.   |
| `floors`            | list of floors  | `[]`    | The floors to display. See below.                        |

### Floor options

| Name       | Type          | Default        | Description                                                                 |
| ---------- | ------------- | -------------- | -------------------------------------------------------------------------- |
| `floor_id` | string        | **required**   | The HA floor ID. Use `__unassigned` for rooms whose areas have no floor.    |
| `name`     | string        | HA floor name  | Override the floor name.                                                    |
| `icon`     | string        | HA floor icon  | Override the floor icon.                                                    |
| `rooms`    | list of rooms | `[]`           | The rooms on this floor. See below.                                        |

### Room options

| Name                 | Type           | Default          | Description                                                                              |
| -------------------- | -------------- | ---------------- | ---------------------------------------------------------------------------------------- |
| `id`                 | string         | **required**     | Stable unique ID (generated by the editor).                                              |
| `name`               | string         | **required**     | Room name shown on the card.                                                             |
| `icon`               | string         | area icon        | MDI icon for the room.                                                                    |
| `area_id`            | string         | —                | HA area. Drives automatic light detection and sensor suggestions.                        |
| `presence_entity`    | string         | —                | Presence/motion entity. On states: `on`, `home`, `detected`.                             |
| `temperature_entity` | string         | —                | Temperature sensor.                                                                      |
| `humidity_entity`    | string         | —                | Humidity sensor.                                                                         |
| `light_entities`     | string[]       | auto from area   | **Overrides** auto-detection — tint uses exactly these lights.                           |
| `additional_lights`  | string[]       | —                | Extra lights to include on top of the area's auto-detected set.                          |
| `excluded_lights`    | string[]       | —                | Lights from the auto-detected set to exclude.                                            |
| `power_switches`     | list           | —                | Wall switches cutting power to the room's lights. Each: `entity`, optional `lights`.     |
| `extra_sensors`      | list           | —                | Extra readings shown as chips. Each: `entity`, optional `icon`, optional `name`.         |
| `tap_action`         | action         | —                | Standard HA action config.                                                               |
| `hold_action`        | action         | —                | Standard HA action config.                                                               |
| `double_tap_action`  | action         | —                | Standard HA action config.                                                               |

> **Lights:** by default the card uses every `light.*` entity in the room's `area_id` (including lights whose area is inherited from their device). Add a light to the area in HA and it's picked up automatically. Use `excluded_lights` / `additional_lights` to adjust, or `light_entities` to take full manual control.

> **Wall switches:** a light cut off at the wall stops reporting and keeps its last known state, so the card would otherwise still paint the room as lit. List the switch under `power_switches` and any light behind it counts as off while that switch is `off`. Omit `lights` and the switch gates every light in the room; set it to gate only part of them:
>
> ```yaml
> power_switches:
>   - entity: switch.kitchen_wall          # cuts every light in the room
>   - entity: switch.kitchen_counter_wall  # cuts only these
>     lights:
>       - light.kitchen_counter
> ```
>
> Only an explicit `off` counts as a cut — an `unavailable` or `unknown` switch says nothing about the lights behind it, so they are left alone.

### Actions

`tap_action`, `hold_action`, and `double_tap_action` accept the standard Home Assistant action config, supporting: `more-info`, `toggle`, `navigate`, `url`, `call-service` / `perform-action`, and `none`. When an action omits its `entity`, the room's `presence_entity` is used as the fallback target.

## Example configuration

```yaml
type: custom:advanced-room-card
title: Home
max_rooms: 5
remember_expanded: true
floors:
  - floor_id: ground_floor
    rooms:
      - id: room_living
        name: Living Room
        icon: mdi:sofa
        area_id: living_room
        presence_entity: binary_sensor.living_room_presence
        temperature_entity: sensor.living_room_temperature
        humidity_entity: sensor.living_room_humidity
        excluded_lights:
          - light.living_room_tv_backlight
        power_switches:
          - entity: switch.living_room_wall
        extra_sensors:
          - entity: sensor.living_room_co2
            icon: mdi:molecule-co2
        tap_action:
          action: more-info
          entity: light.living_room
      - id: room_kitchen
        name: Kitchen
        icon: mdi:fridge
        area_id: kitchen
        presence_entity: binary_sensor.kitchen_motion
  - floor_id: first_floor
    rooms:
      - id: room_bedroom
        name: Bedroom
        area_id: bedroom
        presence_entity: binary_sensor.bedroom_presence
        temperature_entity: sensor.bedroom_temperature
```

## Roadmap

- Add sorting flexibility for both the compact and expanded view.
- Add other ways of sorting.
- Add activity recognition to show the inferred activity on each room.
- Add custom label design (CO2, PPM...)
- Add heating/cooling data per room/floor



## Development

```bash
npm install
npm run build      # one-off production build → dist/advanced-room-card.js
npm run watch      # production build, rebuild on save
npm run build:dev  # one-off dev build → dist/advanced-room-card-dev.js
npm run dev        # dev build, watch + serve over HTTP for a live HA resource
```

The source is TypeScript + [Lit](https://lit.dev/); the build (Rollup) outputs a single ES module. To test against a live HA instance, add a Lovelace resource (**Settings → Dashboards → ⋮ → Resources**, type **JavaScript Module**) pointing at your dev server, e.g. `http://<your-machine>:5001/advanced-room-card-dev.js`.

### Running the dev build alongside the released card

The released and locally-developed builds register the same custom element and card `type`, so loading both as-is would collide. The **dev variant** avoids this: `npm run build:dev` (and `npm run dev`) suffix every registration name with `-dev`, producing a fully independent card.

| | Released (HACS) | Dev build |
| --- | --- | --- |
| Output file | `dist/advanced-room-card.js` | `dist/advanced-room-card-dev.js` |
| Card `type:` | `custom:advanced-room-card` | `custom:advanced-room-card-dev` |
| Picker name | Advanced Room Card | Advanced Room Card (Dev) |

Because the element name, card type, and expand/collapse `localStorage` key all differ, both can be added to the **same dashboard** at once with no conflicts — handy for comparing a change against the released version.

To use it:

1. Run `npm run dev` (watch-builds `advanced-room-card-dev.js` and serves it on port 5001 with CORS).
2. Add a resource pointing at `http://<your-machine>:5001/advanced-room-card-dev.js` (JavaScript Module).
3. Add a card with `type: custom:advanced-room-card-dev` (shown as **Advanced Room Card (Dev)** in the picker).

The dev artifact is git-ignored and never distributed.

> **Cache:** HA caches card resources aggressively. After a rebuild, bump a query string on the resource URL (`…-dev.js?v=2`) or do an empty-cache reload to pick up changes.

## License

[GNU General Public License v3.0 or later](LICENSE)

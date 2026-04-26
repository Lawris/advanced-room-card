import { LitElement, html, css, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "./editor.js";
import type {
  HomeAssistant,
  AdvancedRoomCardConfig,
  RoomData,
  HassEntityRegistryEntry,
} from "./types.js";

const DEFAULT_PALETTE = [
  "var(--label-badge-blue)",
  "#c05bf3",
  "var(--label-badge-green)",
  "var(--label-badge-red)",
  "#ffa00a",
  "#00ACC1",
  "#ff375e",
  "#755be6",
  "#64d3ff",
  "#ffd609",
  "#26A69A",
  "#8D6E63",
];

const MOTION_CLASSES = new Set(["motion", "occupancy", "presence"]);

/* ── Helpers ── */

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

/* ── Card registration ── */

(window as any).customCards = (window as any).customCards || [];
(window as any).customCards.push({
  type: "advanced-room-card",
  name: "Advanced Room Card",
  description:
    "Dynamic room list showing lights, motion/presence, and temperature per area",
});

/* ══════════════════════════════════════════════════════════
   Main card
   ══════════════════════════════════════════════════════════ */

@customElement("advanced-room-card")
export class RoomOverviewCard extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private _config!: AdvancedRoomCardConfig;

  /* ── Config ── */

  public setConfig(config: AdvancedRoomCardConfig): void {
    if (!config) throw new Error("Invalid configuration");
    this._config = {
      title: "Rooms",
      show_temperature: true,
      show_motion: true,
      show_lights: true,
      ...config,
    };
  }

  public getCardSize(): number {
    return 4;
  }

  public static getConfigElement(): HTMLElement {
    return document.createElement("advanced-room-card-editor");
  }

  public static getStubConfig(): AdvancedRoomCardConfig {
    return { type: "custom:advanced-room-card", title: "Rooms" };
  }

  /* ── Data collection ── */

  private _getRoomData(): RoomData[] {
    const hass = this.hass;
    if (!hass) return [];

    const palette = this._config.palette || DEFAULT_PALETTE;
    const areas = Object.values(hass.areas || {}).sort((a, b) =>
      a.name.localeCompare(b.name),
    );

    const rooms: RoomData[] = [];
    let idx = 0;

    for (const area of areas) {
      const aid = area.area_id;

      /* collect entities for this area */
      const ents: string[] = [];
      for (const [eid, reg] of Object.entries(
        hass.entities || {},
      ) as [string, HassEntityRegistryEntry][]) {
        if (reg.area_id === aid) {
          ents.push(eid);
          continue;
        }
        if (reg.device_id) {
          const dev = (hass.devices || {})[reg.device_id];
          if (dev && dev.area_id === aid) ents.push(eid);
        }
      }

      /* filter: must have at least one light or motion sensor */
      const hasLight = ents.some((e) => e.startsWith("light."));
      const hasMotion = ents.some((e) => {
        if (!e.startsWith("binary_sensor.")) return false;
        const dc = hass.states[e]?.attributes?.device_class;
        return MOTION_CLASSES.has(dc);
      });
      if (!hasLight && !hasMotion) continue;

      /* count lights on */
      let lightsOn = 0;
      for (const e of ents) {
        if (e.startsWith("light.") && hass.states[e]?.state === "on")
          lightsOn++;
      }

      /* motion state */
      let motionDetected = false;
      let lastMotionTime: Date | null = null;

      for (const e of ents) {
        if (!e.startsWith("binary_sensor.")) continue;
        const s = hass.states[e];
        const dc = s?.attributes?.device_class;
        if (!dc || !MOTION_CLASSES.has(dc)) continue;

        if (s.state === "on") {
          motionDetected = true;
          break;
        }
        const changed = new Date(s.last_changed);
        if (!lastMotionTime || changed > lastMotionTime) {
          lastMotionTime = changed;
        }
      }

      /* temperature */
      let temp: string | null = null;
      if (this._config.show_temperature) {
        for (const e of ents) {
          const s = hass.states[e];
          if (
            e.startsWith("sensor.") &&
            s?.attributes?.device_class === "temperature" &&
            s.state !== "unavailable" &&
            s.state !== "unknown"
          ) {
            const v = parseFloat(s.state);
            if (!isNaN(v)) {
              temp = v.toFixed(1);
              break;
            }
          }
        }
      }

      rooms.push({
        area,
        lightsOn,
        motionDetected,
        lastMotionTime,
        temp,
        color: palette[idx % palette.length],
        icon: area.icon || "mdi:home",
        hasMotionSensor: hasMotion,
      });
      idx++;
    }

    /* sort: active motion first, then by most recent motion */
    rooms.sort((a, b) => {
      if (a.motionDetected !== b.motionDetected)
        return a.motionDetected ? -1 : 1;
      const tA = a.lastMotionTime ? a.lastMotionTime.getTime() : 0;
      const tB = b.lastMotionTime ? b.lastMotionTime.getTime() : 0;
      return tB - tA;
    });

    const max = this._config.max_rooms;
    return max ? rooms.slice(0, max) : rooms;
  }

  /* ── Render ── */

  protected render(): TemplateResult {
    if (!this.hass || !this._config) return html``;

    const rooms = this._getRoomData();

    return html`
      <ha-card>
        ${this._config.title
          ? html`<div class="card-title">${this._config.title}</div>`
          : nothing}
        <div class="rooms">
          ${rooms.map((room) => this._renderRoom(room))}
        </div>
      </ha-card>
    `;
  }

  private _renderRoom(room: RoomData): TemplateResult {
    return html`
      <div class="room-row">
        <div class="room-icon" style="background: ${room.color}">
          <ha-icon .icon=${room.icon}></ha-icon>
        </div>
        <span class="room-name">${room.area.name}</span>
        <div class="spacer"></div>
        ${this._config.show_motion ? this._renderMotion(room) : nothing}
        ${this._config.show_lights ? this._renderLights(room) : nothing}
        ${this._config.show_temperature ? this._renderTemp(room) : nothing}
      </div>
    `;
  }

  private _renderMotion(room: RoomData): TemplateResult | typeof nothing {
    if (!room.hasMotionSensor) return nothing;

    if (room.motionDetected) {
      return html`
        <ha-icon class="motion-active" icon="mdi:motion-sensor"></ha-icon>
      `;
    }
    if (room.lastMotionTime) {
      return html`
        <span class="motion-inactive">
          <ha-icon icon="mdi:motion-sensor"></ha-icon>
          ${timeAgo(room.lastMotionTime)}
        </span>
      `;
    }
    return nothing;
  }

  private _renderLights(room: RoomData): TemplateResult {
    if (room.lightsOn > 0) {
      return html`
        <span class="light-badge on">
          <ha-icon icon="mdi:lightbulb"></ha-icon>
          ${room.lightsOn}
        </span>
      `;
    }
    return html`
      <ha-icon class="light-off" icon="mdi:lightbulb-outline"></ha-icon>
    `;
  }

  private _renderTemp(room: RoomData): TemplateResult | typeof nothing {
    if (room.temp === null) return nothing;
    return html`<span class="temp">${room.temp}°</span>`;
  }

  /* ── Styles ── */

  static styles = css`
    ha-card {
      padding: 16px;
      background: transparent;
      border: none;
      box-shadow: none;
    }
    .card-title {
      font-size: 18px;
      font-weight: 600;
      padding: 8px 8px 12px 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .rooms {
      overflow-y: auto;
      max-height: 400px;
    }
    .room-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 5px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .room-icon {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .room-icon ha-icon {
      --mdc-icon-size: 18px;
      color: #fff;
    }
    .room-name {
      font-weight: 500;
      font-size: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .spacer {
      flex: 1;
    }

    /* ── Motion badge ── */
    .motion-active {
      --mdc-icon-size: 18px;
      color: #4caf50;
      flex-shrink: 0;
    }
    .motion-inactive {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
      color: rgba(255, 255, 255, 0.3);
      font-size: 12px;
    }
    .motion-inactive ha-icon {
      --mdc-icon-size: 16px;
      color: rgba(255, 255, 255, 0.2);
    }

    /* ── Light badge ── */
    .light-badge {
      border-radius: 20px;
      padding: 2px 9px;
      font-size: 12px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      flex-shrink: 0;
    }
    .light-badge.on {
      background: #fb8c00;
      color: #fff;
    }
    .light-badge ha-icon {
      --mdc-icon-size: 14px;
      color: #fff;
    }
    .light-off {
      --mdc-icon-size: 16px;
      color: rgba(255, 255, 255, 0.2);
      flex-shrink: 0;
    }

    /* ── Temperature ── */
    .temp {
      font-size: 14px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.6);
      min-width: 38px;
      text-align: right;
      flex-shrink: 0;
    }
  `;
}

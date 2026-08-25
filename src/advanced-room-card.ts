import {
  LitElement,
  html,
  css,
  nothing,
  type TemplateResult,
  type CSSResultGroup,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "./editor.js";
import { CARD_TAG, EDITOR_TAG, CARD_TYPE, CARD_NAME } from "./constants.js";
import type {
  HomeAssistant,
  HassEntity,
  AdvancedRoomCardConfig,
  FloorConfig,
  RoomConfig,
  ActionConfig,
} from "./types.js";

/* ══════════════════════════════════════════════════════════
   Helpers
   ══════════════════════════════════════════════════════════ */

const PRESENCE_ON = new Set(["on", "home", "detected"]);

function isPresent(s: HassEntity | undefined): boolean {
  return !!s && PRESENCE_ON.has(s.state);
}

/**
 * True when a wall switch is cutting power. Only an explicit `off` counts —
 * an `unavailable`/`unknown` switch says nothing about the lights behind it.
 */
function isPowerCut(s: HassEntity | undefined): boolean {
  return !!s && s.state === "off";
}

function lastChanged(s: HassEntity | undefined): number {
  if (!s) return 0;
  const t = new Date(s.last_changed).getTime();
  return Number.isFinite(t) ? t : 0;
}

function median(values: number[]): number | null {
  const xs = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (!xs.length) return null;
  const mid = Math.floor(xs.length / 2);
  return xs.length % 2 ? xs[mid] : (xs[mid - 1] + xs[mid]) / 2;
}

function formatLastSeen(ts: number, lang?: string): string {
  if (!ts) return "—";
  const now = new Date();
  const then = new Date(ts);
  const diffMs = now.getTime() - then.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return "just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;

  // Same calendar day?
  const sameDay =
    now.getFullYear() === then.getFullYear() &&
    now.getMonth() === then.getMonth() &&
    now.getDate() === then.getDate();
  if (sameDay) return `${Math.floor(diffSec / 3600)}h ago`;

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    yesterday.getFullYear() === then.getFullYear() &&
    yesterday.getMonth() === then.getMonth() &&
    yesterday.getDate() === then.getDate();
  if (isYesterday) return "Yesterday";

  const dayDiff = Math.floor(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
      new Date(then.getFullYear(), then.getMonth(), then.getDate()).getTime()) /
      86400000,
  );
  if (dayDiff < 7) {
    return then.toLocaleDateString(lang, { weekday: "long" });
  }
  return then.toLocaleDateString(lang, { month: "short", day: "numeric" });
}

/* ── Color helpers ── */

function clamp(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

// Approximate kelvin → RGB (Tanner Helland).
function kelvinToRgb(kelvin: number): [number, number, number] {
  const t = kelvin / 100;
  let r: number, g: number, b: number;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  }
  if (t >= 66) b = 255;
  else if (t <= 19) b = 0;
  else b = 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  return [clamp(r), clamp(g), clamp(b)];
}

function lightToRgb(s: HassEntity): [number, number, number] | null {
  const a = s.attributes || {};
  if (Array.isArray(a.rgb_color) && a.rgb_color.length >= 3) {
    return [clamp(a.rgb_color[0]), clamp(a.rgb_color[1]), clamp(a.rgb_color[2])];
  }
  if (typeof a.color_temp_kelvin === "number") {
    return kelvinToRgb(a.color_temp_kelvin);
  }
  if (typeof a.color_temp === "number" && a.color_temp > 0) {
    // mireds → kelvin (legacy)
    return kelvinToRgb(1_000_000 / a.color_temp);
  }
  // On but unknown color — use a warm default.
  return [255, 180, 100];
}

function averageRgb(
  colors: Array<[number, number, number]>,
): [number, number, number] | null {
  if (!colors.length) return null;
  let r = 0,
    g = 0,
    b = 0;
  for (const c of colors) {
    r += c[0];
    g += c[1];
    b += c[2];
  }
  return [
    Math.round(r / colors.length),
    Math.round(g / colors.length),
    Math.round(b / colors.length),
  ];
}

/* ── Action handling ── */

function fireEvent(node: HTMLElement, type: string, detail?: any): void {
  node.dispatchEvent(
    new CustomEvent(type, { detail, bubbles: true, composed: true }),
  );
}

function handleAction(
  node: HTMLElement,
  hass: HomeAssistant,
  config: ActionConfig | undefined,
  fallbackEntity?: string,
): void {
  if (!config || config.action === "none") return;

  const confirm = config.confirmation;
  if (confirm) {
    const text =
      typeof confirm === "object" && confirm.text
        ? confirm.text
        : "Are you sure?";
    if (!window.confirm(text)) return;
  }

  switch (config.action) {
    case "more-info": {
      const entity = config.entity || fallbackEntity;
      if (entity) fireEvent(node, "hass-more-info", { entityId: entity });
      break;
    }
    case "toggle": {
      const entity = config.entity || fallbackEntity;
      if (!entity) return;
      const domain = entity.split(".")[0];
      const service =
        domain === "lock"
          ? hass.states[entity]?.state === "locked"
            ? "unlock"
            : "lock"
          : domain === "cover"
            ? hass.states[entity]?.state === "open"
              ? "close_cover"
              : "open_cover"
            : "toggle";
      const svcDomain =
        domain === "group" ? "homeassistant" : domain;
      hass.callService(svcDomain, service, undefined, { entity_id: entity });
      break;
    }
    case "navigate": {
      if (!config.navigation_path) return;
      history.pushState(null, "", config.navigation_path);
      fireEvent(window as unknown as HTMLElement, "location-changed", {
        replace: false,
      });
      break;
    }
    case "url": {
      if (config.url_path) window.open(config.url_path);
      break;
    }
    case "call-service":
    case "perform-action": {
      const svc = config.perform_action || config.service;
      if (!svc) return;
      const [domain, service] = svc.split(".");
      const data = { ...(config.service_data || config.data || {}) };
      hass.callService(domain, service, data, config.target);
      break;
    }
  }
}

/* ══════════════════════════════════════════════════════════
   Internal derived data
   ══════════════════════════════════════════════════════════ */

export interface DerivedRoom {
  config: RoomConfig;
  occupied: boolean;
  lastPresence: number;
  temp: number | null;
  humidity: number | null;
  tint: [number, number, number] | null;
}

export interface DerivedFloor {
  config: FloorConfig;
  rooms: DerivedRoom[];
  medianTemp: number | null;
  medianHumidity: number | null;
  anyOccupied: boolean;
  lastPresence: number;
}

/* ══════════════════════════════════════════════════════════
   Card registration
   ══════════════════════════════════════════════════════════ */

(window as any).customCards = (window as any).customCards || [];
(window as any).customCards.push({
  type: CARD_TAG,
  name: CARD_NAME,
  description:
    "Collapsable room list sorted by presence, with per-floor breakdown on expand.",
});

/* Expand icons */
const mdiUnfoldMore =
  "M12,18.17L8.83,15L7.42,16.41L12,21L16.59,16.41L15.17,15M12,5.83L15.17,9L16.58,7.59L12,3L7.41,7.59L8.83,9L12,5.83Z";
const mdiUnfoldLess =
  "M16.59,5.41L15.17,4L12,7.17L8.83,4L7.41,5.41L12,10M7.41,18.59L8.83,20L12,16.83L15.17,20L16.58,18.59L12,14L7.41,18.59Z";

/* ══════════════════════════════════════════════════════════
   Main card
   ══════════════════════════════════════════════════════════ */

@customElement(CARD_TAG)
export class AdvancedRoomCard extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() protected _config!: AdvancedRoomCardConfig;
  @state() protected _tick = 0;
  @state() protected _expanded = false;
  private _timer?: number;

  public setConfig(config: AdvancedRoomCardConfig): void {
    if (!config) throw new Error("Invalid configuration");
    this._config = { ...config, floors: config.floors || [] };
    if (
      (config.remember_expanded ?? true) &&
      typeof localStorage !== "undefined"
    ) {
      try {
        const v = localStorage.getItem(this._storageKey());
        this._expanded = v === "1";
      } catch {
        /* ignore */
      }
    }
  }

  public getCardSize(): number {
    if (this._expanded) {
      const floors = this._config?.floors?.length || 1;
      const rooms =
        this._config?.floors?.reduce(
          (n, f) => n + (f.rooms?.length || 0),
          0,
        ) || 0;
      return Math.max(2, floors + Math.ceil(rooms / 2));
    }
    const max = this._config?.max_rooms ?? 5;
    return Math.max(1, Math.ceil(max / 2));
  }

  /**
   * Sections-view grid sizing. `rows: "auto"` lets the height adapt to the
   * collapsed/expanded content while keeping the column span (width) fixed, so
   * toggling never changes the card's width. User-set `grid_options` still
   * override these defaults, and apply equally in both states.
   */
  public getGridOptions(): Record<string, unknown> {
    return {
      columns: 12,
      rows: "auto",
      min_columns: 6,
    };
  }

  public static getConfigElement(): HTMLElement {
    return document.createElement(EDITOR_TAG);
  }

  public static getStubConfig(): AdvancedRoomCardConfig {
    return {
      type: CARD_TYPE,
      title: "Home",
      floors: [],
      max_rooms: 5,
    };
  }

  private _storageKey(): string {
    const key = this._config?.title || "default";
    return `${CARD_TAG}:expanded:${key}`;
  }

  private _toggleExpanded(): void {
    this._expanded = !this._expanded;
    if (
      (this._config.remember_expanded ?? true) &&
      typeof localStorage !== "undefined"
    ) {
      try {
        localStorage.setItem(this._storageKey(), this._expanded ? "1" : "0");
      } catch {
        /* ignore */
      }
    }
  }

  /** Flattens all rooms across floors, sorted globally by presence. */
  private _topRooms(): DerivedRoom[] {
    // Inner sorting is skipped; the flat list is re-sorted by presence below.
    const floors = this._deriveAll(false);
    const flat: DerivedRoom[] = floors.flatMap((f) => f.rooms);
    flat.sort((a, b) => {
      if (a.occupied !== b.occupied) return a.occupied ? -1 : 1;
      return b.lastPresence - a.lastPresence;
    });
    const max = this._config.max_rooms ?? 5;
    return flat.slice(0, max);
  }

  connectedCallback(): void {
    super.connectedCallback();
    // Re-render every minute so "last seen" strings stay fresh.
    this._timer = window.setInterval(() => {
      this._tick++;
    }, 60_000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._timer) window.clearInterval(this._timer);
  }

  /* ── Data derivation ── */

  /** Auto-derived light entities for a room's area (entity or device area). */
  private _areaLights(areaId: string | undefined): string[] {
    if (!areaId) return [];
    const hass = this.hass;
    const out: string[] = [];
    for (const [eid, reg] of Object.entries(hass.entities || {})) {
      if (!eid.startsWith("light.")) continue;
      if (reg.disabled_by || reg.hidden_by) continue;
      if (reg.area_id === areaId) {
        out.push(eid);
        continue;
      }
      // Entities without an explicit area inherit from their device.
      if (!reg.area_id && reg.device_id) {
        const dev = hass.devices?.[reg.device_id];
        if (dev?.area_id === areaId) out.push(eid);
      }
    }
    return out;
  }

  /** Effective light set for a room (explicit override OR area + extras − excludes). */
  private _effectiveLights(room: RoomConfig): string[] {
    if (room.light_entities?.length) return room.light_entities;
    const base = this._areaLights(room.area_id);
    const excluded = new Set(room.excluded_lights || []);
    const set = new Set(base.filter((e) => !excluded.has(e)));
    for (const e of room.additional_lights || []) set.add(e);
    return [...set];
  }

  /**
   * Lights left unpowered by an `off` wall switch. Their reported state is
   * stale, so they must not contribute to the tint.
   */
  private _unpoweredLights(room: RoomConfig, lights: string[]): Set<string> {
    const out = new Set<string>();
    for (const sw of room.power_switches || []) {
      if (!sw.entity || !isPowerCut(this.hass.states[sw.entity])) continue;
      for (const lid of sw.lights ?? lights) out.add(lid);
    }
    return out;
  }

  protected _deriveRoom(room: RoomConfig): DerivedRoom {
    const hass = this.hass;
    const presenceState = room.presence_entity
      ? hass.states[room.presence_entity]
      : undefined;
    const occupied = isPresent(presenceState);
    const lastPresence = lastChanged(presenceState);

    const tempState = room.temperature_entity
      ? hass.states[room.temperature_entity]
      : undefined;
    const tempVal = tempState ? parseFloat(tempState.state) : NaN;
    const temp = Number.isFinite(tempVal) ? tempVal : null;

    const humState = room.humidity_entity
      ? hass.states[room.humidity_entity]
      : undefined;
    const humVal = humState ? parseFloat(humState.state) : NaN;
    const humidity = Number.isFinite(humVal) ? humVal : null;

    // Light tint: avg RGB of on-lights from the effective light set, skipping
    // any whose wall switch is off.
    const effective = this._effectiveLights(room);
    const unpowered = this._unpoweredLights(room, effective);
    const colors: Array<[number, number, number]> = [];
    for (const lid of effective) {
      if (unpowered.has(lid)) continue;
      const ls = hass.states[lid];
      if (!ls || ls.state !== "on") continue;
      const rgb = lightToRgb(ls);
      if (rgb) colors.push(rgb);
    }
    const tint = averageRgb(colors);

    return { config: room, occupied, lastPresence, temp, humidity, tint };
  }

  protected _deriveFloor(
    floor: FloorConfig,
    sortRooms = true,
  ): DerivedFloor {
    const rooms = (floor.rooms || []).map((r) => this._deriveRoom(r));

    // Presence sort (occupied first, then most recent) — only when requested.
    // The expanded view keeps rooms in the configured order.
    if (sortRooms) {
      rooms.sort((a, b) => {
        if (a.occupied !== b.occupied) return a.occupied ? -1 : 1;
        return b.lastPresence - a.lastPresence;
      });
    }

    const medianTemp = median(
      rooms.map((r) => r.temp).filter((v): v is number => v !== null),
    );
    const medianHumidity = median(
      rooms.map((r) => r.humidity).filter((v): v is number => v !== null),
    );
    const anyOccupied = rooms.some((r) => r.occupied);
    const lastPresence = rooms.reduce(
      (max, r) => (r.lastPresence > max ? r.lastPresence : max),
      0,
    );

    return {
      config: floor,
      rooms,
      medianTemp,
      medianHumidity,
      anyOccupied,
      lastPresence,
    };
  }

  protected _deriveAll(sort = true): DerivedFloor[] {
    const floors = (this._config.floors || []).map((f) =>
      this._deriveFloor(f, sort),
    );
    // Presence sort of floors — only when requested. The expanded view keeps
    // floors in the configured order.
    if (sort) {
      floors.sort((a, b) => {
        if (a.anyOccupied !== b.anyOccupied) return a.anyOccupied ? -1 : 1;
        return b.lastPresence - a.lastPresence;
      });
    }
    return floors;
  }

  /* ── Render ── */

  protected render(): TemplateResult {
    if (!this.hass || !this._config) return html``;
    // Reference _tick so Lit recomputes when the timer fires.
    void this._tick;

    if (this._expanded) {
      // Configured order — no presence sorting when expanded.
      const floors = this._deriveAll(false);
      return html`
        <ha-card>
          ${this._renderHeader(true)}
          ${floors.length
            ? html`<div class="floors">
                ${floors.map((f) => this._renderFloor(f))}
              </div>`
            : html`<div class="empty">
                Add floors and rooms in the editor.
              </div>`}
        </ha-card>
      `;
    }

    const rooms = this._topRooms();
    return html`
      <ha-card>
        ${this._renderHeader(false)}
        ${rooms.length
          ? html`<div class="rooms">
              ${rooms.map((r) => this._renderRoom(r))}
            </div>`
          : html`<div class="empty">No rooms configured.</div>`}
      </ha-card>
    `;
  }

  private _renderHeader(expanded: boolean): TemplateResult {
    return html`
      <div class="card-header ${!this._config.title ? "no-title" : ""}">
        ${this._config.title
          ? html`<div class="card-title">${this._config.title}</div>`
          : nothing}
        <ha-icon-button
          class="expand-btn"
          .path=${expanded ? mdiUnfoldLess : mdiUnfoldMore}
          .label=${expanded ? "Collapse" : "Expand"}
          @click=${this._toggleExpanded}
        ></ha-icon-button>
      </div>
    `;
  }

  protected _renderFloor(floor: DerivedFloor): TemplateResult {
    const haFloor = this.hass.floors?.[floor.config.floor_id];
    const name =
      floor.config.name ||
      haFloor?.name ||
      (floor.config.floor_id === "__unassigned"
        ? "Unassigned"
        : floor.config.floor_id);
    const icon = floor.config.icon || haFloor?.icon || undefined;
    return html`
      <section class="floor">
        <header class="floor-header">
          <div class="floor-title">
            ${icon ? html`<ha-icon .icon=${icon}></ha-icon>` : nothing}
            <span>${name}</span>
          </div>
          <div class="floor-stats">
            ${floor.medianTemp !== null
              ? html`<span class="stat">
                  <ha-icon icon="mdi:thermometer"></ha-icon>
                  ${floor.medianTemp.toFixed(1)}°
                </span>`
              : nothing}
            ${floor.medianHumidity !== null
              ? html`<span class="stat">
                  <ha-icon icon="mdi:water-percent"></ha-icon>
                  ${Math.round(floor.medianHumidity)}%
                </span>`
              : nothing}
          </div>
        </header>
        <div class="rooms">
          ${floor.rooms.map((r) => this._renderRoom(r))}
        </div>
      </section>
    `;
  }

  protected _renderRoom(room: DerivedRoom): TemplateResult {
    const cfg = room.config;
    const tint = room.tint;
    // Gradient: full color on the left, fades to transparent (revealing the
    // card's base color) on the right.
    const litStyle = tint
      ? `background: linear-gradient(90deg, rgba(${tint[0]},${tint[1]},${tint[2]},0.85) 0%, rgba(${tint[0]},${tint[1]},${tint[2]},0.55) 35%, rgba(${tint[0]},${tint[1]},${tint[2]},0) 85%);`
      : "";
    const lit = !!tint;

    return html`
      <div
        class="room ${lit ? "lit" : ""} ${cfg.tap_action ||
        cfg.hold_action ||
        cfg.double_tap_action
          ? "clickable"
          : ""}"
        style=${litStyle}
        @click=${(e: MouseEvent) => this._onRoomClick(e, cfg)}
        @contextmenu=${(e: MouseEvent) => this._onRoomHold(e, cfg)}
        @dblclick=${(e: MouseEvent) => this._onRoomDoubleClick(e, cfg)}
      >
        <div class="room-main">
          <ha-icon
            class="room-icon"
            .icon=${cfg.icon || "mdi:home-outline"}
          ></ha-icon>
          <div class="room-text">
            <div class="room-name">${cfg.name}</div>
            ${this._renderRoomSubtext(room)}
          </div>
        </div>
        <div class="badges">
          ${this._renderExtraSensors(cfg)}
          ${this._renderPresenceBadge(room)}
        </div>
      </div>
    `;
  }

  protected _renderRoomSubtext(room: DerivedRoom): TemplateResult | typeof nothing {
    const parts: string[] = [];
    if (room.temp !== null) parts.push(`${room.temp.toFixed(1)}°`);
    if (room.humidity !== null) parts.push(`${Math.round(room.humidity)}%`);
    if (!parts.length) return nothing;
    return html`<div class="room-sub">${parts.join(" · ")}</div>`;
  }

  protected _renderExtraSensors(cfg: RoomConfig): TemplateResult | typeof nothing {
    if (!cfg.extra_sensors?.length) return nothing;
    return html`${cfg.extra_sensors.map((es) => {
      const s = this.hass.states[es.entity];
      if (!s) return nothing;
      const unit = s.attributes?.unit_of_measurement || "";
      const icon = es.icon || s.attributes?.icon;
      return html`<span class="chip" title=${es.name || es.entity}>
        ${icon ? html`<ha-icon .icon=${icon}></ha-icon>` : nothing}
        ${s.state}${unit}
      </span>`;
    })}`;
  }

  protected _renderPresenceBadge(room: DerivedRoom): TemplateResult {
    if (!room.config.presence_entity) {
      return html`<span class="presence-badge none"></span>`;
    }
    if (room.occupied) {
      return html`<span class="presence-badge occupied" title="Occupied">
        <ha-icon icon="mdi:walk"></ha-icon>
      </span>`;
    }
    return html`<span class="presence-badge empty" title="Last seen">
      ${formatLastSeen(room.lastPresence, this.hass.locale?.language)}
    </span>`;
  }

  /* ── Click handlers ── */

  protected _onRoomClick(e: MouseEvent, cfg: RoomConfig): void {
    e.stopPropagation();
    handleAction(this, this.hass, cfg.tap_action, cfg.presence_entity);
  }
  protected _onRoomHold(e: MouseEvent, cfg: RoomConfig): void {
    if (!cfg.hold_action) return;
    e.preventDefault();
    e.stopPropagation();
    handleAction(this, this.hass, cfg.hold_action, cfg.presence_entity);
  }
  protected _onRoomDoubleClick(e: MouseEvent, cfg: RoomConfig): void {
    if (!cfg.double_tap_action) return;
    e.stopPropagation();
    handleAction(this, this.hass, cfg.double_tap_action, cfg.presence_entity);
  }

  /* ══════════════════════════════════════════════════════════
     Styles
     ══════════════════════════════════════════════════════════ */

  static styles: CSSResultGroup = css`
    :host {
      display: block;
      width: 100%;
    }
    ha-card {
      width: 100%;
      box-sizing: border-box;
      padding: 12px 12px 16px;
    }
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0 8px;
    }
    .card-header.no-title {
      justify-content: flex-end;
    }
    .card-title {
      font-size: 18px;
      font-weight: 600;
      padding: 4px 4px;
    }
    .expand-btn {
      --mdc-icon-button-size: 32px;
      --mdc-icon-size: 18px;
      color: var(--secondary-text-color);
    }
    .empty {
      padding: 24px;
      text-align: center;
      color: var(--secondary-text-color);
      font-size: 14px;
    }
    .floors {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .floor-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 2px 4px 8px;
      border-bottom: 1px solid var(--divider-color);
      margin-bottom: 8px;
    }
    .floor-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      font-weight: 600;
      color: var(--primary-text-color);
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }
    .floor-title ha-icon {
      --mdc-icon-size: 18px;
      color: var(--secondary-text-color);
    }
    .floor-stats {
      display: inline-flex;
      gap: 10px;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
    .floor-stats .stat {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    .floor-stats ha-icon {
      --mdc-icon-size: 16px;
    }
    .rooms {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .room {
      position: relative;
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 56px;
      padding: 10px 14px;
      border-radius: 14px;
      background: var(--secondary-background-color);
      transition:
        background 0.4s ease,
        transform 0.15s ease;
      overflow: hidden;
    }
    .room.clickable {
      cursor: pointer;
    }
    .room.clickable:hover {
      transform: translateY(-1px);
    }
    .room.lit .room-icon,
    .room.lit .room-name,
    .room.lit .room-sub {
      color: #fff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
    }
    .room-main {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
      min-width: 0;
    }
    .room-icon {
      --mdc-icon-size: 24px;
      color: var(--primary-text-color);
      flex-shrink: 0;
    }
    .room-text {
      min-width: 0;
      flex: 1;
    }
    .room-name {
      font-weight: 600;
      font-size: 15px;
      color: var(--primary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .room-sub {
      margin-top: 2px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .badges {
      display: inline-flex;
      gap: 6px;
      align-items: center;
      flex-shrink: 0;
      flex-wrap: nowrap;
      justify-content: flex-end;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 1px 6px;
      border-radius: 10px;
      font-size: 11px;
      background: rgba(0, 0, 0, 0.25);
      color: #fff;
    }
    .chip ha-icon {
      --mdc-icon-size: 12px;
    }
    .room:not(.lit) .chip {
      background: var(--divider-color);
      color: var(--primary-text-color);
    }
    .presence-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 22px;
      height: 22px;
      padding: 0 6px;
      border-radius: 11px;
      font-size: 11px;
      line-height: 1;
      font-weight: 500;
    }
    .presence-badge ha-icon {
      --mdc-icon-size: 14px;
    }
    .presence-badge.occupied {
      background: var(--success-color, #4caf50);
      color: #fff;
      box-shadow: 0 0 0 4px rgba(76, 175, 80, 0.25);
    }
    .presence-badge.empty {
      background: rgba(0, 0, 0, 0.35);
      color: rgba(255, 255, 255, 0.85);
    }
    .room:not(.lit) .presence-badge.empty {
      background: var(--divider-color);
      color: var(--secondary-text-color);
    }
    .presence-badge.none {
      display: none;
    }
  `;
}

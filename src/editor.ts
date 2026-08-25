import { LitElement, html, css, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { EDITOR_TAG, CARD_TYPE } from "./constants.js";
import type {
  HomeAssistant,
  HassFloorEntry,
  AdvancedRoomCardConfig,
  FloorConfig,
  RoomConfig,
  ExtraSensorConfig,
  PowerSwitchConfig,
} from "./types.js";

/* ── Icon paths ── */

const mdiClose =
  "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z";
const mdiArrowUp = "M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z";
const mdiArrowDown = "M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z";
const mdiPlus = "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";

const UNASSIGNED = "__unassigned";

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

@customElement(EDITOR_TAG)
export class AdvancedRoomCardEditor extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private _config!: AdvancedRoomCardConfig;

  public setConfig(config: AdvancedRoomCardConfig): void {
    this._config = {
      title: "",
      ...config,
      type: config.type || CARD_TYPE,
      floors: (config.floors || []).map((f) => ({
        ...f,
        rooms: f.rooms || [],
      })),
    };
  }

  private _emit(): void {
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _patch(patch: Partial<AdvancedRoomCardConfig>): void {
    this._config = { ...this._config, ...patch };
    this._emit();
  }

  private _patchFloors(floors: FloorConfig[]): void {
    this._patch({ floors });
  }

  /* ── Floor management ── */

  private _enabledFloorIds(): Set<string> {
    return new Set(this._config.floors.map((f) => f.floor_id));
  }

  private _availableFloors(): HassFloorEntry[] {
    const haFloors = Object.values(this.hass.floors || {});
    const enabled = this._enabledFloorIds();
    const list = haFloors
      .filter((f) => !enabled.has(f.floor_id))
      .sort(
        (a, b) =>
          (a.level ?? 0) - (b.level ?? 0) || a.name.localeCompare(b.name),
      );
    // Offer "Unassigned" bucket if there are areas without a floor.
    if (!enabled.has(UNASSIGNED)) {
      const hasUnassignedArea = Object.values(this.hass.areas || {}).some(
        (a) => !a.floor_id,
      );
      if (hasUnassignedArea) {
        list.push({
          floor_id: UNASSIGNED,
          name: "Unassigned areas",
          icon: "mdi:floor-plan",
          level: null,
        });
      }
    }
    return list;
  }

  private _floorDisplay(floorId: string): { name: string; icon?: string } {
    const ha = this.hass.floors?.[floorId];
    if (floorId === UNASSIGNED)
      return { name: "Unassigned areas", icon: "mdi:floor-plan" };
    return {
      name: ha?.name || floorId,
      icon: ha?.icon || undefined,
    };
  }

  private _addFloor(floorId: string): void {
    if (!floorId) return;
    if (this._enabledFloorIds().has(floorId)) return;
    this._patchFloors([
      ...this._config.floors,
      { floor_id: floorId, rooms: [] },
    ]);
  }

  private _removeFloor(idx: number): void {
    this._patchFloors(this._config.floors.filter((_, i) => i !== idx));
  }

  private _moveFloor(idx: number, dir: -1 | 1): void {
    const target = idx + dir;
    if (target < 0 || target >= this._config.floors.length) return;
    const floors = [...this._config.floors];
    [floors[idx], floors[target]] = [floors[target], floors[idx]];
    this._patchFloors(floors);
  }

  private _updateFloor(idx: number, patch: Partial<FloorConfig>): void {
    const floors = this._config.floors.map((f, i) =>
      i === idx ? { ...f, ...patch } : f,
    );
    this._patchFloors(floors);
  }

  /* ── Rooms ── */

  private _areasForFloor(floorId: string): string[] {
    return Object.values(this.hass.areas || {})
      .filter((a) =>
        floorId === UNASSIGNED ? !a.floor_id : a.floor_id === floorId,
      )
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((a) => a.area_id);
  }

  private _updateRoom(
    floorIdx: number,
    roomIdx: number,
    patch: Partial<RoomConfig>,
  ): void {
    const floor = this._config.floors[floorIdx];
    const rooms = floor.rooms.map((r, i) =>
      i === roomIdx ? { ...r, ...patch } : r,
    );
    this._updateFloor(floorIdx, { rooms });
  }

  /**
   * Entities belonging to an area (directly or via their device), matching
   * an optional domain/device-class filter.
   */
  private _areaEntities(
    areaId: string | undefined,
    opts: { domain?: string; deviceClasses?: string[] } = {},
  ): string[] {
    if (!areaId) return [];
    const hass = this.hass;
    const out: string[] = [];
    for (const [eid, reg] of Object.entries(hass.entities || {})) {
      if (opts.domain && !eid.startsWith(`${opts.domain}.`)) continue;
      if (reg.disabled_by || reg.hidden_by) continue;
      // Entities without an explicit area_id inherit from their device.
      const inArea =
        reg.area_id === areaId ||
        (!reg.area_id &&
          !!reg.device_id &&
          hass.devices?.[reg.device_id]?.area_id === areaId);
      if (!inArea) continue;
      if (opts.deviceClasses) {
        const dc = hass.states[eid]?.attributes?.device_class;
        if (!dc || !opts.deviceClasses.includes(dc)) continue;
      }
      out.push(eid);
    }
    return out.sort();
  }

  private _presenceCandidates(areaId: string | undefined): string[] {
    return this._areaEntities(areaId, {
      domain: "binary_sensor",
      deviceClasses: ["occupancy", "presence", "motion"],
    });
  }
  private _tempCandidates(areaId: string | undefined): string[] {
    return this._areaEntities(areaId, {
      domain: "sensor",
      deviceClasses: ["temperature"],
    });
  }
  private _humidityCandidates(areaId: string | undefined): string[] {
    return this._areaEntities(areaId, {
      domain: "sensor",
      deviceClasses: ["humidity"],
    });
  }
  private _switchCandidates(areaId: string | undefined): string[] {
    return this._areaEntities(areaId, { domain: "switch" });
  }

  private _addRoom(floorIdx: number, areaId?: string): void {
    const area = areaId ? this.hass.areas?.[areaId] : undefined;
    // Auto-fill the obvious sensors from the area on creation.
    const presence = this._presenceCandidates(areaId)[0];
    const temperature = this._tempCandidates(areaId)[0];
    const humidity = this._humidityCandidates(areaId)[0];
    const newRoom: RoomConfig = {
      id: uid("room"),
      name: area?.name || "New room",
      icon: area?.icon || undefined,
      area_id: areaId,
      presence_entity: presence,
      temperature_entity: temperature,
      humidity_entity: humidity,
      light_entities: [],
      extra_sensors: [],
    };
    const floor = this._config.floors[floorIdx];
    this._updateFloor(floorIdx, { rooms: [...floor.rooms, newRoom] });
  }

  private _removeRoom(floorIdx: number, roomIdx: number): void {
    const floor = this._config.floors[floorIdx];
    this._updateFloor(floorIdx, {
      rooms: floor.rooms.filter((_, i) => i !== roomIdx),
    });
  }

  private _moveRoom(floorIdx: number, roomIdx: number, dir: -1 | 1): void {
    const floor = this._config.floors[floorIdx];
    const target = roomIdx + dir;
    if (target < 0 || target >= floor.rooms.length) return;
    const rooms = [...floor.rooms];
    [rooms[roomIdx], rooms[target]] = [rooms[target], rooms[roomIdx]];
    this._updateFloor(floorIdx, { rooms });
  }

  /* ══════════════════════════════════════════════════════════
     Render
     ══════════════════════════════════════════════════════════ */

  protected render(): TemplateResult {
    if (!this._config) return html``;

    const available = this._availableFloors();

    return html`
      <div class="editor">
        <div class="section-head sub"><span>Card</span></div>
        <label class="text-row">
          <span class="text-label">Title</span>
          <input
            type="text"
            class="text-input"
            placeholder="Home"
            .value=${this._config.title || ""}
            @input=${(e: Event) =>
              this._patch({ title: (e.target as HTMLInputElement).value })}
          />
        </label>
        <label class="number-row">
          <span class="number-label">Max rooms shown (collapsed)</span>
          <input
            type="number"
            class="number-input"
            min="1"
            max="50"
            .value=${String(this._config.max_rooms ?? 5)}
            @input=${(e: Event) => {
              const raw = (e.target as HTMLInputElement).value.trim();
              if (!raw) {
                this._patch({ max_rooms: undefined });
                return;
              }
              const n = parseInt(raw, 10);
              if (Number.isFinite(n) && n > 0) {
                this._patch({ max_rooms: n });
              }
            }}
          />
        </label>
        <label class="toggle-row">
          <ha-switch
            .checked=${this._config.remember_expanded ?? true}
            @change=${(ev: Event) => {
              const on = (ev.target as HTMLInputElement).checked;
              this._patch({ remember_expanded: on ? undefined : false });
            }}
          ></ha-switch>
          <span>Remember expanded state</span>
        </label>
        <div class="section-divider"></div>

        <div class="section-head">
          <span>Floors</span>
        </div>

        ${this._config.floors.length === 0
          ? html`<p class="hint">No floors enabled yet. Pick one below.</p>`
          : this._config.floors.map((f, i) => this._renderFloor(f, i))}

        ${available.length > 0
          ? html`
              <div class="add-floor">
                <span class="add-floor-label">Add floor from HA:</span>
                <div class="floor-chips">
                  ${available.map(
                    (f) => html`
                      <button
                        class="chip-btn"
                        @click=${() => this._addFloor(f.floor_id)}
                      >
                        ${f.icon
                          ? html`<ha-icon .icon=${f.icon}></ha-icon>`
                          : nothing}
                        ${f.name}
                      </button>
                    `,
                  )}
                </div>
              </div>
            `
          : html`<p class="hint">All HA floors are enabled.</p>`}
      </div>
    `;
  }

  private _renderFloor(floor: FloorConfig, idx: number): TemplateResult {
    const display = this._floorDisplay(floor.floor_id);
    const headerName = floor.name || display.name;
    const usedAreaIds = new Set(
      floor.rooms.map((r) => r.area_id).filter(Boolean) as string[],
    );
    const floorAreas = this._areasForFloor(floor.floor_id).filter(
      (aid) => !usedAreaIds.has(aid),
    );

    return html`
      <ha-expansion-panel
        outlined
        .header=${headerName}
        secondary=${`${floor.rooms.length} room${floor.rooms.length === 1 ? "" : "s"} · floor_id: ${floor.floor_id}`}
      >
        <div class="panel-content">
          <div class="row">
            <ha-textfield
              label=${`Name override (HA: ${display.name})`}
              .value=${floor.name || ""}
              @input=${(e: Event) =>
                this._updateFloor(idx, {
                  name: (e.target as HTMLInputElement).value || undefined,
                })}
            ></ha-textfield>
            <ha-icon-picker
              .hass=${this.hass}
              .value=${floor.icon || ""}
              label="Icon override"
              @value-changed=${(e: CustomEvent) =>
                this._updateFloor(idx, { icon: e.detail.value || undefined })}
            ></ha-icon-picker>
          </div>

          <div class="floor-actions">
            <ha-icon-button
              .path=${mdiArrowUp}
              label="Move floor up"
              .disabled=${idx === 0}
              @click=${() => this._moveFloor(idx, -1)}
            ></ha-icon-button>
            <ha-icon-button
              .path=${mdiArrowDown}
              label="Move floor down"
              .disabled=${idx === this._config.floors.length - 1}
              @click=${() => this._moveFloor(idx, 1)}
            ></ha-icon-button>
            <span class="spacer"></span>
            <ha-icon-button
              .path=${mdiClose}
              label="Remove floor"
              @click=${() => this._removeFloor(idx)}
            ></ha-icon-button>
          </div>

          <div class="section-head sub"><span>Rooms</span></div>

          ${floorAreas.length > 0
            ? html`
                <div class="floor-chips small">
                  ${floorAreas.map((aid) => {
                    const area = this.hass.areas[aid];
                    return html`<button
                      class="chip-btn"
                      title="Add room from area"
                      @click=${() => this._addRoom(idx, aid)}
                    >
                      ${area?.icon
                        ? html`<ha-icon .icon=${area.icon}></ha-icon>`
                        : html`<ha-svg-icon .path=${mdiPlus}></ha-svg-icon>`}
                      ${area?.name || aid}
                    </button>`;
                  })}
                </div>
              `
            : nothing}

          <button class="add-blank" @click=${() => this._addRoom(idx)}>
            + Add empty room
          </button>

          ${floor.rooms.map((r, ri) => this._renderRoom(idx, ri, r))}
        </div>
      </ha-expansion-panel>
    `;
  }

  private _renderRoom(
    floorIdx: number,
    roomIdx: number,
    room: RoomConfig,
  ): TemplateResult {
    return html`
      <ha-expansion-panel
        outlined
        class="room-panel"
        .header=${room.name || "(unnamed)"}
        secondary=${room.area_id ? `Area: ${room.area_id}` : ""}
      >
        <div class="panel-content">
          <div class="row">
            <ha-textfield
              label="Name"
              .value=${room.name || ""}
              @input=${(e: Event) =>
                this._updateRoom(floorIdx, roomIdx, {
                  name: (e.target as HTMLInputElement).value,
                })}
            ></ha-textfield>
            <ha-icon-picker
              .hass=${this.hass}
              .value=${room.icon || ""}
              label="Icon"
              @value-changed=${(e: CustomEvent) =>
                this._updateRoom(floorIdx, roomIdx, {
                  icon: e.detail.value || undefined,
                })}
            ></ha-icon-picker>
          </div>

          <ha-area-picker
            .hass=${this.hass}
            label="Area (optional)"
            .value=${room.area_id || ""}
            @value-changed=${(e: CustomEvent) =>
              this._updateRoom(floorIdx, roomIdx, {
                area_id: e.detail.value || undefined,
              })}
          ></ha-area-picker>

          <ha-entity-picker
            .hass=${this.hass}
            label="Presence / motion sensor"
            .value=${room.presence_entity || ""}
            .includeDomains=${["binary_sensor", "input_boolean", "person", "device_tracker"]}
            allow-custom-entity
            @value-changed=${(e: CustomEvent) =>
              this._updateRoom(floorIdx, roomIdx, {
                presence_entity: e.detail.value || undefined,
              })}
          ></ha-entity-picker>
          ${this._renderSuggestions(
            this._presenceCandidates(room.area_id),
            room.presence_entity,
            (v) =>
              this._updateRoom(floorIdx, roomIdx, { presence_entity: v }),
          )}

          <div class="row">
            <ha-entity-picker
              .hass=${this.hass}
              label="Temperature"
              .value=${room.temperature_entity || ""}
              .includeDomains=${["sensor"]}
              .includeDeviceClasses=${["temperature"]}
              allow-custom-entity
              @value-changed=${(e: CustomEvent) =>
                this._updateRoom(floorIdx, roomIdx, {
                  temperature_entity: e.detail.value || undefined,
                })}
            ></ha-entity-picker>
            <ha-entity-picker
              .hass=${this.hass}
              label="Humidity"
              .value=${room.humidity_entity || ""}
              .includeDomains=${["sensor"]}
              .includeDeviceClasses=${["humidity"]}
              allow-custom-entity
              @value-changed=${(e: CustomEvent) =>
                this._updateRoom(floorIdx, roomIdx, {
                  humidity_entity: e.detail.value || undefined,
                })}
            ></ha-entity-picker>
          </div>
          ${this._renderSuggestions(
            this._tempCandidates(room.area_id),
            room.temperature_entity,
            (v) =>
              this._updateRoom(floorIdx, roomIdx, { temperature_entity: v }),
            "Temperature suggestions",
          )}
          ${this._renderSuggestions(
            this._humidityCandidates(room.area_id),
            room.humidity_entity,
            (v) =>
              this._updateRoom(floorIdx, roomIdx, { humidity_entity: v }),
            "Humidity suggestions",
          )}

          ${this._renderLights(floorIdx, roomIdx, room)}
          ${this._renderPowerSwitches(floorIdx, roomIdx, room)}
          ${this._renderExtraSensors(floorIdx, roomIdx, room)}

          <ha-expansion-panel
            class="action-panel"
            outlined
            .header=${"Actions (tap / hold / double-tap)"}
          >
            <div class="panel-content">
              <p class="hint">
                YAML format, e.g.
                <code>{ action: more-info, entity: light.kitchen }</code>
              </p>
              ${(["tap_action", "hold_action", "double_tap_action"] as const).map(
                (key) => html`
                  <label class="yaml-label">${key}</label>
                  <ha-yaml-editor
                    .defaultValue=${(room as any)[key] ?? {}}
                    @value-changed=${(e: CustomEvent) => {
                      if (e.detail.isValid === false) return;
                      const v = e.detail.value;
                      const empty =
                        !v || (typeof v === "object" && Object.keys(v).length === 0);
                      this._updateRoom(floorIdx, roomIdx, {
                        [key]: empty ? undefined : v,
                      } as Partial<RoomConfig>);
                    }}
                  ></ha-yaml-editor>
                `,
              )}
            </div>
          </ha-expansion-panel>

          <div class="floor-actions">
            <ha-icon-button
              .path=${mdiArrowUp}
              label="Move room up"
              .disabled=${roomIdx === 0}
              @click=${() => this._moveRoom(floorIdx, roomIdx, -1)}
            ></ha-icon-button>
            <ha-icon-button
              .path=${mdiArrowDown}
              label="Move room down"
              .disabled=${roomIdx ===
              this._config.floors[floorIdx].rooms.length - 1}
              @click=${() => this._moveRoom(floorIdx, roomIdx, 1)}
            ></ha-icon-button>
            <span class="spacer"></span>
            <ha-icon-button
              .path=${mdiClose}
              label="Remove room"
              @click=${() => this._removeRoom(floorIdx, roomIdx)}
            ></ha-icon-button>
          </div>
        </div>
      </ha-expansion-panel>
    `;
  }

  private _areaLights(areaId: string | undefined): string[] {
    return this._areaEntities(areaId, { domain: "light" });
  }

  /** Mirrors the card: explicit override OR area + additional − excluded. */
  private _effectiveLights(room: RoomConfig): string[] {
    if (room.light_entities?.length) return room.light_entities;
    const excluded = new Set(room.excluded_lights || []);
    const set = new Set(
      this._areaLights(room.area_id).filter((e) => !excluded.has(e)),
    );
    for (const e of room.additional_lights || []) set.add(e);
    return [...set];
  }

  /**
   * Render clickable suggestion chips for area-detected entity candidates.
   * Hidden when there are no candidates, or the only candidate is already set.
   */
  private _renderSuggestions(
    candidates: string[],
    current: string | undefined,
    onPick: (value: string) => void,
    label = "From area",
  ): TemplateResult | typeof nothing {
    if (!candidates.length) return nothing;
    if (candidates.length === 1 && candidates[0] === current) return nothing;
    return html`
      <div class="suggestion-row">
        <span class="suggestion-label">${label}:</span>
        <div class="floor-chips small">
          ${candidates.map((eid) => {
            const friendly =
              this.hass.states[eid]?.attributes?.friendly_name || eid;
            const isCurrent = eid === current;
            return html`<button
              class="chip-btn ${isCurrent ? "selected" : ""}"
              title=${eid}
              @click=${() => onPick(eid)}
            >
              ${friendly}
            </button>`;
          })}
        </div>
      </div>
    `;
  }

  private _renderLights(
    floorIdx: number,
    roomIdx: number,
    room: RoomConfig,
  ): TemplateResult {
    const explicit = room.light_entities || [];
    const usingExplicit = explicit.length > 0;
    const areaLights = this._areaLights(room.area_id);
    const excluded = new Set(room.excluded_lights || []);
    const additional = room.additional_lights || [];

    return html`
      <div class="subsection">
        <div class="section-head sub">
          <span>Lights (for background tint)</span>
        </div>

        <label class="toggle-row">
          <ha-switch
            .checked=${usingExplicit}
            @change=${(ev: Event) => {
              const on = (ev.target as HTMLInputElement).checked;
              if (on) {
                const base = areaLights.filter((e) => !excluded.has(e));
                const initial = Array.from(new Set([...base, ...additional]));
                this._updateRoom(floorIdx, roomIdx, {
                  light_entities: initial.length ? initial : [],
                });
              } else {
                this._updateRoom(floorIdx, roomIdx, {
                  light_entities: undefined,
                });
              }
            }}
          ></ha-switch>
          <span>Manual list (override area auto-detection)</span>
        </label>

        ${usingExplicit
          ? this._renderExplicitLights(floorIdx, roomIdx, explicit)
          : this._renderAutoLights(
              floorIdx,
              roomIdx,
              room,
              areaLights,
              excluded,
              additional,
            )}
      </div>
    `;
  }

  private _renderAutoLights(
    floorIdx: number,
    roomIdx: number,
    room: RoomConfig,
    areaLights: string[],
    excluded: Set<string>,
    additional: string[],
  ): TemplateResult {
    if (!room.area_id) {
      return html`<p class="hint">
        Set an Area above to auto-detect lights, or enable the manual list.
      </p>`;
    }
    return html`
      ${areaLights.length === 0
        ? html`<p class="hint">No lights found in this area.</p>`
        : html`
            <p class="hint">
              ${areaLights.length} light${areaLights.length === 1 ? "" : "s"}
              auto-detected from area. Uncheck to exclude.
            </p>
            <div class="light-list">
              ${areaLights.map((lid) => {
                const friendly =
                  this.hass.states[lid]?.attributes?.friendly_name || lid;
                const isIncluded = !excluded.has(lid);
                return html`
                  <label class="toggle-row">
                    <ha-switch
                      .checked=${isIncluded}
                      @change=${(ev: Event) => {
                        const on = (ev.target as HTMLInputElement).checked;
                        const next = new Set(room.excluded_lights || []);
                        if (on) next.delete(lid);
                        else next.add(lid);
                        this._updateRoom(floorIdx, roomIdx, {
                          excluded_lights: next.size ? [...next] : undefined,
                        });
                      }}
                    ></ha-switch>
                    <span class="light-label">
                      <span class="light-name">${friendly}</span>
                      <span class="light-eid">${lid}</span>
                    </span>
                  </label>
                `;
              })}
            </div>
          `}

      <div class="section-head sub">
        <span>Extra lights (outside the area)</span>
      </div>
      ${additional.map(
        (lid, li) => html`
          <div class="row">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${lid}
              .includeDomains=${["light"]}
              allow-custom-entity
              @value-changed=${(ev: CustomEvent) => {
                const next = [...additional];
                if (!ev.detail.value) next.splice(li, 1);
                else next[li] = ev.detail.value;
                this._updateRoom(floorIdx, roomIdx, {
                  additional_lights: next.length ? next : undefined,
                });
              }}
            ></ha-entity-picker>
            <ha-icon-button
              .path=${mdiClose}
              label="Remove"
              @click=${() => {
                const next = additional.filter((_, i) => i !== li);
                this._updateRoom(floorIdx, roomIdx, {
                  additional_lights: next.length ? next : undefined,
                });
              }}
            ></ha-icon-button>
          </div>
        `,
      )}
      <ha-entity-picker
        .hass=${this.hass}
        label="Add light"
        .value=${""}
        .includeDomains=${["light"]}
        allow-custom-entity
        @value-changed=${(ev: CustomEvent) => {
          if (!ev.detail.value) return;
          this._updateRoom(floorIdx, roomIdx, {
            additional_lights: [...additional, ev.detail.value],
          });
        }}
      ></ha-entity-picker>
    `;
  }

  private _renderExplicitLights(
    floorIdx: number,
    roomIdx: number,
    lights: string[],
  ): TemplateResult {
    return html`
      <p class="hint">
        Manual mode: only these lights are tracked. Disable the toggle above to
        return to auto-detection.
      </p>
      ${lights.map(
        (e, ei) => html`
          <div class="row">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${e}
              .includeDomains=${["light"]}
              allow-custom-entity
              @value-changed=${(ev: CustomEvent) => {
                const next = [...lights];
                if (!ev.detail.value) next.splice(ei, 1);
                else next[ei] = ev.detail.value;
                this._updateRoom(floorIdx, roomIdx, {
                  light_entities: next.length ? next : undefined,
                });
              }}
            ></ha-entity-picker>
            <ha-icon-button
              .path=${mdiClose}
              label="Remove"
              @click=${() => {
                const next = lights.filter((_, i) => i !== ei);
                this._updateRoom(floorIdx, roomIdx, {
                  light_entities: next.length ? next : undefined,
                });
              }}
            ></ha-icon-button>
          </div>
        `,
      )}
      <ha-entity-picker
        .hass=${this.hass}
        label="Add light"
        .value=${""}
        .includeDomains=${["light"]}
        allow-custom-entity
        @value-changed=${(ev: CustomEvent) => {
          if (!ev.detail.value) return;
          this._updateRoom(floorIdx, roomIdx, {
            light_entities: [...lights, ev.detail.value],
          });
        }}
      ></ha-entity-picker>
    `;
  }

  private _renderPowerSwitches(
    floorIdx: number,
    roomIdx: number,
    room: RoomConfig,
  ): TemplateResult {
    const switches = room.power_switches || [];
    const lights = this._effectiveLights(room);
    const setSwitches = (next: PowerSwitchConfig[]) =>
      this._updateRoom(floorIdx, roomIdx, {
        power_switches: next.length ? next : undefined,
      });
    const configured = new Set(switches.map((sw) => sw.entity));
    const candidates = this._switchCandidates(room.area_id).filter(
      (e) => !configured.has(e),
    );

    return html`
      <div class="subsection">
        <div class="section-head sub"><span>Wall switches</span></div>
        <p class="hint">
          Lights behind an <code>off</code> switch keep reporting their last
          state. List the switch here and the card treats them as off.
        </p>

        ${switches.map((sw, si) => {
          const gatesAll = sw.lights === undefined;
          const gated = new Set(sw.lights || []);
          const patchSwitch = (patch: Partial<PowerSwitchConfig>) =>
            setSwitches(
              switches.map((s, i) => (i === si ? { ...s, ...patch } : s)),
            );
          return html`
            <div class="switch-entry">
              <div class="row">
                <ha-entity-picker
                  .hass=${this.hass}
                  label="Switch"
                  .value=${sw.entity}
                  .includeDomains=${[
                    "switch",
                    "light",
                    "binary_sensor",
                    "input_boolean",
                  ]}
                  allow-custom-entity
                  @value-changed=${(ev: CustomEvent) => {
                    if (!ev.detail.value) {
                      setSwitches(switches.filter((_, i) => i !== si));
                      return;
                    }
                    patchSwitch({ entity: ev.detail.value });
                  }}
                ></ha-entity-picker>
                <ha-icon-button
                  .path=${mdiClose}
                  label="Remove switch"
                  @click=${() =>
                    setSwitches(switches.filter((_, i) => i !== si))}
                ></ha-icon-button>
              </div>

              <label class="toggle-row">
                <ha-switch
                  .checked=${gatesAll}
                  @change=${(ev: Event) => {
                    const on = (ev.target as HTMLInputElement).checked;
                    patchSwitch({ lights: on ? undefined : [...lights] });
                  }}
                ></ha-switch>
                <span>Cuts power to every light in this room</span>
              </label>

              ${gatesAll
                ? nothing
                : lights.length === 0
                  ? html`<p class="hint">
                      No lights resolved for this room yet.
                    </p>`
                  : html`
                      <div class="light-list">
                        ${lights.map((lid) => {
                          const friendly =
                            this.hass.states[lid]?.attributes?.friendly_name ||
                            lid;
                          return html`
                            <label class="toggle-row">
                              <ha-switch
                                .checked=${gated.has(lid)}
                                @change=${(ev: Event) => {
                                  const on = (ev.target as HTMLInputElement)
                                    .checked;
                                  const next = new Set(gated);
                                  if (on) next.add(lid);
                                  else next.delete(lid);
                                  patchSwitch({
                                    lights: lights.filter((l) => next.has(l)),
                                  });
                                }}
                              ></ha-switch>
                              <span class="light-label">
                                <span class="light-name">${friendly}</span>
                                <span class="light-eid">${lid}</span>
                              </span>
                            </label>
                          `;
                        })}
                      </div>
                    `}
            </div>
          `;
        })}

        <button
          class="add-blank"
          @click=${() => setSwitches([...switches, { entity: "" }])}
        >
          + Add switch
        </button>

        ${candidates.length
          ? html`
              <div class="suggestion-row">
                <span class="suggestion-label">From area:</span>
                <div class="floor-chips small">
                  ${candidates.map((eid) => {
                    const friendly =
                      this.hass.states[eid]?.attributes?.friendly_name || eid;
                    return html`<button
                      class="chip-btn"
                      title=${eid}
                      @click=${() =>
                        setSwitches([...switches, { entity: eid }])}
                    >
                      ${friendly}
                    </button>`;
                  })}
                </div>
              </div>
            `
          : nothing}
      </div>
    `;
  }

  private _renderExtraSensors(
    floorIdx: number,
    roomIdx: number,
    room: RoomConfig,
  ): TemplateResult {
    const extras = room.extra_sensors || [];
    const setExtras = (next: ExtraSensorConfig[]) =>
      this._updateRoom(floorIdx, roomIdx, { extra_sensors: next });
    return html`
      <div class="subsection">
        <div class="section-head sub"><span>Extra sensors</span></div>
        ${extras.length === 0
          ? html`<p class="hint">Show extra readings as chips on the card.</p>`
          : nothing}
        ${extras.map(
          (es, ei) => html`
            <div class="row">
              <ha-entity-picker
                .hass=${this.hass}
                label="Entity"
                .value=${es.entity}
                allow-custom-entity
                @value-changed=${(ev: CustomEvent) => {
                  const next = [...extras];
                  if (!ev.detail.value) next.splice(ei, 1);
                  else next[ei] = { ...next[ei], entity: ev.detail.value };
                  setExtras(next);
                }}
              ></ha-entity-picker>
              <ha-icon-picker
                .hass=${this.hass}
                .value=${es.icon || ""}
                label="Icon"
                @value-changed=${(ev: CustomEvent) => {
                  const next = [...extras];
                  next[ei] = { ...next[ei], icon: ev.detail.value || undefined };
                  setExtras(next);
                }}
              ></ha-icon-picker>
              <ha-icon-button
                .path=${mdiClose}
                label="Remove"
                @click=${() => setExtras(extras.filter((_, i) => i !== ei))}
              ></ha-icon-button>
            </div>
          `,
        )}
        <button
          class="add-blank"
          @click=${() => setExtras([...extras, { entity: "" }])}
        >
          + Add sensor
        </button>
      </div>
    `;
  }

  static styles = css`
    .editor {
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    ha-textfield,
    ha-icon-picker,
    ha-area-picker,
    ha-entity-picker {
      width: 100%;
    }
    .row {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    .row > * {
      flex: 1;
    }
    .row > ha-icon-button {
      flex: 0 0 auto;
    }
    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 600;
      font-size: 14px;
      margin-top: 4px;
    }
    .section-head.sub {
      font-size: 13px;
      font-weight: 500;
      color: var(--secondary-text-color);
    }
    .panel-content {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 10px;
    }
    .floor-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .spacer {
      flex: 1;
    }
    .subsection {
      display: flex;
      flex-direction: column;
      gap: 6px;
      border-left: 2px solid var(--divider-color);
      padding-left: 8px;
    }
    .room-panel {
      margin-top: 6px;
    }
    .action-panel {
      margin-top: 4px;
    }
    .yaml-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--secondary-text-color);
      margin-top: 4px;
    }
    .hint {
      margin: 0;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .add-blank {
      align-self: flex-start;
      background: none;
      border: 1px dashed var(--divider-color);
      border-radius: 8px;
      padding: 6px 12px;
      color: var(--primary-text-color);
      cursor: pointer;
      font-size: 13px;
    }
    .add-blank:hover {
      background: var(--secondary-background-color);
    }
    .add-floor {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-top: 4px;
      border-top: 1px dashed var(--divider-color);
    }
    .add-floor-label {
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .floor-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .chip-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 6px 10px;
      border: 1px solid var(--divider-color);
      background: var(--secondary-background-color);
      border-radius: 16px;
      color: var(--primary-text-color);
      font-size: 13px;
      cursor: pointer;
    }
    .chip-btn:hover {
      background: var(--card-background-color);
    }
    .floor-chips.small .chip-btn {
      font-size: 12px;
      padding: 4px 8px;
    }
    .chip-btn ha-icon,
    .chip-btn ha-svg-icon {
      --mdc-icon-size: 16px;
    }
    code {
      background: var(--secondary-background-color);
      padding: 1px 4px;
      border-radius: 3px;
      font-size: 11px;
    }
    .toggle-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      cursor: pointer;
      padding: 2px 0;
    }
    .light-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 4px 0;
    }
    .switch-entry {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 6px 0;
      border-bottom: 1px dashed var(--divider-color);
    }
    .switch-entry:last-of-type {
      border-bottom: none;
    }
    .light-label {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .light-name {
      font-weight: 500;
      color: var(--primary-text-color);
    }
    .light-eid {
      font-size: 11px;
      color: var(--secondary-text-color);
      font-family: var(--code-font-family, monospace);
    }
    .suggestion-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin: -4px 0 4px;
    }
    .suggestion-label {
      font-size: 11px;
      color: var(--secondary-text-color);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .section-divider {
      height: 1px;
      background: var(--divider-color);
      margin: 4px 0;
    }
    .text-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 13px;
    }
    .text-label {
      color: var(--primary-text-color);
    }
    .text-input {
      flex: 1;
      max-width: 240px;
      padding: 6px 8px;
      border-radius: 6px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 14px;
    }
    .text-input:focus {
      outline: none;
      border-color: var(--primary-color);
    }
    .number-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 13px;
    }
    .number-label {
      color: var(--primary-text-color);
    }
    .number-input {
      width: 80px;
      padding: 6px 8px;
      border-radius: 6px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 14px;
      text-align: right;
    }
    .number-input:focus {
      outline: none;
      border-color: var(--primary-color);
    }
    .chip-btn.selected {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      border-color: var(--primary-color);
    }
  `;
}

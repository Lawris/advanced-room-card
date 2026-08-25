/* ── Minimal HA frontend type shims ── */

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
  last_updated: string;
}

export interface HassAreaEntry {
  area_id: string;
  name: string;
  icon: string | null;
  picture: string | null;
  floor_id?: string | null;
}

export interface HassFloorEntry {
  floor_id: string;
  name: string;
  icon: string | null;
  level: number | null;
}

export interface HassEntityRegistryEntry {
  entity_id: string;
  area_id: string | null;
  device_id: string | null;
  disabled_by: string | null;
  hidden_by: string | null;
}

export interface HassDeviceRegistryEntry {
  id: string;
  area_id: string | null;
  name: string | null;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  areas: Record<string, HassAreaEntry>;
  entities: Record<string, HassEntityRegistryEntry>;
  devices: Record<string, HassDeviceRegistryEntry>;
  floors?: Record<string, HassFloorEntry>;
  language?: string;
  locale?: { language: string };
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, any>,
    target?: Record<string, any>,
  ): Promise<void>;
}

/* ── Action config (HA standard subset) ── */

export interface ActionConfig {
  action:
    | "more-info"
    | "toggle"
    | "navigate"
    | "url"
    | "call-service"
    | "perform-action"
    | "none";
  entity?: string;
  navigation_path?: string;
  url_path?: string;
  service?: string;
  perform_action?: string;
  service_data?: Record<string, any>;
  data?: Record<string, any>;
  target?: Record<string, any>;
  confirmation?: boolean | { text?: string };
}

/* ── Card config schema ── */

export interface ExtraSensorConfig {
  entity: string;
  icon?: string;
  name?: string;
}

/**
 * A wall switch that cuts power to lights. While the switch is `off` the lights
 * downstream are unpowered but keep reporting their last known state, so the
 * card must treat them as off rather than trusting that state.
 */
export interface PowerSwitchConfig {
  entity: string;
  /** Lights this switch cuts power to. Omit to gate every light in the room. */
  lights?: string[];
}

export interface RoomConfig {
  id: string;
  name: string;
  icon?: string;
  area_id?: string;
  presence_entity?: string;
  temperature_entity?: string;
  humidity_entity?: string;
  /**
   * If set, replaces auto-derivation entirely (lights = exactly this list).
   * Most users should leave this empty and rely on area-based auto-derivation.
   */
  light_entities?: string[];
  /** Lights to add on top of the auto-derived set from `area_id`. */
  additional_lights?: string[];
  /** Lights from the auto-derived set to exclude. */
  excluded_lights?: string[];
  /** Wall switches cutting power to the room's lights. */
  power_switches?: PowerSwitchConfig[];
  extra_sensors?: ExtraSensorConfig[];
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
  double_tap_action?: ActionConfig;
}

export interface FloorConfig {
  /** HA floor_id; use "__unassigned" for rooms whose areas have no floor. */
  floor_id: string;
  /** Optional override of HA-provided name. */
  name?: string;
  /** Optional override of HA-provided icon. */
  icon?: string;
  rooms: RoomConfig[];
}

export interface AdvancedRoomCardConfig {
  type: string;
  title?: string;
  floors: FloorConfig[];
  /** Max rows shown when collapsed (default 5). */
  max_rooms?: number;
  /** Persist expand/collapse state across reloads (default true). */
  remember_expanded?: boolean;
}

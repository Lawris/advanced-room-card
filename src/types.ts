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
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, any>,
    target?: Record<string, any>,
  ): Promise<void>;
}

/* ── Card config ── */

export interface AdvancedRoomCardConfig {
  type: string;
  title?: string;
  max_rooms?: number;
  show_temperature?: boolean;
  show_motion?: boolean;
  show_lights?: boolean;
  palette?: string[];
}

/* ── Internal room data ── */

export interface RoomData {
  area: HassAreaEntry;
  lightsOn: number;
  motionDetected: boolean;
  lastMotionTime: Date | null;
  temp: string | null;
  color: string;
  icon: string;
  hasMotionSensor: boolean;
}

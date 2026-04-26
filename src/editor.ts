import { LitElement, html, css, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { HomeAssistant, AdvancedRoomCardConfig } from "./types.js";

@customElement("advanced-room-card-editor")
export class RoomOverviewCardEditor extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private _config!: AdvancedRoomCardConfig;

  public setConfig(config: AdvancedRoomCardConfig): void {
    this._config = config;
  }

  private _dispatch(): void {
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _valueChanged(ev: Event): void {
    const target = ev.target as HTMLInputElement;
    const key = target.configValue as keyof AdvancedRoomCardConfig;
    if (!key) return;

    let value: any;
    if (target.type === "checkbox") {
      value = target.checked;
    } else if (target.type === "number") {
      value = target.value ? Number(target.value) : undefined;
    } else {
      value = target.value;
    }

    this._config = { ...this._config, [key]: value };
    this._dispatch();
  }

  protected render(): TemplateResult {
    if (!this._config) return html``;

    return html`
      <div class="editor">
        <div class="field">
          <label>Title</label>
          <input
            type="text"
            .value=${this._config.title || ""}
            .configValue=${"title"}
            @input=${this._valueChanged}
          />
        </div>

        <div class="field">
          <label>Max rooms (0 = all)</label>
          <input
            type="number"
            min="0"
            .value=${this._config.max_rooms || ""}
            .configValue=${"max_rooms"}
            @input=${this._valueChanged}
          />
        </div>

        <div class="field row">
          <label>
            <input
              type="checkbox"
              .checked=${this._config.show_temperature !== false}
              .configValue=${"show_temperature"}
              @change=${this._valueChanged}
            />
            Show temperature
          </label>
        </div>

        <div class="field row">
          <label>
            <input
              type="checkbox"
              .checked=${this._config.show_motion !== false}
              .configValue=${"show_motion"}
              @change=${this._valueChanged}
            />
            Show motion / presence
          </label>
        </div>

        <div class="field row">
          <label>
            <input
              type="checkbox"
              .checked=${this._config.show_lights !== false}
              .configValue=${"show_lights"}
              @change=${this._valueChanged}
            />
            Show lights
          </label>
        </div>
      </div>
    `;
  }

  static styles = css`
    .editor {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .field.row {
      flex-direction: row;
      align-items: center;
    }
    label {
      font-weight: 500;
      font-size: 14px;
    }
    input[type="text"],
    input[type="number"] {
      padding: 8px;
      border: 1px solid var(--divider-color, #ccc);
      border-radius: 4px;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #000);
    }
  `;
}

declare global {
  interface HTMLInputElement {
    configValue?: string;
  }
}

/**
 * Single source of truth for the card's registration names.
 *
 * `__CARD_TAG_SUFFIX__` is a placeholder replaced at build time:
 *   - production build → "" (empty), giving `advanced-room-card`
 *   - dev build        → "-dev", giving `advanced-room-card-dev`
 *
 * This lets the released card (from HACS/GitHub) and a locally-developed
 * build coexist on the same Home Assistant page without custom-element or
 * card-type collisions.
 */
export const TAG_SUFFIX = "__CARD_TAG_SUFFIX__";

const BASE = "advanced-room-card";

export const IS_DEV = TAG_SUFFIX.length > 0;

/** Custom element name for the card, e.g. `advanced-room-card[-dev]`. */
export const CARD_TAG = `${BASE}${TAG_SUFFIX}`;
/** Custom element name for the editor. */
export const EDITOR_TAG = `${BASE}-editor${TAG_SUFFIX}`;
/** The `type:` used in Lovelace YAML, e.g. `custom:advanced-room-card[-dev]`. */
export const CARD_TYPE = `custom:${CARD_TAG}`;

/** Display name shown in the "Add card" picker. */
export const CARD_NAME = `Advanced Room Card${IS_DEV ? " (Dev)" : ""}`;

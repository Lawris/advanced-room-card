import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";

const dev = process.env.NODE_ENV === "development";

// Build variant: `dev` suffixes every registration name so the local build
// coexists with the released card on the same Home Assistant page.
const variant = process.env.CARD_VARIANT === "dev" ? "dev" : "prod";
const suffix = variant === "dev" ? "-dev" : "";
const outFile =
  variant === "dev"
    ? "dist/advanced-room-card-dev.js"
    : "dist/advanced-room-card.js";

/**
 * Replaces the `__CARD_TAG_SUFFIX__` placeholder (only present in
 * src/constants.ts) with the variant suffix at build time.
 */
function tagSuffix(value) {
  const token = "__CARD_TAG_SUFFIX__";
  return {
    name: "card-tag-suffix",
    transform(code, id) {
      if (!code.includes(token)) return null;
      return { code: code.split(token).join(value), map: null };
    },
  };
}

export default {
  input: "src/advanced-room-card.ts",
  output: {
    file: outFile,
    format: "es",
    sourcemap: dev,
  },
  plugins: [
    tagSuffix(suffix),
    resolve(),
    typescript({
      sourceMap: dev,
      inlineSources: dev,
    }),
    !dev && terser({ format: { comments: false } }),
  ].filter(Boolean),
};

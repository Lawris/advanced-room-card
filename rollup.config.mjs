import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";

const dev = process.env.NODE_ENV === "development";

export default {
  input: "src/advanced-room-card.ts",
  output: {
    file: "dist/advanced-room-card.js",
    format: "es",
    sourcemap: dev,
  },
  plugins: [
    resolve(),
    typescript({
      sourceMap: dev,
      inlineSources: dev,
    }),
    !dev && terser({ format: { comments: false } }),
  ].filter(Boolean),
};

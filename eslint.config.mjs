import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Config files legitimately use CJS require (e.g. next/jest); restore next's
    // default ignore that the explicit globalIgnores above otherwise drops.
    "jest.config.js",
    "jest.setup.ts",
    "*.config.{js,mjs,ts}",
  ]),
]);

export default eslintConfig;

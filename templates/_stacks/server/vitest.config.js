// Test runner settings. The build puts a copy of the tests in dist/, which must not be run as well.
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: { exclude: [...configDefaults.exclude, "dist/**"] },
});

// Starter test: the server starts and answers. Replace it once APP-SPEC.md says what the first page should be.
import type { AddressInfo } from "node:net";
import { afterEach, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const server = createApp();
afterEach(() => void server.close());

it("answers on its first page, and says so when a page does not exist", async () => {
  await new Promise<void>((ready) => server.listen(0, ready));
  const address = `http://localhost:${(server.address() as AddressInfo).port}`;
  const first = await fetch(address);
  expect(first.status).toBe(200);
  expect(await first.text()).toContain("is running");
  expect((await fetch(`${address}/missing`)).status).toBe(404);
});

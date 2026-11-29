import type { AddressInfo } from "node:net";
import type { TestContext } from "node:test";

import { app, resetStorage } from "../app/main.ts";

export async function startApp(t: TestContext) {
  resetStorage();
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  return {
    get: (path: string) => fetch(base + path),
    delete: (path: string) => fetch(base + path, { method: "DELETE" }),
    post: (path: string, body: unknown) =>
      fetch(base + path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
  };
}

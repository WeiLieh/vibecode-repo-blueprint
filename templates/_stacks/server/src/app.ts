// The server's answers. Real features are added test-first, from docs/APP-SPEC.md.
import { createServer, type Server } from "node:http";

export function createApp(): Server {
  return createServer((request, response) => {
    const found = request.url === "/";
    response.writeHead(found ? 200 : 404, { "content-type": "text/plain; charset=utf-8" });
    response.end(found ? "{{APP_NAME}} is running" : "Not found");
  });
}

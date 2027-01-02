import "reflect-metadata";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createApi } from "./server.ts";

type Handler = (req: IncomingMessage, res: ServerResponse) => void;
let ready: Promise<Handler> | undefined;

/** The API as one Vercel function. It starts once per server and is reused; a failed start is tried again. */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  ready ??= createApi().then(async (app) => (await app.init(), app.getHttpAdapter().getInstance() as Handler));
  try {
    (await ready)(req, res);
  } catch (e) {
    ready = undefined;
    console.error("The API could not start:", e instanceof Error ? e.message : e);
    res.writeHead(503, { "content-type": "application/json" }).end(JSON.stringify({ statusCode: 503, message: "Try again in a moment" }));
  }
}

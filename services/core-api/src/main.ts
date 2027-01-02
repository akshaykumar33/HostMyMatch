import "reflect-metadata";
import { createApi } from "./server.ts";

const app = await createApi();
app.enableShutdownHooks();
const port = Number(process.env.PORT ?? "4100");
await app.listen(port, "127.0.0.1");
console.log(`core-api listening on http://127.0.0.1:${port}`);

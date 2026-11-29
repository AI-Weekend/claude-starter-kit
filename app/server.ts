import { logger } from "./logger.ts";
import { app } from "./main.ts";

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => logger.info(`listening on http://127.0.0.1:${port}`));

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { routes } from "./routes";
import { notFound } from "./middlewares/notFound.middleware";
import { errorHandler } from "./middlewares/error.middleware";
import { requestId } from "./middlewares/requestId.middleware";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(requestId);

// Helpful during early dev. Swap to pino-http later if you want.
app.use(morgan("dev"));

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

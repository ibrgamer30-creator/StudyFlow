import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import taskRoutes from "./routes/taskRoutes.js";
import { logger } from "./middleware/logger.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDir = path.resolve(__dirname, "../../client");

const app = express();

app.use(logger);
app.use(express.json());
app.use(express.static(clientDir));

app.use("/api/tasks", taskRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

import { Router } from "express";
import { simulateController } from "../controllers/simulate.controller";
import { validateBody } from "../middlewares/validate.middleware";
import { SimulateRequestSchema } from "../services/simulate.service";

export const simulateRoutes = Router();

simulateRoutes.get("/domains", simulateController.listDomains);

simulateRoutes.post("/", validateBody(SimulateRequestSchema), simulateController.run);

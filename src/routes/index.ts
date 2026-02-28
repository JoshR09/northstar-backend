import { Router } from "express";
import { simulateRoutes } from "./simulate.routes";

export const routes = Router();

routes.use("/simulate", simulateRoutes);

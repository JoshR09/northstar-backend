import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { simulateService } from "../services/simulate.service";

export const simulateController = {
  listDomains: asyncHandler(async (_req: Request, res: Response) => {
    res.json({
      categories: simulateService.listDomains(),
    });
  }),

  run: asyncHandler(async (req: Request, res: Response) => {
    const result = await simulateService.runSimulation(req.body, {
      userId: req.header("x-user-id") ?? "anon",
      ...(((req as any).requestId as string | undefined) ? { requestId: (req as any).requestId as string } : {}),
    });

    res.json(result);
  }),
};


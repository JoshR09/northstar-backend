import { z } from "zod";
import { aiClient } from "./ai/ai.client";
import { hashObject } from "../utils/hash";
import { DOMAIN_CATALOG } from "../constants/domain-catalog";

const DomainIdSchema = z.enum(DOMAIN_CATALOG.map((domain) => domain.id) as [
  (typeof DOMAIN_CATALOG)[number]["id"],
  ...(typeof DOMAIN_CATALOG)[number]["id"][],
]);

export const SimulateRequestSchema = z.object({
  selectedDomains: z.array(DomainIdSchema).min(1),
  goals: z.record(z.string(), z.unknown()).default({}),
  habits: z.record(z.string(), z.unknown()).default({}),
  scenarioChanges: z.record(z.string(), z.unknown()).optional(),
});

export type SimulateRequest = z.infer<typeof SimulateRequestSchema>;

type RunContext = {
  userId: string;
  requestId?: string;
};

export const simulateService = {
  listDomains() {
    return DOMAIN_CATALOG;
  },

  async runSimulation(input: SimulateRequest, ctx: RunContext) {
    const simulation = await aiClient.generateSimulationPackage({
      userId: ctx.userId,
      input,
    });

    return {
      meta: {
        requestId: ctx.requestId,
        inputHash: hashObject(input),
        generatedAt: new Date().toISOString(),
      },
      baseline: simulation.baseline,
      ai: simulation.ai,
    };
  },
};

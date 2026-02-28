import { DOMAIN_CATALOG } from "../../constants/domain-catalog";
import { env } from "../../config/env";
import { logger } from "../../config/logger";

type DomainBaseline = {
  domain: string;
  scoreNow: number;
  scoreProjected: number;
  timeline: Array<{ date: string; score: number }>;
  assumptions: string[];
};

export type BaselineProjection = {
  domains: DomainBaseline[];
};

export type SimulationAiPayload = {
  provider: string;
  model: string;
  narratives: Array<{
    domain: string;
    summary: string;
    confidence: number;
    recommendedActions: string[];
  }>;
  disclaimer: string;
};

export type SimulationPackage = {
  baseline: BaselineProjection;
  ai: SimulationAiPayload;
};

type SimulationInput = {
  userId: string;
  input: {
    selectedDomains: string[];
    goals: Record<string, unknown>;
    habits: Record<string, unknown>;
    scenarioChanges?: Record<string, unknown> | undefined;
  };
};

type OpenRouterResponse = {
  model?: string;
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
};

export const aiClient = {
  async generateSimulationPackage({
    userId,
    input,
  }: SimulationInput): Promise<SimulationPackage> {
    const fallbackBaseline = buildFallbackBaseline(input.selectedDomains);
    const fallbackAi = buildFallbackInsights(
      fallbackBaseline,
      "AI output was unavailable or invalid.",
    );

    if (env.AI_PROVIDER !== "openrouter") {
      return {
        baseline: fallbackBaseline,
        ai: buildFallbackInsights(
          fallbackBaseline,
          `AI provider '${env.AI_PROVIDER}' is not supported yet. Falling back to local generation.`,
        ),
      };
    }

    if (!env.OPENROUTER_API_KEY) {
      return {
        baseline: fallbackBaseline,
        ai: buildFallbackInsights(
          fallbackBaseline,
          "OPENROUTER_API_KEY is not set. Configure it in .env to use OpenRouter.",
        ),
      };
    }

    try {
      const content = await requestOpenRouter({
        systemPrompt:
          "You are Northstar AI. Return only valid JSON. No markdown, no code fences, no commentary.",
        userPrompt: buildCombinedPrompt({ userId, input }),
        temperature: 0.35,
        maxTokens: 1400,
      });

      const combined = parseCombined(content, input.selectedDomains);
      return {
        baseline: combined.baseline,
        ai: {
          provider: "openrouter",
          model: env.OPENROUTER_MODEL,
          narratives: combined.ai.narratives,
          disclaimer:
            "This simulation is directional and educational. It is not medical, legal, or financial advice.",
        },
      };
    } catch (error) {
      logger.error(
        { err: error },
        "OpenRouter combined simulation call failed, using fallback",
      );
      return { baseline: fallbackBaseline, ai: fallbackAi };
    }
  },
};

async function requestOpenRouter({
  systemPrompt,
  userPrompt,
  temperature,
  maxTokens,
}: {
  systemPrompt: string;
  userPrompt: string;
  temperature: number;
  maxTokens: number;
}) {
  const completion = await fetch(env.OPENROUTER_BASE_URL, {
    method: "POST",
    headers: buildOpenRouterHeaders(),
    body: JSON.stringify({
      model: env.OPENROUTER_MODEL,
      temperature,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  const payload = (await completion.json()) as OpenRouterResponse;
  if (!completion.ok) {
    const message =
      payload.error?.message ??
      `OpenRouter request failed with status ${completion.status}`;
    throw new Error(message);
  }

  return payload.choices?.[0]?.message?.content ?? "";
}

function buildOpenRouterHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "X-Title": env.OPENROUTER_APP_NAME,
  };

  if (env.OPENROUTER_SITE_URL) {
    headers["HTTP-Referer"] = env.OPENROUTER_SITE_URL;
  }

  return headers;
}

function buildCombinedPrompt({
  userId,
  input,
}: {
  userId: string;
  input: SimulationInput["input"];
}) {
  return [
    "Create one complete life simulation for the selected domains.",
    "Return valid JSON only with this exact shape:",
    '{"baseline":{"domains":[{"domain":"body","scoreNow":50,"scoreProjected":58,"timeline":[{"date":"2026-02-28","score":50},{"date":"2026-05-28","score":53},{"date":"2026-08-28","score":56},{"date":"2027-02-28","score":58}],"assumptions":["...","..."]}]},"ai":{"narratives":[{"domain":"body","summary":"...","confidence":0.0,"recommendedActions":["...","...","..."]}]}}',
    "Rules:",
    "- include each selected domain exactly once in baseline.domains and ai.narratives",
    "- scores are integers from 0 to 100",
    "- baseline timeline must have exactly 4 points with YYYY-MM-DD dates",
    "- baseline assumptions must have 2 concise strings",
    "- confidence must be between 0 and 1",
    "- recommendedActions must include exactly 3 short actions",
    `User ID: ${userId}`,
    `Input: ${JSON.stringify(input)}`,
  ].join("\n");
}

function parseCombined(content: string, selectedDomains: string[]) {
  const fallbackBaseline = buildFallbackBaseline(selectedDomains);

  try {
    const parsed = JSON.parse(content) as {
      baseline?: { domains?: DomainBaseline[] };
      ai?: {
        narratives?: Array<{
          domain?: string;
          summary?: string;
          confidence?: number;
          recommendedActions?: string[];
        }>;
      };
    };

    const baseline = parseBaselineFromDomains(
      parsed.baseline?.domains,
      selectedDomains,
      fallbackBaseline,
    );
    const narratives = parseNarrativesFromItems(parsed.ai?.narratives, baseline);

    return {
      baseline,
      ai: {
        narratives,
      },
    };
  } catch {
    return {
      baseline: fallbackBaseline,
      ai: {
        narratives: buildFallbackNarratives(fallbackBaseline),
      },
    };
  }
}

function parseBaselineFromDomains(
  domains: DomainBaseline[] | undefined,
  selectedDomains: string[],
  fallback: BaselineProjection,
): BaselineProjection {
  if (!domains || !Array.isArray(domains)) {
    return fallback;
  }

  const byDomain = new Map(domains.map((item) => [item.domain, item]));
  const fallbackByDomain = new Map(fallback.domains.map((item) => [item.domain, item]));

  return {
    domains: selectedDomains.map((domain, idx) => {
      const fallbackDomain = fallbackByDomain.get(domain) ?? fallback.domains[idx];
      if (!fallbackDomain) {
        return {
          domain,
          scoreNow: 50,
          scoreProjected: 55,
          timeline: [],
          assumptions: ["Fallback baseline could not be resolved for this domain."],
        };
      }

      const candidate = byDomain.get(domain);
      if (!candidate) {
        return fallbackDomain;
      }

      const timeline = Array.isArray(candidate.timeline) ? candidate.timeline : [];
      const safeTimeline = timeline.slice(0, 4).map((point, pointIdx) => ({
        date:
          typeof point.date === "string"
            ? point.date
            : fallbackDomain.timeline[pointIdx]?.date ??
              fallbackDomain.timeline[0]?.date ??
              "",
        score: clampScore(point.score),
      }));

      if (safeTimeline.length < 4) {
        safeTimeline.push(...fallbackDomain.timeline.slice(safeTimeline.length));
      }

      return {
        domain,
        scoreNow: clampScore(candidate.scoreNow),
        scoreProjected: clampScore(candidate.scoreProjected),
        timeline: safeTimeline,
        assumptions:
          Array.isArray(candidate.assumptions) && candidate.assumptions.length > 0
            ? candidate.assumptions.slice(0, 2).map((item) => String(item))
            : fallbackDomain.assumptions,
      };
    }),
  };
}

function parseNarrativesFromItems(
  narratives: Array<{
    domain?: string;
    summary?: string;
    confidence?: number;
    recommendedActions?: string[];
  }> | undefined,
  baseline: BaselineProjection,
) {
  if (!narratives || !Array.isArray(narratives)) {
    return buildFallbackNarratives(baseline);
  }

  const byDomain = new Map(
    narratives
      .filter((item): item is Required<typeof item> => Boolean(item?.domain))
      .map((item) => [item.domain, item]),
  );

  return baseline.domains.map((item) => {
    const candidate = byDomain.get(item.domain);
    const label =
      DOMAIN_CATALOG.find((domain) => domain.id === item.domain)?.title ??
      item.domain;
    const direction = item.scoreProjected >= item.scoreNow ? "improve" : "decline";

    return {
      domain: item.domain,
      summary:
        candidate?.summary?.trim() ||
        `${label} is likely to ${direction} if your current pattern stays consistent.`,
      confidence:
        typeof candidate?.confidence === "number"
          ? Math.max(0, Math.min(1, candidate.confidence))
          : 0.4,
      recommendedActions:
        candidate?.recommendedActions?.length === 3
          ? candidate.recommendedActions
          : [
              "Set one measurable weekly target.",
              "Review progress every Sunday and adjust one habit.",
              "Reduce friction by preparing your environment in advance.",
            ],
    };
  });
}

function buildFallbackBaseline(selectedDomains: string[]): BaselineProjection {
  const now = new Date();
  const dates = [0, 3, 6, 12].map((offsetMonths) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() + offsetMonths);
    return d.toISOString().slice(0, 10);
  });

  return {
    domains: selectedDomains.map((domain, idx) => {
      const startScore = 48 + idx * 4;
      const projectedScore = Math.min(100, startScore + 8);

      return {
        domain,
        scoreNow: startScore,
        scoreProjected: projectedScore,
        timeline: dates.map((date, i) => ({
          date,
          score: Math.min(100, startScore + i * 3),
        })),
        assumptions: [
          "Fallback baseline used because AI baseline output was unavailable.",
          "Scores are directional placeholders until the AI response is valid.",
        ],
      };
    }),
  };
}

function buildFallbackNarratives(baseline: BaselineProjection) {
  return baseline.domains.map((item) => {
    const label =
      DOMAIN_CATALOG.find((domain) => domain.id === item.domain)?.title ??
      item.domain;
    const direction = item.scoreProjected >= item.scoreNow ? "improve" : "decline";

    return {
      domain: item.domain,
      summary: `${label} is likely to ${direction} if your current pattern stays consistent.`,
      confidence: 0.42,
      recommendedActions: [
        "Set one measurable weekly target.",
        "Review progress every Sunday and adjust one habit.",
        "Reduce friction by preparing your environment in advance.",
      ],
    };
  });
}

function buildFallbackInsights(
  baseline: BaselineProjection,
  reason: string,
): SimulationAiPayload {
  return {
    provider: "fallback",
    model: "northstar-baseline-v0",
    narratives: buildFallbackNarratives(baseline),
    disclaimer: `${reason} This simulation is directional and educational. It is not medical, legal, or financial advice.`,
  };
}

function clampScore(value: unknown): number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return 50;
  }
  return Math.max(0, Math.min(100, Math.round(value)));
}

export const DOMAIN_CATALOG = [
  {
    id: "body",
    title: "Body",
    description: "Health, energy, sleep, and physical performance.",
    form: [
      { id: "sleepHours", label: "Average Sleep (hours)", type: "number", min: 0, max: 14 },
      { id: "exerciseSessionsPerWeek", label: "Exercise Sessions / Week", type: "number", min: 0, max: 21 },
      { id: "nutritionQuality", label: "Nutrition Quality", type: "scale", min: 1, max: 10 }
    ]
  },
  {
    id: "mind",
    title: "Mind",
    description: "Mental clarity, stress, focus, and emotional regulation.",
    form: [
      { id: "stressLevel", label: "Stress Level", type: "scale", min: 1, max: 10 },
      { id: "focusHoursPerDay", label: "Deep Focus Hours / Day", type: "number", min: 0, max: 16 },
      { id: "mindfulnessDaysPerWeek", label: "Mindfulness Days / Week", type: "number", min: 0, max: 7 }
    ]
  },
  {
    id: "relationships",
    title: "Relationships",
    description: "Connection quality, communication, and social support.",
    form: [
      { id: "qualityTimeHoursPerWeek", label: "Quality Time / Week", type: "number", min: 0, max: 80 },
      { id: "conflictFrequency", label: "Conflict Frequency", type: "scale", min: 1, max: 10 },
      { id: "socialSupport", label: "Social Support", type: "scale", min: 1, max: 10 }
    ]
  },
  {
    id: "family",
    title: "Family",
    description: "Household stability, caregiving, and family fulfillment.",
    form: [
      { id: "familyTimeHoursPerWeek", label: "Family Time / Week", type: "number", min: 0, max: 80 },
      { id: "householdStress", label: "Household Stress", type: "scale", min: 1, max: 10 },
      { id: "familyAlignment", label: "Family Alignment", type: "scale", min: 1, max: 10 }
    ]
  },
  {
    id: "career",
    title: "Career",
    description: "Performance, growth, leverage, and job satisfaction.",
    form: [
      { id: "workSatisfaction", label: "Work Satisfaction", type: "scale", min: 1, max: 10 },
      { id: "skillGrowthHoursPerWeek", label: "Skill Growth Hours / Week", type: "number", min: 0, max: 40 },
      { id: "careerMomentum", label: "Career Momentum", type: "scale", min: 1, max: 10 }
    ]
  },
  {
    id: "finance",
    title: "Finance",
    description: "Savings behavior, debt pressure, and resilience.",
    form: [
      { id: "monthlySavingsRate", label: "Savings Rate (%)", type: "number", min: 0, max: 100 },
      { id: "debtPressure", label: "Debt Pressure", type: "scale", min: 1, max: 10 },
      { id: "emergencyFundMonths", label: "Emergency Fund (months)", type: "number", min: 0, max: 24 }
    ]
  },
  {
    id: "growth",
    title: "Growth",
    description: "Learning velocity, exploration, and long-term ambition.",
    form: [
      { id: "learningHoursPerWeek", label: "Learning Hours / Week", type: "number", min: 0, max: 40 },
      { id: "experimentsPerMonth", label: "Experiments / Month", type: "number", min: 0, max: 31 },
      { id: "purposeClarity", label: "Purpose Clarity", type: "scale", min: 1, max: 10 }
    ]
  }
] as const;

export type DomainId = (typeof DOMAIN_CATALOG)[number]["id"];

import { z } from "zod";

export const VALID_SKILLS = ["api", "ui", "data", "security"] as const;
export type Skill = (typeof VALID_SKILLS)[number];

export const VALID_PRIORITIES = [1, 2, 3] as const;
export type Priority = (typeof VALID_PRIORITIES)[number];

export const createRequestSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be at most 120 characters"),
  priority: z
    .number({ message: "Priority must be a number" })
    .int("Priority must be an integer")
    .refine((val): val is Priority => val === 1 || val === 2 || val === 3, {
      message: "Priority must be 1, 2, or 3",
    }),
  skill: z.enum(VALID_SKILLS, {
    message: "Skill must be one of: api, ui, data, security",
  }),
  effortPoints: z
    .number({ message: "Effort points must be a number" })
    .int("Effort points must be an integer")
    .min(1, "Effort points must be between 1 and 5")
    .max(5, "Effort points must be between 1 and 5"),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
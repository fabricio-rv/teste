import { z } from "zod";

export const filterSchema = z.object({
  search: z.string(),
  period: z
    .object({
      from: z.date(),
      to: z.date().optional(),
    })
    .optional(),
});

export type FilterSchema = z.infer<typeof filterSchema>;

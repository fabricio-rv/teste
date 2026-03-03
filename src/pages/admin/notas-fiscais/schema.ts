import { z } from "zod";

export const filtersSchema = z.object({
  search: z.string(),
  periodo: z
    .object({
      from: z.date(),
      to: z.date().optional(),
    })
    .optional(),
});

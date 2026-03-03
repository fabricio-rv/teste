import { z } from "zod";

export const filtersSchema = z.object({
  search: z.string(),
  period: z
    .object({
      startDate: z.date(),
      endDate: z.date(),
      key: z.string(),
    })
    .optional(),
});

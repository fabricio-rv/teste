import { z } from "zod";

export const schemaFilters = z.object({
  search: z.string(),
  period: z
    .object({
      from: z.date(),
      to: z.date().optional(),
    })
    .optional(),
});

export type SchemaFilters = z.infer<typeof schemaFilters>;

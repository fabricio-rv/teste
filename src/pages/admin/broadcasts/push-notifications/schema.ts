// 50 titulo 150 body

import { z } from "zod";

export const formSchema = z.object({
  titulo: z
    .string()
    .max(50, "O título deve ter no máximo 50 caracteres")
    .nonempty("O título é obrigatório"),
  body: z
    .string()
    .max(150, "O corpo deve ter no máximo 150 caracteres")
    .nonempty("O corpo é obrigatório"),
});

export type FormSchema = z.infer<typeof formSchema>;

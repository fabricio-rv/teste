import { z } from "zod";

export const formSchema = z.object({
  email: z.string({ message: "Campo requerido." }).email(),
  phone: z.string({ message: "Campo requerido." }),
  description: z.string({}).optional(),
});

export type FormSchema = z.infer<typeof formSchema>;

import { z } from "zod";

export const subscriptionSchema = z.object({
  link: z.string().url({ message: "Введите корректный URL" }),
  city: z.string().optional(),
  format: z.enum(["offline", "online", "hybrid"]).optional(),
  is_free: z.boolean().optional(),
  date_from: z.date().optional(),
  date_to: z.date().optional(),
  categories: z.array(z.string()).default([]),
});

export type SubscriptionFormData = z.infer<typeof subscriptionSchema>;

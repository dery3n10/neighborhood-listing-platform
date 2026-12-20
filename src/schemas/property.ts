import { z } from "zod";

export const propertyCreateSchema = z.strictObject({
  address: z.string().trim().min(5),
  price: z.number().nonnegative(),
  bedrooms: z.number().int().nonnegative(),
  bathrooms: z.number().nonnegative(),
  square_feet: z.number().int().positive(),
});

export type PropertyCreateInput = z.infer<typeof propertyCreateSchema>;

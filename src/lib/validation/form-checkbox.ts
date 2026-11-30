import { z } from "zod";

export const formCheckboxSchema = z.coerce.boolean().default(false);

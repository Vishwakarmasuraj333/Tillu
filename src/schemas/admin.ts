import { z } from "zod";

export const adminRoleSchema = z.enum([
  "super_admin",
  "admin",
  "sales_manager",
  "event_manager",
  "support_staff",
]);

export const organizationCreateSchema = z.object({
  name: z.string().trim().min(2).max(140),
  industry: z.string().trim().max(100),
  country: z.string().trim().max(100),
  status: z.enum(["active", "trial", "suspended"]),
  primaryEmail: z.string().trim().email().max(180),
});

export const organizationUpdateSchema = organizationCreateSchema.partial();

export const customerCreateSchema = z.object({
  organizationId: z.string().trim().min(3),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40),
  jobTitle: z.string().trim().max(120),
  active: z.boolean(),
});

export const customerUpdateSchema = customerCreateSchema
  .omit({ organizationId: true })
  .partial();

export const eventCreateSchema = z
  .object({
    organizationId: z.string().trim().min(3),
    name: z.string().trim().min(3).max(160),
    description: z.string().trim().min(5).max(3000),
    eventType: z.enum([
      "virtual",
      "hybrid",
      "in_person",
      "webinar",
      "trade_show",
      "job_fair",
    ]),
    status: z.enum(["draft", "published", "unpublished", "archived"]),
    startDate: z.string().trim().min(4),
    endDate: z.string().trim().min(4),
    expectedAttendees: z.number().int().min(0).max(500000),
    registrationInfo: z.string().trim().max(1000),
  })
  .refine(
    (data) => new Date(data.endDate).getTime() >= new Date(data.startDate).getTime(),
    { message: "End date must be on or after start date.", path: ["endDate"] }
  );

export const eventUpdateSchema = z.object({
  name: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().min(5).max(3000).optional(),
  eventType: z
    .enum(["virtual", "hybrid", "in_person", "webinar", "trade_show", "job_fair"])
    .optional(),
  status: z.enum(["draft", "published", "unpublished", "archived"]).optional(),
  startDate: z.string().trim().min(4).optional(),
  endDate: z.string().trim().min(4).optional(),
  expectedAttendees: z.number().int().min(0).max(500000).optional(),
  registrationInfo: z.string().trim().max(1000).optional(),
});

export const subscriptionCreateSchema = z.object({
  organizationId: z.string().trim().min(3),
  deploymentMode: z.enum(["hosted_by_tillu", "self_managed"]),
  plan: z.enum(["standard", "essential", "enterprise", "custom"]),
  status: z.enum(["pending", "active", "past_due", "paused", "cancelled", "expired"]),
  standCount: z.number().int().min(1).max(1000),
  startDate: z.string().trim().min(4),
  renewalDate: z.string().trim().nullable(),
  expiryDate: z.string().trim().nullable(),
  notes: z.string().trim().max(1000),
});

export const subscriptionUpdateSchema = subscriptionCreateSchema
  .omit({ organizationId: true })
  .partial();

export const leadMetaUpdateSchema = z.object({
  entityType: z.enum(["contact", "demo"]),
  entityId: z.string().trim().min(3),
  status: z.enum(["new", "in_progress", "contacted", "qualified", "closed"]),
  assignedTo: z.string().trim().max(140).nullable(),
});

export const noteCreateSchema = z.object({
  entityType: z.enum(["contact", "demo", "organization", "event", "subscription"]),
  entityId: z.string().trim().min(3),
  body: z.string().trim().min(2).max(2000),
});

export const adminUserCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  role: adminRoleSchema,
  password: z.string().min(10, "Password must be at least 10 characters.").max(128),
  organizationId: z.string().trim().nullable(),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: adminRoleSchema.optional(),
  active: z.boolean().optional(),
  organizationId: z.string().trim().nullable().optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(180),
  password: z.string().min(1, "Password is required.").max(256),
  rememberMe: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(180),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(20, "Invalid reset token.").max(256),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters.")
    .max(128, "Password must be 128 characters or fewer."),
});

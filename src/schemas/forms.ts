import { z } from "zod";

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid business email address.")
    .max(180, "Email address is too long."),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .refine(
      (val) => !val || /^[+\d\s\-()]{7,30}$/.test(val),
      "Please enter a valid phone number."
    ),
  subject: z
    .string()
    .trim()
    .min(3, "Please provide a brief subject.")
    .max(160, "Subject must be 160 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(12, "Please include at least 12 characters describing your enquiry.")
    .max(4000, "Message must be 4,000 characters or fewer."),
  source: z.enum(["contact_page", "home_footer", "pricing_page"]),
  // Anti-spam honeypot field — must stay empty for legitimate users
  companyWebsite: z.string().max(0, "Invalid submission.").optional(),
  recaptchaToken: z.string().optional(),
  turnstileToken: z.string().optional(),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

export const demoRequestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  businessEmail: z
    .string()
    .trim()
    .email("Please enter a valid business email address.")
    .max(180, "Email address is too long."),
  company: z
    .string()
    .trim()
    .min(2, "Please enter your organization or company name.")
    .max(140, "Company name is too long."),
  role: z.string().trim().max(120),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine(
      (val) => val === "" || /^[+\d\s\-()]{7,30}$/.test(val),
      "Please enter a valid phone number."
    ),
  eventType: z.enum([
    "virtual",
    "hybrid",
    "in-person",
    "webinar-series",
    "trade-show",
    "job-fair",
  ]),
  expectedAttendees: z.enum(["under-500", "500-1000", "1000-2000", "2000-plus"]),
  targetTimeline: z.enum([
    "within-30-days",
    "1-3-months",
    "3-6-months",
    "exploring",
  ]),
  preferredContact: z.enum(["email", "phone", "video-call"]),
  goals: z.string().trim().max(2000),
  // Anti-spam honeypot field
  companyWebsite: z.string().max(0, "Invalid submission.").optional(),
  recaptchaToken: z.string().optional(),
  turnstileToken: z.string().optional(),
});

export type DemoRequestInput = z.infer<typeof demoRequestSchema>;

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(180, "Email address is too long."),
  source: z.string().trim().max(60),
  companyWebsite: z.string().max(0, "Invalid submission.").optional(),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;

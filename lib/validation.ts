import { z } from "zod";

export const ENQUIRY_TYPES = [
  "Smart home: new installation",
  "Smart home: expansion or renovation",
  "Website or web app",
  "Quote request",
  "Maintenance & support",
  "Other",
] as const;

// Empty strings (and missing fields, which FormData returns as null) become undefined
// so optional fields validate cleanly.
const emptyToUndefined = (value: unknown) =>
  value === null || (typeof value === "string" && value.trim() === "") ? undefined : value;

export const contactFormSchema = z.object({
  firstName: z
    .string({ error: "Please enter your first name" })
    .trim()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters"),
  lastName: z
    .string({ error: "Please enter your last name" })
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters"),
  email: z
    .string({ error: "Please enter your email address" })
    .trim()
    .toLowerCase()
    .max(255, "Email must be less than 255 characters")
    .pipe(z.email("Please enter a valid email address")),
  phone: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(30, "Phone number is too long")
      .regex(/^\+?[0-9\s\-().]{6,}$/, "Please enter a valid phone number")
      .optional(),
  ),
  enquiryType: z.enum(ENQUIRY_TYPES, { error: "Please select an enquiry type" }),
  message: z
    .string({ error: "Please enter a message" })
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(5000, "Message must be less than 5000 characters"),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
export type ContactField = "firstName" | "lastName" | "email" | "phone" | "enquiryType" | "message";

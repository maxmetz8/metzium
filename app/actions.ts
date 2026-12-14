"use server";

import { headers } from "next/headers";
import { contactFormSchema, type ContactField } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendContactEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export type ContactFormResult = {
  success: boolean;
  message?: string;
  error?: string;
  fieldErrors: ContactFieldErrors;
};

// Name of the hidden honeypot field. Deliberately NOT a name browsers autofill
// (the old "company" field was filled in by Chrome/password-manager autofill,
// which silently rejected real visitors).
const HONEYPOT_FIELD = "hp_field_x7";
// Bots usually submit instantly; humans need at least a few seconds.
const MIN_FILL_TIME_MS = 2500;

function reject(reason: string, error: string): ContactFormResult {
  // Log the reason (without personal data) so failed submissions show up in Railway logs.
  console.warn(`[contact] rejected: ${reason}`);
  return { success: false, error, fieldErrors: {} };
}

function isAllowedOrigin(origin: string, hosts: string[]): boolean {
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }

  if (hosts.includes(originHost)) {
    return true;
  }

  const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  return allowedOrigins.some((allowed) => {
    try {
      // Supports entries like: https://www.metzium.com
      return new URL(allowed).host === originHost;
    } catch {
      // Supports entries like: www.metzium.com
      return allowed === originHost;
    }
  });
}

export async function submitContactForm(formData: FormData): Promise<ContactFormResult> {
  try {
    const headersList = await headers();
    const forwardedFor = headersList.get("x-forwarded-for");
    const realIp = headersList.get("x-real-ip");
    const ip = forwardedFor?.split(",")[0]?.trim() || realIp || "unknown";

    // CSRF protection: the request must come from our own site.
    // Behind Railway's proxy the public host can arrive as x-forwarded-host.
    const origin = headersList.get("origin");
    const hosts = [headersList.get("x-forwarded-host"), headersList.get("host")].filter(
      (value): value is string => Boolean(value),
    );

    if (origin) {
      if (!isAllowedOrigin(origin, hosts)) {
        return reject(
          `origin ${origin} not allowed (hosts: ${hosts.join(", ") || "none"})`,
          "Your message could not be sent. Please email us directly at contact@metzium.com.",
        );
      }
    } else if (process.env.NODE_ENV === "production") {
      return reject(
        "missing origin header",
        "Your message could not be sent. Please email us directly at contact@metzium.com.",
      );
    }

    // Spam checks: honeypot and fill time.
    const honeypot = formData.get(HONEYPOT_FIELD);
    if (typeof honeypot === "string" && honeypot.length > 0) {
      return reject("honeypot filled", "Your message could not be sent.");
    }

    const startedAt = Number(formData.get("startedAt"));
    if (Number.isFinite(startedAt) && startedAt > 0 && Date.now() - startedAt < MIN_FILL_TIME_MS) {
      return reject("submitted too fast", "Your message could not be sent. Please try again.");
    }

    const rateLimitResult = checkRateLimit(ip);
    if (!rateLimitResult.allowed) {
      const minutes = Math.max(1, Math.ceil((rateLimitResult.resetAt.getTime() - Date.now()) / 60000));
      return reject(
        "rate limited",
        `Too many messages in a short time. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      );
    }

    const parsed = contactFormSchema.safeParse({
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      enquiryType: formData.get("enquiryType"),
      message: formData.get("message"),
    });

    if (!parsed.success) {
      const fieldErrors: ContactFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as ContactField | undefined;
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }
      console.warn(`[contact] rejected: validation failed (${Object.keys(fieldErrors).join(", ")})`);
      return { success: false, error: "Please check the highlighted fields.", fieldErrors };
    }

    const data = parsed.data;

    // Count links in the message to block link spam.
    const linkCount = (data.message.match(/https?:\/\/|\[url=|\[link=|<a\s+href=/gi) || []).length;
    if (linkCount > 2) {
      return {
        success: false,
        error: "Your message contains too many links. Please remove some and try again.",
        fieldErrors: { message: "Please include at most 2 links." },
      };
    }

    // 1. Save the request first, so no lead is ever lost if email delivery fails.
    let savedId: string | null = null;
    try {
      const saved = await prisma.contactRequest.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone ?? null,
          enquiryType: data.enquiryType,
          message: data.message,
        },
        select: { id: true },
      });
      savedId = saved.id;
    } catch (dbError) {
      console.error("[contact] failed to save request to database:", dbError);
    }

    // 2. Send the notification email.
    let emailSent = false;
    try {
      await sendContactEmail(data);
      emailSent = true;
    } catch (mailError) {
      console.error("[contact] failed to send email:", mailError);
    }

    if (savedId && emailSent) {
      await prisma.contactRequest
        .update({ where: { id: savedId }, data: { emailSent: true } })
        .catch((error: unknown) => console.error("[contact] failed to mark email as sent:", error));
    }

    // As long as either step worked, we have the request and can respond to it.
    if (!savedId && !emailSent) {
      return {
        success: false,
        error: "Something went wrong on our side. Please email us directly at contact@metzium.com.",
        fieldErrors: {},
      };
    }

    console.info(`[contact] received request ${savedId ?? "(not saved)"} - email ${emailSent ? "sent" : "FAILED"}`);

    return {
      success: true,
      message: `Thanks ${data.firstName}! Your message has been received and we'll get back to you as soon as possible.`,
      fieldErrors: {},
    };
  } catch (error) {
    console.error("[contact] unexpected error:", error);
    return {
      success: false,
      error: "Something went wrong on our side. Please email us directly at contact@metzium.com.",
      fieldErrors: {},
    };
  }
}

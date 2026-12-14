"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { submitContactForm } from "@/app/actions";
import { contactFormSchema, ENQUIRY_TYPES, type ContactField } from "@/lib/validation";

type FieldErrors = Partial<Record<ContactField, string>>;

const MESSAGE_MAX = 5000;
const CONTACT_EMAIL = "contact@metzium.com";

const baseFieldClass =
  "w-full rounded-xl border bg-black/30 px-4 py-3 text-white placeholder:text-gray-500 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70";

function fieldClass(hasError: boolean) {
  return `${baseFieldClass} ${
    hasError
      ? "border-rose-300/70 focus:border-rose-300 focus:ring-rose-300/30"
      : "border-white/15 focus:border-cyan-300/70 focus:ring-cyan-300/30"
  }`;
}

function validateForm(form: HTMLFormElement): FieldErrors {
  const formData = new FormData(form);
  const result = contactFormSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    enquiryType: formData.get("enquiryType"),
    message: formData.get("message"),
  });

  if (result.success) {
    return {};
  }

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ContactField | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

function Label({ htmlFor, children, optional }: { htmlFor: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-xs font-medium text-white/90 sm:text-sm">
      {children}
      {optional ? <span className="ml-1 font-normal text-white/50">(optional)</span> : <span className="text-cyan-300"> *</span>}
    </label>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-rose-300">
      {message}
    </p>
  );
}

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [startedAt, setStartedAt] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [messageLength, setMessageLength] = useState(0);

  useEffect(() => {
    setIsMounted(true);
    setStartedAt(String(Date.now()));
    return () => setIsMounted(false);
  }, []);

  useEffect(() => {
    if (!errorToast) return;
    const timeout = setTimeout(() => setErrorToast(null), 8000);
    return () => clearTimeout(timeout);
  }, [errorToast]);

  // Re-validate a field when the visitor leaves it, and live once it has been touched.
  function revalidateField(field: ContactField, markTouched: boolean) {
    const form = formRef.current;
    if (!form) return;
    if (!markTouched && !touched[field]) return;
    if (markTouched && !touched[field]) {
      setTouched((previous) => ({ ...previous, [field]: true }));
    }
    const errors = validateForm(form);
    setFieldErrors((previous) => ({ ...previous, [field]: errors[field] }));
  }

  function fieldProps(field: ContactField) {
    const hasError = Boolean(fieldErrors[field]);
    return {
      id: field,
      name: field,
      disabled: isSubmitting,
      "aria-invalid": hasError || undefined,
      "aria-describedby": hasError ? `${field}-error` : undefined,
      onBlur: () => revalidateField(field, true),
      onChange: () => revalidateField(field, false),
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setErrorToast(null);

    const clientErrors = validateForm(form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setTouched({ firstName: true, lastName: true, email: true, phone: true, enquiryType: true, message: true });
      const firstInvalid = form.querySelector<HTMLElement>(`[name="${Object.keys(clientErrors)[0]}"]`);
      firstInvalid?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitContactForm(new FormData(form));

      if (result.success) {
        setSuccessMessage(result.message || "Thanks! Your message has been received.");
        setFieldErrors({});
        setTouched({});
        form.reset();
        setMessageLength(0);
      } else {
        setFieldErrors(result.fieldErrors ?? {});
        setErrorToast(result.error || "Your message could not be sent. Please try again.");
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setErrorToast(`Your message could not be sent. Please try again or email us at ${CONTACT_EMAIL}.`);
    } finally {
      setIsSubmitting(false);
    }
  }

  function startNewMessage() {
    setSuccessMessage(null);
    setStartedAt(String(Date.now()));
  }

  if (successMessage) {
    return (
      <div role="status" aria-live="polite" className="mx-auto max-w-xl py-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/20 text-2xl text-emerald-200">
          ✓
        </div>
        <h3 className="mt-5 text-2xl font-semibold text-white">Message sent</h3>
        <p className="mt-3 text-gray-300">{successMessage}</p>
        <p className="mt-2 text-sm text-gray-400">
          We&apos;ll reply by email. Questions in the meantime? Mail{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-cyan-300 underline-offset-2 hover:underline">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={startNewMessage}
          className="mt-8 rounded-full border border-white/20 bg-white/10 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="mx-auto max-w-3xl space-y-6">
      {/* Spam protection: hidden honeypot (no autofill-able name) and form start time */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="hp_field_x7">Leave this field empty</label>
        <input type="text" id="hp_field_x7" name="hp_field_x7" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <input type="hidden" name="startedAt" value={startedAt} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="firstName">First name</Label>
          <input {...fieldProps("firstName")} type="text" autoComplete="given-name" className={fieldClass(Boolean(fieldErrors.firstName))} placeholder="John" />
          <FieldError id="firstName-error" message={fieldErrors.firstName} />
        </div>
        <div>
          <Label htmlFor="lastName">Last name</Label>
          <input {...fieldProps("lastName")} type="text" autoComplete="family-name" className={fieldClass(Boolean(fieldErrors.lastName))} placeholder="Doe" />
          <FieldError id="lastName-error" message={fieldErrors.lastName} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="email">Email address</Label>
          <input {...fieldProps("email")} type="email" autoComplete="email" inputMode="email" className={fieldClass(Boolean(fieldErrors.email))} placeholder="you@example.com" />
          <FieldError id="email-error" message={fieldErrors.email} />
        </div>
        <div>
          <Label htmlFor="phone" optional>
            Phone number
          </Label>
          <input {...fieldProps("phone")} type="tel" autoComplete="tel" inputMode="tel" className={fieldClass(Boolean(fieldErrors.phone))} placeholder="+31 6 12345678" />
          <FieldError id="phone-error" message={fieldErrors.phone} />
        </div>
      </div>

      <div>
        <Label htmlFor="enquiryType">What can we help you with?</Label>
        <div className="relative">
          <select {...fieldProps("enquiryType")} defaultValue="" className={`${fieldClass(Boolean(fieldErrors.enquiryType))} h-[50px] appearance-none pr-10`}>
            <option value="" disabled>
              Select an option
            </option>
            {ENQUIRY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.24a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08Z" clipRule="evenodd" />
          </svg>
        </div>
        <FieldError id="enquiryType-error" message={fieldErrors.enquiryType} />
      </div>

      <div>
        <Label htmlFor="message">Your message</Label>
        <textarea
          {...fieldProps("message")}
          onChange={(event) => {
            setMessageLength(event.currentTarget.value.length);
            revalidateField("message", false);
          }}
          rows={6}
          maxLength={MESSAGE_MAX}
          className={`${fieldClass(Boolean(fieldErrors.message))} min-h-[160px] resize-y`}
          placeholder="Tell us about your home or project: what would you like to automate, and do you have a timeline?"
        />
        <div className="mt-1.5 flex items-start justify-between gap-4">
          <FieldError id="message-error" message={fieldErrors.message} />
          <span className={`ml-auto shrink-0 text-xs ${messageLength > MESSAGE_MAX * 0.9 ? "text-amber-300" : "text-white/40"}`}>
            {messageLength}/{MESSAGE_MAX}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" aria-hidden="true" />
              Sending...
            </>
          ) : (
            "Send message"
          )}
        </button>
        <p className="text-center text-xs text-white/50">
          We only use your details to respond to your request. Prefer email? Write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-cyan-300/90 underline-offset-2 hover:underline">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>

      {isMounted && errorToast
        ? createPortal(
            <div className="pointer-events-none fixed inset-x-0 top-4 z-[9999] flex justify-center px-4 sm:top-6">
              <div
                role="alert"
                className="pointer-events-auto w-[min(94vw,36rem)] rounded-2xl border border-rose-200/60 bg-rose-950/90 px-5 py-4 text-rose-50 shadow-2xl backdrop-blur-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-400/30 text-sm font-semibold text-rose-50">!</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">Message not sent</p>
                    <p className="mt-1 break-words text-sm leading-5 text-white/95">{errorToast}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErrorToast(null)}
                    className="shrink-0 rounded-full p-1 text-white/75 transition hover:bg-white/10 hover:text-white"
                    aria-label="Close notification"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                      <path d="M4.22 4.22a.75.75 0 0 1 1.06 0L10 8.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L11.06 10l4.72 4.72a.75.75 0 0 1-1.06 1.06L10 11.06l-4.72 4.72a.75.75 0 0 1-1.06-1.06L8.94 10 4.22 5.28a.75.75 0 0 1 0-1.06Z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </form>
  );
}

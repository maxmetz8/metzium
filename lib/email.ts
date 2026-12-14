import FormData from "form-data";
import Mailgun from "mailgun.js";
import type { ContactFormData } from "@/lib/validation";

// HTML escape utility to prevent XSS
function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

function getMailgunConfig() {
  const apiKey = process.env.MAILGUN_API_KEY;
  const domain = process.env.MAILGUN_DOMAIN;
  const from = process.env.MAILGUN_FROM;
  const to = process.env.MAILGUN_TO;
  const url = process.env.MAILGUN_API_BASE_URL || "https://api.eu.mailgun.net";

  if (!apiKey) {
    throw new Error("MAILGUN_API_KEY is required");
  }

  if (!domain) {
    throw new Error("MAILGUN_DOMAIN is required");
  }

  if (!from) {
    throw new Error("MAILGUN_FROM is required");
  }

  if (!to) {
    throw new Error("MAILGUN_TO is required");
  }

  return { apiKey, domain, from, to, url };
}

export async function sendContactEmail(data: ContactFormData) {
  const mailgunConfig = getMailgunConfig();
  const mailgun = new Mailgun(FormData);
  const client = mailgun.client({
    username: "api",
    key: mailgunConfig.apiKey,
    url: mailgunConfig.url,
  });

  const fullName = `${data.firstName} ${data.lastName}`;
  const phoneLine = data.phone ? `Phone: ${data.phone}\n` : "";
  const phoneHtml = data.phone
    ? `<p><strong>Phone:</strong> <a href="tel:${escapeHtml(data.phone.replace(/[^+0-9]/g, ""))}">${escapeHtml(data.phone)}</a></p>`
    : "";

  const message = {
    from: mailgunConfig.from,
    to: [mailgunConfig.to],
    subject: `[metzium.com] ${data.enquiryType} - ${fullName}`,
    text: [
      `Name: ${fullName}`,
      `Email: ${data.email}`,
      `${phoneLine}Enquiry type: ${data.enquiryType}`,
      "",
      "Message:",
      data.message,
      "",
      "Reply to this email to answer the visitor directly.",
    ].join("\n"),
    html: `
<h2>New contact request via metzium.com</h2>
<p><strong>Name:</strong> ${escapeHtml(fullName)}</p>
<p><strong>Email:</strong> <a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a></p>
${phoneHtml}
<p><strong>Enquiry type:</strong> ${escapeHtml(data.enquiryType)}</p>
<h3>Message</h3>
<p>${escapeHtml(data.message).replace(/\n/g, "<br>")}</p>
<hr>
<p style="color:#666;font-size:12px">Reply to this email to answer the visitor directly.</p>
    `.trim(),
    "h:Reply-To": data.email,
  };

  await client.messages.create(mailgunConfig.domain, message);
}

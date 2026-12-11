import { HONEYCOMB_ORIGIN } from "@/lib/site-config";
import type { NextRequest } from "next/server";

interface ContactSubmissionPayload {
  formId?: number;
  unitTag?: string;
  recaptchaToken?: string;
  recaptchaError?: string;
  fields?: Record<string, string>;
}

interface Cf7Response {
  status?: string;
  message?: string;
  invalid_fields?: Array<{
    field?: string;
    message?: string;
  }>;
}

export async function POST(request: NextRequest) {
  let payload: ContactSubmissionPayload = {};
  try {
    payload = (await request.json()) as ContactSubmissionPayload;
  } catch {
    return Response.json(
      { ok: false, message: "Invalid submission payload." },
      { status: 400 }
    );
  }

  const formId =
    Number.isInteger(payload.formId) && Number(payload.formId) > 0
      ? Number(payload.formId)
      : 19327;
  const fields = payload.fields ?? {};
  const wpBase =
    process.env.WORDPRESS_API_URL?.trim().replace(/\/+$/, "") ||
    HONEYCOMB_ORIGIN;

  const formData = new FormData();
  formData.append("_wpcf7", String(formId));
  formData.append("_wpcf7_version", "6.2.6");
  formData.append("_wpcf7_locale", "en_US");
  formData.append(
    "_wpcf7_unit_tag",
    payload.unitTag || `wpcf7-f${formId}-o1`
  );
  formData.append("_wpcf7_container_post", "0");

  if (
    typeof payload.recaptchaToken === "string" &&
    payload.recaptchaToken.trim() !== ""
  ) {
    formData.append("_wpcf7_recaptcha_response", payload.recaptchaToken.trim());
  }

  for (const [key, value] of Object.entries(fields)) {
    if (typeof value !== "string") continue;
    // Do not submit empty string for radio groups (`btype`) so CF7 SWV enum check doesn't fail on unset selection.
    if (key === "btype" && value.trim() === "") continue;
    formData.append(key, value);
  }

  try {
    const wpResponse = await fetch(
      `${wpBase}/wp-json/contact-form-7/v1/contact-forms/${formId}/feedback`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          Referer: `${wpBase}/`,
          Origin: wpBase,
        },
        body: formData,
        signal: AbortSignal.timeout(10000),
      }
    );

    const rawBody = await wpResponse.text();
    let data: Cf7Response = {};
    try {
      data = JSON.parse(rawBody) as Cf7Response;
    } catch {
      console.error(
        `[/api/contact] Unexpected non-JSON response from WordPress (${wpResponse.status}):`,
        rawBody.slice(0, 300)
      );
      return Response.json(
        {
          ok: false,
          status: "upstream_error",
          message:
            "WordPress form service returned an invalid response. Please email vani@honeycombindia.net or call +91 90352 90915.",
        },
        { status: 502 }
      );
    }

    const isSuccess =
      data.status === "mail_sent" || data.status === "mail_sent_ok";

    const invalidFields: Record<string, string> = {};
    if (Array.isArray(data.invalid_fields)) {
      for (const item of data.invalid_fields) {
        if (item.field && item.message) {
          invalidFields[item.field] = item.message;
        }
      }
    }

    if (isSuccess) {
      return Response.json({
        ok: true,
        status: data.status,
        message:
          data.message || "Thank you for your message. It has been sent.",
      });
    }

    if (data.status === "spam") {
      console.error(
        `[/api/contact] WordPress CF7 rejected form ${formId} as spam.`,
        {
          hasRecaptchaToken: Boolean(payload.recaptchaToken?.trim()),
          recaptchaError: payload.recaptchaError,
          wpMessage: data.message,
        }
      );

      const devDiagnostic =
        process.env.NODE_ENV !== "production"
          ? payload.recaptchaError ||
            "WordPress Contact Form 7 reCAPTCHA v3 rejected this request as spam. Ensure this domain (e.g. localhost) is added in Google reCAPTCHA Admin Console for NEXT_PUBLIC_RECAPTCHA_SITE_KEY, or update the WordPress reCAPTCHA keys."
          : data.message ||
            "Spam protection check failed. Please refresh the page and try again, or email vani@honeycombindia.net.";

      return Response.json(
        {
          ok: false,
          status: "spam",
          message: devDiagnostic,
          invalidFields,
        },
        { status: 400 }
      );
    }

    if (data.status === "mail_failed") {
      console.error(
        `[/api/contact] WordPress CF7 mail_failed for form ${formId}:`,
        data.message
      );
      return Response.json(
        {
          ok: false,
          status: "mail_failed",
          message:
            data.message ||
            "Your form was submitted, but email delivery failed on the WordPress mail server.",
          invalidFields,
        },
        { status: 502 }
      );
    }

    return Response.json(
      {
        ok: false,
        status: data.status || "validation_failed",
        message:
          data.message ||
          "Unable to send message right now. Please check your details and try again.",
        invalidFields,
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("[/api/contact] Network error contacting WordPress:", error);
    return Response.json(
      {
        ok: false,
        message:
          "Unable to connect to the enquiry service. Please email vani@honeycombindia.net or call +91 90352 90915.",
      },
      { status: 502 }
    );
  }
}

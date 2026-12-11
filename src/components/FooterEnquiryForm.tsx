"use client";

import { useState, type FormEvent } from "react";
import { executeRecaptcha, preloadRecaptcha } from "@/lib/recaptcha";
import { SITE_FOOTER_CONFIG } from "@/lib/site-config";

interface FieldErrors {
  name?: string;
  mobile?: string;
  email?: string;
}

export function FooterEnquiryForm({ unitTag }: { unitTag: string }) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [requirements, setRequirements] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!name.trim()) {
      next.name = "Please fill out this field.";
    }
    const cleanMobile = mobile.replace(/\s+/g, "");
    if (!cleanMobile) {
      next.mobile = "Please fill out this field.";
    } else if (!/^[6-9][0-9]{9}$/.test(cleanMobile)) {
      next.mobile = "Please enter a valid 10-digit mobile number.";
    }
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      next.email = "Please fill out this field.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      next.email = "Please enter an email address.";
    }
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    setStatusMessage(null);

    if (Object.keys(validationErrors).length > 0) {
      setStatusMessage({
        type: "error",
        text: "One or more fields have an error. Please check and try again.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const recaptcha = await executeRecaptcha("contactform");
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: "footer",
          formId: SITE_FOOTER_CONFIG.footerFormId,
          unitTag,
          recaptchaToken: recaptcha.token,
          recaptchaError: recaptcha.error,
          fields: {
            "footer-name": name.trim(),
            "footer-mobile": mobile.replace(/\s+/g, ""),
            "footer-email": email.trim(),
            "footer-requirements": requirements.trim(),
          },
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        invalidFields?: Record<string, string>;
      };

      if (!res.ok || !data.ok) {
        if (data.invalidFields) {
          setErrors({
            name: data.invalidFields["footer-name"],
            mobile: data.invalidFields["footer-mobile"],
            email: data.invalidFields["footer-email"],
          });
        }
        setStatusMessage({
          type: "error",
          text:
            data.message ||
            "There was an error trying to send your message. Please try again later.",
        });
        return;
      }

      setStatusMessage({
        type: "success",
        text:
          data.message ||
          "Thank you for your message. It has been sent.",
      });
      setName("");
      setMobile("");
      setEmail("");
      setRequirements("");
      setErrors({});
    } catch {
      setStatusMessage({
        type: "error",
        text: "Unable to send your message right now. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="wpcf7" id={unitTag} lang="en-US" dir="ltr">
      <form
        onSubmit={handleSubmit}
        onFocusCapture={preloadRecaptcha}
        className={`wpcf7-form ${
          submitting
            ? "submitting"
            : statusMessage?.type === "success"
              ? "sent"
              : statusMessage?.type === "error"
                ? "invalid"
                : "init"
        }`}
        aria-label="Contact form"
        noValidate
      >
        <div className="Nes_form_footer">
          <div className="Nes_form_footer_input_group">
            <span className="wpcf7-form-control-wrap" data-name="footer-name">
              <input
                size={40}
                maxLength={400}
                className={`wpcf7-form-control wpcf7-text wpcf7-validates-as-required Nes_form_footer_control${
                  errors.name ? " wpcf7-not-valid" : ""
                }`}
                aria-required="true"
                aria-invalid={Boolean(errors.name)}
                placeholder="Name"
                type="text"
                name="footer-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
              />
              {errors.name && (
                <span className="wpcf7-not-valid-tip" aria-hidden="true">
                  {errors.name}
                </span>
              )}
            </span>
          </div>

          <div className="Nes_form_footer_input_group">
            <span className="wpcf7-form-control-wrap" data-name="footer-mobile">
              <input
                size={40}
                maxLength={10}
                minLength={10}
                className={`wpcf7-form-control wpcf7-tel wpcf7-validates-as-required wpcf7-text wpcf7-validates-as-tel Nes_form_footer_control${
                  errors.mobile ? " wpcf7-not-valid" : ""
                }`}
                aria-required="true"
                aria-invalid={Boolean(errors.mobile)}
                placeholder="Mobile number"
                type="tel"
                name="footer-mobile"
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value);
                  if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: undefined }));
                }}
              />
              {errors.mobile && (
                <span className="wpcf7-not-valid-tip" aria-hidden="true">
                  {errors.mobile}
                </span>
              )}
            </span>
          </div>

          <div className="Nes_form_footer_input_group">
            <span className="wpcf7-form-control-wrap" data-name="footer-email">
              <input
                size={40}
                maxLength={400}
                className={`wpcf7-form-control wpcf7-email wpcf7-validates-as-required wpcf7-text wpcf7-validates-as-email Nes_form_footer_control${
                  errors.email ? " wpcf7-not-valid" : ""
                }`}
                aria-required="true"
                aria-invalid={Boolean(errors.email)}
                placeholder="Email"
                type="email"
                name="footer-email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
              />
              {errors.email && (
                <span className="wpcf7-not-valid-tip" aria-hidden="true">
                  {errors.email}
                </span>
              )}
            </span>
          </div>

          <div className="Nes_form_footer_input_group">
            <span
              className="wpcf7-form-control-wrap"
              data-name="footer-requirements"
            >
              <textarea
                cols={40}
                rows={10}
                maxLength={1000}
                className="wpcf7-form-control wpcf7-textarea Nes_form_footer_control Nes_form_footer_textarea"
                aria-invalid="false"
                placeholder="Your Requirements"
                name="footer-requirements"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
              />
            </span>
          </div>

          <button
            className="wpcf7-form-control wpcf7-submit has-spinner Nes_form_footer_submit_btn"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "SENDING..." : "GET STARTED"}
          </button>

          {statusMessage && (
            <div
              className="wpcf7-response-output"
              role="status"
              aria-live="polite"
              style={{
                background: "#ffffff",
                border: `1px solid ${statusMessage.type === "success" ? "#198754" : "#dc3545"}`,
                borderRadius: "8px",
                color: statusMessage.type === "success" ? "#198754" : "#dc3545",
              }}
            >
              {statusMessage.text}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

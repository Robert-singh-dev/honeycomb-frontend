"use client";

import { useState, type FormEvent } from "react";
import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import { executeRecaptcha, preloadRecaptcha } from "@/lib/recaptcha";
import { SITE_FOOTER_CONFIG } from "@/lib/site-config";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/contact.css";

const BUSINESS_TYPES = [
  "Startup / Early-stage",
  "D2C / Consumer Brand",
  "Existing Business",
  "Product / Tech Company",
  "B2B / SaaS Company",
];

const SERVICES_OPTIONS = [
  "Brand Strategy & Positioning",
  "Brand Identity & Communication",
  "Graphic Design & Creative",
  "Sales & Marketing Collateral",
  "Web Design & Development",
  "UI / UX Design",
  "SEO & AI Search (AEO / GEO)",
  "Digital Marketing & Demand Generation",
  "Content & Campaign Strategy",
  "Corporate Films & Video",
  "Multiple Services / Not Sure Yet",
];

const BUDGET_OPTIONS = [
  "Below ₹1 Lakh",
  "₹1 Lakh – ₹2 Lakhs",
  "₹2 Lakhs – ₹3 Lakhs",
  "₹3 Lakhs – ₹5 Lakhs",
  "₹5 Lakhs and Above",
  "Not Sure Yet",
];

const TIMELINE_OPTIONS = [
  "Immediately",
  "Within 2–4 Weeks",
  "Within 1–2 Months",
  "Within 3 Months",
  "More Than 3 Months",
  "Just Exploring",
];

const SOURCE_OPTIONS = [
  "Google Search",
  "LinkedIn",
  "Instagram / Social Media",
  "Referral",
  "Existing Client / Partner",
  "Industry Event",
  "Other",
];

export default function ContactSection(data: BaseSectionData) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [btype, setBtype] = useState("");
  const [svc, setSvc] = useState("");
  const [budget, setBudget] = useState("");
  const [time, setTime] = useState("");
  const [src, setSrc] = useState("");
  const [msg, setMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const sectionId = sanitizeSectionId(data.section_id, "top");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow, "Contact Us");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const heading = cleanText(data.heading, "Let’s Power Your MarCom Success");
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h1");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const description = cleanText(
    data.description,
    "Tell us where you are, what you’re trying to achieve, and what you have in mind. We’ll take it from there."
  );
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);

  const teamImage = resolveSectionImage(
    data.team_image,
    "/assets/images/bf7de2f24963907e578b58919362a272.webp",
    cleanText(
      data.team_image_alt,
      "Three Honeycomb team members smiling as they look at a laptop together"
    )
  );

  function clearFieldError(field: string) {
    if (!errors[field]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateForm(): Record<string, string> {
    const next: Record<string, string> = {};
    if (!name.trim()) next["your-name"] = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    let digits = phone.replace(/\D+/g, "");
    if (digits.length === 12 && digits.startsWith("91")) {
      digits = digits.slice(2);
    }
    if (!/^[6-9][0-9]{9}$/.test(digits)) {
      next.phone = "Please enter a valid Indian mobile number.";
    }
    if (!company.trim()) next.company = "Please enter your company name.";
    if (!btype) next.btype = "Please select one option.";
    if (!svc) next.svc = "Please select a service.";
    if (!budget) next.budget = "Please select a budget range.";
    if (!time) next.time = "Please select a timeline.";
    if (!src) next.src = "Please select an option.";
    if (!msg.trim()) next.msg = "Please add a short message.";
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valErrors = validateForm();
    setErrors(valErrors);
    setStatusMessage(null);

    if (Object.keys(valErrors).length > 0) {
      setStatusMessage({
        type: "error",
        text: "One or more fields have an error. Please check and try again.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const recaptcha = await executeRecaptcha("contactform");
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: "contact",
          formId: SITE_FOOTER_CONFIG.contactFormId,
          unitTag: "wpcf7-f19326-o1",
          recaptchaToken: recaptcha.token,
          recaptchaError: recaptcha.error,
          fields: {
            "your-name": name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            company: company.trim(),
            btype,
            svc,
            budget,
            time,
            src,
            msg: msg.trim(),
          },
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        invalidFields?: Record<string, string>;
      };

      if (!response.ok || !payload.ok) {
        if (payload.invalidFields) {
          setErrors(payload.invalidFields);
        }
        setStatusMessage({
          type: "error",
          text:
            payload.message ||
            "There was an error trying to send your message. Please try again later.",
        });
        return;
      }

      setStatusMessage({
        type: "success",
        text:
          payload.message ||
          "Thank you for your message. It has been sent.",
      });
      setName("");
      setEmail("");
      setPhone("");
      setCompany("");
      setBtype("");
      setSvc("");
      setBudget("");
      setTime("");
      setSrc("");
      setMsg("");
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
    <section
      id={sectionId}
      className="ctx"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap ctx-in">
        <div className="ctx-intro">
          {eyebrow && (
            <p
              className="dch-eb pop"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          <DynamicHeading tag={resolvedHeadingTag}
            className="ctx-h1 pop"
            style={{
              animationDelay: ".06s",
              ...(headingColor ? { color: headingColor } : {}),
            }}
          >
            {heading}
          </DynamicHeading>
          {description && (
            <p
              className="ctx-s pop"
              style={{
                animationDelay: ".14s",
                ...(descriptionColor ? { color: descriptionColor } : {}),
              }}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}

          <div className="ct-art">
            <i className="sq s5" aria-hidden="true" />
            <i className="pn a" aria-hidden="true" />
            <i className="pn b" aria-hidden="true" />
            {teamImage && (
              <img className="ppl" src={teamImage.url} alt={teamImage.alt} />
            )}
            <i className="sq s1" aria-hidden="true" />
            <i className="sq s2" aria-hidden="true" />
            <i className="sq s3" aria-hidden="true" />
            <i className="sq s4" aria-hidden="true" />
            <i className="o1" aria-hidden="true" />
            <i className="o2" aria-hidden="true" />
          </div>
        </div>

        <div className="ct-card" id="enquiry">
          <div className="wpcf7" id="wpcf7-f19326-o1" lang="en-US" dir="ltr">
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
              <div className="ct-form-grid">
                <div className="ct-f" id="f-name">
                  <label className="ct-l">
                    Name <i>*</i>
                  </label>
                  <span className="wpcf7-form-control-wrap" data-name="your-name">
                    <input
                      size={40}
                      maxLength={400}
                      className={`wpcf7-form-control wpcf7-text wpcf7-validates-as-required ct-ctl${
                        errors["your-name"] ? " wpcf7-not-valid" : ""
                      }`}
                      autoComplete="name"
                      aria-required="true"
                      placeholder="Your full name"
                      type="text"
                      name="your-name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearFieldError("your-name");
                      }}
                    />
                    {errors["your-name"] && (
                      <span className="wpcf7-not-valid-tip">
                        {errors["your-name"]}
                      </span>
                    )}
                  </span>
                </div>

                <div className="ct-f" id="f-email">
                  <label className="ct-l">
                    Email Address <i>*</i>
                  </label>
                  <span className="wpcf7-form-control-wrap" data-name="email">
                    <input
                      size={40}
                      maxLength={400}
                      className={`wpcf7-form-control wpcf7-email wpcf7-validates-as-required ct-ctl${
                        errors.email ? " wpcf7-not-valid" : ""
                      }`}
                      autoComplete="email"
                      aria-required="true"
                      placeholder="Your work email address"
                      type="email"
                      name="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError("email");
                      }}
                    />
                    {errors.email && (
                      <span className="wpcf7-not-valid-tip">{errors.email}</span>
                    )}
                  </span>
                </div>

                <div className="ct-f" id="f-phone">
                  <label className="ct-l">
                    Contact Number <i>*</i>
                  </label>
                  <span className="wpcf7-form-control-wrap" data-name="phone">
                    <input
                      size={40}
                      maxLength={400}
                      className={`wpcf7-form-control wpcf7-tel wpcf7-validates-as-required ct-ctl${
                        errors.phone ? " wpcf7-not-valid" : ""
                      }`}
                      autoComplete="tel"
                      aria-required="true"
                      placeholder="+91 XXXXX XXXXX"
                      type="tel"
                      name="phone"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearFieldError("phone");
                      }}
                    />
                    {errors.phone && (
                      <span className="wpcf7-not-valid-tip">{errors.phone}</span>
                    )}
                  </span>
                </div>

                <div className="ct-f" id="f-company">
                  <label className="ct-l">
                    Company Name <i>*</i>
                  </label>
                  <span className="wpcf7-form-control-wrap" data-name="company">
                    <input
                      size={40}
                      maxLength={400}
                      className={`wpcf7-form-control wpcf7-text wpcf7-validates-as-required ct-ctl${
                        errors.company ? " wpcf7-not-valid" : ""
                      }`}
                      autoComplete="organization"
                      aria-required="true"
                      placeholder="Your company or brand name"
                      type="text"
                      name="company"
                      value={company}
                      onChange={(e) => {
                        setCompany(e.target.value);
                        clearFieldError("company");
                      }}
                    />
                    {errors.company && (
                      <span className="wpcf7-not-valid-tip">
                        {errors.company}
                      </span>
                    )}
                  </span>
                </div>

                <div className="ct-rule" />

                <fieldset className="ct-fs" id="ct-btype">
                  <legend className="ct-l">
                    This is for a <i>*</i>
                  </legend>
                  <div className="ct-tiles">
                    <span className="wpcf7-form-control-wrap" data-name="btype">
                      <span className="wpcf7-form-control wpcf7-radio ct-radio-list">
                        {BUSINESS_TYPES.map((label, idx) => (
                          <span
                            key={label}
                            className={`wpcf7-list-item${
                              idx === 0
                                ? " first"
                                : idx === BUSINESS_TYPES.length - 1
                                  ? " last"
                                  : ""
                            }`}
                          >
                            <label className={btype === label ? "on" : undefined}>
                              <input
                                type="radio"
                                name="btype"
                                value={label}
                                checked={btype === label}
                                onChange={() => {
                                  setBtype(label);
                                  clearFieldError("btype");
                                }}
                              />
                              <span className="wpcf7-list-item-label">
                                {label}
                              </span>
                            </label>
                          </span>
                        ))}
                      </span>
                      {errors.btype && (
                        <span className="wpcf7-not-valid-tip">
                          {errors.btype}
                        </span>
                      )}
                    </span>
                  </div>
                </fieldset>

                <div className="ct-f full" id="f-svc">
                  <label className="ct-l">
                    Choose a service <i>*</i>
                  </label>
                  <span className="wpcf7-form-control-wrap" data-name="svc">
                    <select
                      className={`wpcf7-form-control wpcf7-select ct-ctl${
                        !svc ? " emp" : ""
                      }${errors.svc ? " wpcf7-not-valid" : ""}`}
                      name="svc"
                      value={svc}
                      onChange={(e) => {
                        setSvc(e.target.value);
                        clearFieldError("svc");
                      }}
                    >
                      <option value="">Select a service</option>
                      {SERVICES_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.svc && (
                      <span className="wpcf7-not-valid-tip">{errors.svc}</span>
                    )}
                  </span>
                </div>

                <div className="ct-f pr" id="f-budget">
                  <label className="ct-l">
                    What is your estimated project budget? <i>*</i>
                  </label>
                  <span className="wpcf7-form-control-wrap" data-name="budget">
                    <select
                      className={`wpcf7-form-control wpcf7-select ct-ctl${
                        !budget ? " emp" : ""
                      }${errors.budget ? " wpcf7-not-valid" : ""}`}
                      name="budget"
                      value={budget}
                      onChange={(e) => {
                        setBudget(e.target.value);
                        clearFieldError("budget");
                      }}
                    >
                      <option value="">Select a budget range</option>
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.budget && (
                      <span className="wpcf7-not-valid-tip">
                        {errors.budget}
                      </span>
                    )}
                  </span>
                </div>

                <div className="ct-f pr" id="f-time">
                  <label className="ct-l">
                    Project Timeline <i>*</i>
                  </label>
                  <span className="wpcf7-form-control-wrap" data-name="time">
                    <select
                      className={`wpcf7-form-control wpcf7-select ct-ctl${
                        !time ? " emp" : ""
                      }${errors.time ? " wpcf7-not-valid" : ""}`}
                      name="time"
                      value={time}
                      onChange={(e) => {
                        setTime(e.target.value);
                        clearFieldError("time");
                      }}
                    >
                      <option value="">Select a timeline</option>
                      {TIMELINE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.time && (
                      <span className="wpcf7-not-valid-tip">{errors.time}</span>
                    )}
                  </span>
                </div>

                <div className="ct-f full" id="f-src">
                  <label className="ct-l">
                    How did you hear about us? <i>*</i>
                  </label>
                  <span className="wpcf7-form-control-wrap" data-name="src">
                    <select
                      className={`wpcf7-form-control wpcf7-select ct-ctl${
                        !src ? " emp" : ""
                      }${errors.src ? " wpcf7-not-valid" : ""}`}
                      name="src"
                      value={src}
                      onChange={(e) => {
                        setSrc(e.target.value);
                        clearFieldError("src");
                      }}
                    >
                      <option value="">Select an option</option>
                      {SOURCE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.src && (
                      <span className="wpcf7-not-valid-tip">{errors.src}</span>
                    )}
                  </span>
                </div>

                <div className="ct-f full" id="f-msg">
                  <label className="ct-l">
                    Your message <i>*</i>
                  </label>
                  <span className="wpcf7-form-control-wrap" data-name="msg">
                    <textarea
                      cols={40}
                      rows={3}
                      maxLength={2000}
                      className={`wpcf7-form-control wpcf7-textarea ct-ctl${
                        errors.msg ? " wpcf7-not-valid" : ""
                      }`}
                      placeholder="Tell us a little about your business, what you’re looking to achieve, or the challenge you’re trying to solve."
                      name="msg"
                      value={msg}
                      onChange={(e) => {
                        setMsg(e.target.value);
                        clearFieldError("msg");
                      }}
                    />
                    {errors.msg && (
                      <span className="wpcf7-not-valid-tip">{errors.msg}</span>
                    )}
                  </span>
                </div>

                <div className="ct-go">
                  <button
                    className="wpcf7-form-control wpcf7-submit has-spinner btn ct-send"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? "SENDING..." : "GET STARTED"}
                  </button>
                </div>
              </div>

              {statusMessage && (
                <div
                  className="wpcf7-response-output"
                  role="status"
                  aria-live="polite"
                  style={{
                    background: "#ffffff",
                    border: `1px solid ${statusMessage.type === "success" ? "#198754" : "#dc3545"}`,
                    borderRadius: "8px",
                    color:
                      statusMessage.type === "success" ? "#198754" : "#dc3545",
                  }}
                >
                  {statusMessage.text}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

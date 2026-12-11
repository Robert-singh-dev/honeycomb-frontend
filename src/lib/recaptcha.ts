import { SITE_FOOTER_CONFIG } from "@/lib/site-config";

export interface RecaptchaExecuteResult {
  token: string;
  error?: string;
}

interface GrecaptchaApi {
  ready?: (callback: () => void) => void;
  execute?: (
    siteKey: string,
    options: { action: string }
  ) => Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: GrecaptchaApi;
  }
}

let scriptLoadPromise: Promise<boolean> | null = null;

export function getRecaptchaSiteKey(): string {
  const configured = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (configured !== undefined) {
    return configured.trim();
  }
  return SITE_FOOTER_CONFIG.recaptchaSiteKey;
}

function loadRecaptchaScript(siteKey: string): Promise<boolean> {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }
  if (
    typeof window.grecaptcha?.ready === "function" &&
    typeof window.grecaptcha?.execute === "function"
  ) {
    return Promise.resolve(true);
  }
  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-hc-recaptcha="true"]'
    );
    if (existing) {
      if (typeof window.grecaptcha?.ready === "function") {
        resolve(true);
        return;
      }
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
    script.async = true;
    script.defer = true;
    script.dataset.hcRecaptcha = "true";
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptLoadPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

export function preloadRecaptcha(): void {
  const siteKey = getRecaptchaSiteKey();
  if (siteKey) {
    void loadRecaptchaScript(siteKey);
  }
}

/**
 * Generates a Google reCAPTCHA v3 token compatible with WordPress Contact Form 7
 * when NEXT_PUBLIC_RECAPTCHA_SITE_KEY (or configured site key) is non-empty.
 * Never throws so /api/contact can always return an explicit status.
 */
export async function executeRecaptcha(
  action = "contactform"
): Promise<RecaptchaExecuteResult> {
  const siteKey = getRecaptchaSiteKey();
  if (!siteKey) {
    return { token: "" };
  }

  try {
    const loaded = await Promise.race([
      loadRecaptchaScript(siteKey),
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 6000)),
    ]);

    if (!loaded || typeof window.grecaptcha?.ready !== "function") {
      return {
        token: "",
        error: "Unable to load Google reCAPTCHA script.",
      };
    }

    const token = await Promise.race([
      new Promise<string>((resolve) => {
        window.grecaptcha?.ready?.(() => {
          const executePromise = window.grecaptcha?.execute?.(siteKey, {
            action,
          });
          if (!executePromise) {
            resolve("");
            return;
          }
          executePromise
            .then((value) => resolve(value || ""))
            .catch(() => resolve(""));
        });
      }),
      new Promise<string>((resolve) => setTimeout(() => resolve(""), 6000)),
    ]);

    if (!token) {
      return {
        token: "",
        error:
          "Google reCAPTCHA could not issue a token for this hostname. Ensure this domain (or localhost) is allowlisted in Google reCAPTCHA Admin.",
      };
    }

    return { token };
  } catch {
    return {
      token: "",
      error: "Google reCAPTCHA execution failed.",
    };
  }
}

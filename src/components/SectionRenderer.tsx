import { createElement, Fragment, type CSSProperties } from "react";
import { getSectionComponent } from "@/lib/section-registry";
import type { PageSection, SpacingGroup } from "@/types/sections";

const SPACING_VAR_MAP = {
  margin_top_desktop: "--acf-mt-d",
  margin_bottom_desktop: "--acf-mb-d",
  padding_top_desktop: "--acf-pt-d",
  padding_bottom_desktop: "--acf-pb-d",
  margin_top_mobile: "--acf-mt-m",
  margin_bottom_mobile: "--acf-mb-m",
  padding_top_mobile: "--acf-pt-m",
  padding_bottom_mobile: "--acf-pb-m",
} as const;

function isSectionHidden(section: PageSection): boolean {
  return (
    section.acf_fc_layout_disabled === true ||
    section.acf_fc_layout_disabled === 1 ||
    section.layout_hidden === true ||
    section.layout_hidden === 1 ||
    section.layout_hidden === "1"
  );
}

function formatSpacingValue(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null;
  }

  const trimmed = String(value).trim();
  if (!trimmed) {
    return null;
  }

  return /^-?\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed;
}

function getSpacingField(
  section: PageSection,
  key: keyof SpacingGroup
): unknown {
  if (section.spacing_group && section.spacing_group[key] !== undefined) {
    return section.spacing_group[key];
  }
  return section[key];
}

function buildWrapperProps(section: PageSection): {
  className: string;
  style?: CSSProperties;
} | null {
  const styleVars: Record<string, string> = {};

  const spacingDisabled =
    section.spacing_enabled === false || section.spacing_enabled === 0;

  if (!spacingDisabled) {
    for (const [fieldKey, cssVar] of Object.entries(SPACING_VAR_MAP)) {
      const formatted = formatSpacingValue(
        getSpacingField(section, fieldKey as keyof SpacingGroup)
      );
      if (formatted) {
        styleVars[cssVar] = formatted;
      }
    }
  }

  const rawClasses = getSpacingField(section, "section_classes");
  const safeClasses = typeof rawClasses === "string" ? rawClasses.trim() : "";

  const hasSpacingVars = Object.keys(styleVars).length > 0;
  if (!hasSpacingVars && !safeClasses) {
    return null;
  }

  return {
    className: ["acf-flex-section", safeClasses].filter(Boolean).join(" "),
    style: hasSpacingVars ? (styleVars as CSSProperties) : undefined,
  };
}

export default function SectionRenderer({
  sections,
}: {
  sections: PageSection[];
}) {
  if (!Array.isArray(sections) || sections.length === 0) {
    return null;
  }

  return (
    <>
      {sections.map((section, index) => {
        if (!section?.acf_fc_layout || isSectionHidden(section)) {
          return null;
        }

        const Component = getSectionComponent(section.acf_fc_layout);

        if (!Component) {
          if (process.env.NODE_ENV === "development") {
            return (
              <div
                key={`unknown-${section.acf_fc_layout}-${index}`}
                className="container my-4"
              >
                <div
                  role="alert"
                  style={{
                    borderRadius: "12px",
                    border: "1px solid #f59e0b",
                    backgroundColor: "#fffbeb",
                    padding: "16px 20px",
                    color: "#78350f",
                    fontSize: "0.9rem",
                  }}
                >
                  <p style={{ margin: 0, fontWeight: 600 }}>
                    Unregistered ACF layout:{" "}
                    <code>{section.acf_fc_layout}</code>
                  </p>
                  <p style={{ margin: "6px 0 0" }}>
                    Create a React component in{" "}
                    <code>src/components/sections/</code> and register it in{" "}
                    <code>src/lib/section-registry.ts</code>.
                  </p>
                </div>
              </div>
            );
          }

          console.warn(
            `Unknown ACF Flexible Content layout: "${section.acf_fc_layout}"`
          );
          return null;
        }

        const rendered = createElement(Component, section);
        const wrapperProps = buildWrapperProps(section);

        if (wrapperProps) {
          return (
            <div
              key={`${section.acf_fc_layout}-${index}`}
              className={wrapperProps.className}
              style={wrapperProps.style}
            >
              {rendered}
            </div>
          );
        }

        return (
          <Fragment key={`${section.acf_fc_layout}-${index}`}>
            {rendered}
          </Fragment>
        );
      })}
    </>
  );
}

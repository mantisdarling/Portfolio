import { ImageResponse } from "next/og";

interface OgCardOptions {
  badge: string;
  title: string;
  subtitle: string;
  accent?: string;
}

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

/**
 * Generates a high-contrast dark-mode 1200x630 social preview card
 * with category badge, page title, subtitle, and mantisdarling.in branding.
 */
export function renderOgCard({
  badge,
  title,
  subtitle,
  accent = "#dc2f02",
}: OgCardOptions): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0d0d0d",
          color: "#ffffff",
          padding: "64px 72px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          backgroundImage:
            "radial-gradient(circle at 88% 18%, rgba(255,255,255,0.08) 0%, transparent 42%)",
        }}
      >
        {/* Top bar: Category badge + mantisdarling.in */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              borderRadius: "9999px",
              border: "1px solid rgba(255,255,255,0.18)",
              backgroundColor: "rgba(255,255,255,0.06)",
              padding: "10px 20px",
              fontSize: "20px",
              fontWeight: 500,
              letterSpacing: "0.06em",
              color: "#f5f5f2",
            }}
          >
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "9999px",
                backgroundColor: accent,
              }}
            />
            <span>{badge}</span>
          </div>

          <span
            style={{
              fontSize: "22px",
              fontWeight: 500,
              color: "#8a8a85",
              letterSpacing: "-0.01em",
            }}
          >
            mantisdarling.in
          </span>
        </div>

        {/* Center: High-contrast Title + Subtitle */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              fontSize: title.length > 36 ? "56px" : "70px",
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#a8a8a2",
              maxWidth: "860px",
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom bar: Identity + subtle accent rule */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#8a8a85",
          }}
        >
          <span>Harshit (Mantis Dave) K</span>
          <span style={{ color: "#ffffff", fontWeight: 500 }}>
            Empirical Researcher &amp; Systems Builder
          </span>
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}

import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

/** Default share card for every page (built-in font only; no network fetches). */
export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "linear-gradient(135deg, #063231 0%, #0d4b49 100%)",
        color: "#ffffff",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 28,
          letterSpacing: 4,
          textTransform: "uppercase",
          color: "#b3c7c6",
        }}
      >
        MyCPA OnCall
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700 }}>
          {SITE_NAME}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 34,
            lineHeight: 1.35,
            maxWidth: 940,
            color: "#e3eae7",
          }}
        >
          Assessed, trained and approved bookkeeping professionals for your
          business.
        </div>
      </div>
      <div
        style={{
          display: "flex",
          width: 160,
          height: 8,
          borderRadius: 4,
          background: "#f5c451",
        }}
      />
    </div>,
    size,
  );
}

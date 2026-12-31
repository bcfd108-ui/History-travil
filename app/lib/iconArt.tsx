import { ImageResponse } from "next/og";

// App icons, rendered at runtime from the site's own wordmark treatment:
// the header sets "On Old Ground" in cream capitals on charcoal with an
// amber rule beneath (app/globals.css), and these icons reproduce exactly
// that — no separate logo artwork exists or is invented. Served as PNG
// through the /icons/* routes, app/icon.tsx and app/apple-icon.tsx.
export function renderIcon(size: number, maskable = false) {
  const fontSize = size * (maskable ? 0.105 : 0.128);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#24272c",
          padding: maskable ? size * 0.16 : size * 0.07,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            color: "#ece5d3",
            fontSize,
            fontWeight: 700,
            letterSpacing: "0.14em",
            lineHeight: 1.3,
          }}
        >
          <span>ON OLD</span>
          <span>GROUND</span>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: size * 0.055,
            width: "58%",
            height: Math.max(3, Math.round(size * 0.016)),
            backgroundColor: "#d99a26",
          }}
        />
      </div>
    ),
    { width: size, height: size }
  );
}

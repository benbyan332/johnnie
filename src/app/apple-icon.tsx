import { ImageResponse } from "next/og";

// Home-screen icon for iPhones and iPads; same monogram as the browser-tab icon (icon.svg).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0F2C22", padding: 16 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "4px solid #C8A24E",
            color: "#E2C77E",
            fontSize: 58,
            letterSpacing: 3,
            fontFamily: "serif",
          }}
        >
          JLW
        </div>
      </div>
    ),
    size,
  );
}

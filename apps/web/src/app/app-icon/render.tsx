import { ImageResponse } from "next/og";
import { OgMark } from "@/lib/og";

/** Home-screen icon for the web app manifest. The mark sits in the maskable safe zone. */
export function appIcon(size: number) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#FBFAF7",
      }}
    >
      <OgMark size={Math.round(size * 0.6)} />
    </div>,
    { width: size, height: size },
  );
}

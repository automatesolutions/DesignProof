import { ImageResponse } from "next/og";
import { OgCard, ogFonts, ogSize } from "@/lib/og";

export const alt = "DesignProof: design each product against the standards it must meet";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <OgCard
      title="Design against the standards it must meet."
      subtitle="Design review, parts approval and an evaluation plan, tied to each product's standards."
    />,
    { ...size, fonts: await ogFonts() },
  );
}

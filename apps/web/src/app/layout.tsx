import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import { themeInitScript } from "@/lib/theme";
import { DevTools } from "@/components/dev/dev-tools";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "DesignProof: standards-led hardware design review and parts approval",
    template: "%s · DesignProof",
  },
  description:
    "Design each product against the standards it must meet: design review, parts approval and evaluation planning, tied to the product's safety and environmental standards. Assistive, not a certification body.",
  applicationName: "DesignProof",
  appleWebApp: { capable: true, title: "DesignProof", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#FBFAF7",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        {process.env.NODE_ENV === "development" ? <DevTools /> : null}
      </body>
    </html>
  );
}

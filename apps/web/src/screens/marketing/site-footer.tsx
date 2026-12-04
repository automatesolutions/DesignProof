import Link from "next/link";
import { DesignProofLogo } from "@designproof/ui/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/#why", label: "Why DesignProof" },
      { href: "/#standards", label: "Standards map" },
      { href: "/#review", label: "Review and approval" },
      { href: "/#evaluations", label: "Evaluation plan" },
      { href: "/#design", label: "Hardware design" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "Workspace",
    links: [
      { href: "/app", label: "Sign in" },
      { href: "/app", label: "Start free" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline bg-canvas">
      <div className="mx-auto grid max-w-content gap-12 px-6 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:px-12">
        <div className="grid content-start gap-4">
          <DesignProofLogo />
          <p className="max-w-[34ch] text-body-sm text-ink-muted">
            Standards-led hardware design review, parts approval and evaluation planning. Assistive:
            verify every clause against the official text.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="grid content-start gap-3">
            <h2 className="font-sans text-label text-ink">{column.title}</h2>
            <ul className="grid gap-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-body-sm text-ink-muted hover:text-ink hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="grid content-start gap-3">
          <h2 className="font-sans text-label text-ink">Works with</h2>
          <ul className="grid gap-2 text-body-sm text-ink-muted">
            <li>CSV, XLSX and XLS parts lists</li>
            <li>Altium, KiCad, OrCAD exports</li>
            <li>Electronic, mechanical, miscellaneous parts</li>
          </ul>
        </div>
        <div className="grid content-start gap-3">
          <h2 className="font-sans text-label text-ink">Install on your phone</h2>
          <ul className="grid gap-2 text-body-sm text-ink-muted">
            <li>iPhone: open this site in Safari, tap Share, then Add to Home Screen.</li>
            <li>Android: open it in Chrome, tap the menu, then Install app.</li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-4 border-t border-hairline px-6 py-6 lg:px-12">
        <p className="text-caption font-medium text-ink-subtle">
          © 2026 DesignProof. Altium, KiCad, OrCAD and Onshape are trademarks of their owners.
        </p>
        <ThemeToggle />
      </div>
    </footer>
  );
}

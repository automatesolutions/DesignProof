"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@designproof/ui/components/avatar";
import { IconButton } from "@designproof/ui/components/button";
import { Icon, type IconName } from "@designproof/ui/components/icon";
import { DesignProofMark } from "@designproof/ui/components/logo";
import { cn } from "@designproof/ui/lib/cn";
import { ThemeToggle } from "@/components/theme-toggle";
import { currentUser, workspace } from "@/fixtures/dashboard";
import { demoProject, demoProjectId } from "@/fixtures/projects/power-board";
import { updateWorkspace, useCurrentProjectId, useWorkspace } from "@/lib/projects/store";
import { setCurrentProject } from "@/lib/projects/workspace";
import { CommandPalette } from "./command-palette";

export type AppSection =
  | "dashboard"
  | "projects"
  | "overview"
  | "standards"
  | "review"
  | "design"
  | "parts"
  | "evaluations"
  | "settings";

type NavItem = { id: AppSection; label: string; icon: IconName; href: string };

const workspaceNav: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: "layout-dashboard", href: "/app" },
  { id: "projects", label: "Projects", icon: "folder-kanban", href: "/app/projects" },
];

/** The current project's sections. Design is one gated run, so it stays a workspace route. */
export function projectNav(projectId: string): NavItem[] {
  const base = `/app/projects/${encodeURIComponent(projectId)}`;
  return [
    { id: "overview", label: "Overview", icon: "folder-open", href: base },
    { id: "standards", label: "Standards", icon: "scale", href: `${base}/standards` },
    { id: "review", label: "Review", icon: "scan-search", href: `${base}/review` },
    { id: "design", label: "Design", icon: "circuit-board", href: "/app/design" },
    { id: "parts", label: "Parts", icon: "git-compare", href: `${base}/parts` },
    { id: "evaluations", label: "Evaluations", icon: "flask-conical", href: `${base}/evaluations` },
  ];
}

const secondaryNav: NavItem[] = [
  { id: "settings", label: "Settings", icon: "settings", href: "/app/settings" },
];

const sectionLabel: Record<AppSection, string> = {
  dashboard: "Dashboard",
  projects: "Projects",
  overview: "Project overview",
  standards: "Standards",
  review: "Design review",
  design: "Design",
  parts: "Parts",
  evaluations: "Evaluations",
  settings: "Settings",
};

export function sectionFromPath(pathname: string): AppSection {
  const parts = pathname.split("/");
  const first = parts[2];
  if (first === "projects") {
    if (parts.length <= 3 || !parts[3]) return "projects";
    const sub = parts[4];
    if (sub === "standards" || sub === "review" || sub === "parts" || sub === "evaluations") {
      return sub;
    }
    return "overview";
  }
  if (first === "parts" || first === "design" || first === "settings") return first;
  return "dashboard";
}

export function AppShell({
  current: currentProp,
  title: titleProp,
  children,
  paletteOpen: paletteOpenProp = false,
  notice,
}: {
  notice?: string;
  /** Defaults to the section in the URL. */
  current?: AppSection;
  title?: string;
  children: React.ReactNode;
  /** Opens the palette on first render, for artboards. */
  paletteOpen?: boolean;
}) {
  const pathname = usePathname();
  const current = currentProp ?? sectionFromPath(pathname);
  const title = titleProp ?? sectionLabel[current];
  const projectId = useCurrentProjectId() ?? demoProjectId;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(paletteOpenProp);
  const drawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    if (drawerOpen && !drawer.open) drawer.showModal();
    else if (!drawerOpen && drawer.open) drawer.close();
  }, [drawerOpen]);

  return (
    <div className="min-h-dvh bg-canvas text-ink lg:grid lg:grid-cols-[248px_minmax(0,1fr)] print:block">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-label text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh border-r border-hairline bg-surface lg:block print:hidden">
        <Sidebar current={current} projectId={projectId} />
      </aside>

      <dialog
        ref={drawerRef}
        aria-label="Navigation"
        onClose={() => setDrawerOpen(false)}
        onClick={(event) => {
          if (event.target === drawerRef.current) setDrawerOpen(false);
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-[min(280px,85vw)] bg-surface p-0 text-ink shadow-dialog backdrop:bg-scrim lg:hidden"
      >
        <div className="flex justify-end px-2 pt-2">
          <IconButton
            icon="x"
            label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className="size-11"
          />
        </div>
        <Sidebar current={current} projectId={projectId} onNavigate={() => setDrawerOpen(false)} />
      </dialog>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-hairline bg-canvas px-4 lg:px-6 print:hidden">
          <IconButton
            icon="panel-left"
            label="Open navigation"
            onClick={() => setDrawerOpen(true)}
            className="-ml-1 size-11 lg:hidden"
          />
          <p className="truncate text-label text-ink">{title}</p>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-keyshortcuts="Control+K Meta+K"
            className="ml-auto flex h-9 items-center gap-2 rounded-md bg-raised px-3 text-ui text-ink-subtle shadow-[inset_0_0_0_1px_var(--color-hairline-strong)] transition-colors duration-120 hover:text-ink max-sm:size-11 max-sm:justify-center max-sm:px-0 sm:w-64"
          >
            <Icon name="search" />
            <span className="max-sm:sr-only">Jump to</span>
            <kbd className="ml-auto rounded-xs bg-surface px-1.5 font-mono text-micro max-sm:hidden">
              Ctrl K
            </kbd>
          </button>

          <IconButton icon="bell" label="Notifications" className="max-sm:size-11" />
          <ThemeToggle className="max-md:hidden" />
          <button
            type="button"
            className="rounded-pill"
            aria-label={`Account: ${currentUser.name}`}
          >
            <Avatar name={currentUser.name} size="sm" />
          </button>
        </header>

        {notice ? (
          <p className="flex items-center gap-2 border-b border-hairline bg-surface px-4 py-2 text-caption font-medium text-ink-muted lg:px-6 print:hidden">
            <Icon name="help-circle" className="size-3.5" />
            {notice}
          </p>
        ) : null}

        <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
          {children}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projectId={projectId}
      />
    </div>
  );
}

function Sidebar({
  current,
  projectId,
  onNavigate,
}: {
  current: AppSection;
  projectId: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto px-3 py-3">
      <button
        type="button"
        className="flex h-11 shrink-0 items-center gap-2.5 rounded-md px-2 text-left hover:bg-raised"
        aria-label={`Workspace: ${workspace.name}. Switch workspace`}
      >
        <DesignProofMark className="size-7 text-ink" />
        <span className="grid min-w-0 flex-1">
          <span className="truncate text-label">{workspace.name}</span>
          <span className="text-caption font-medium text-ink-subtle">{workspace.plan} plan</span>
        </span>
        <Icon name="chevrons-up-down" className="text-ink-subtle" />
      </button>

      <nav aria-label="Workspace" className="grid gap-0.5">
        {workspaceNav.map((item) => (
          <NavLink key={item.id} {...item} active={current === item.id} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="grid gap-2">
        <ProjectSwitcher projectId={projectId} current={current} onNavigate={onNavigate} />
        <nav aria-label="Project" className="grid gap-0.5">
          {projectNav(projectId).map((item) => (
            <NavLink key={item.id} {...item} active={current === item.id} onNavigate={onNavigate} />
          ))}
        </nav>
      </div>

      <nav aria-label="Account" className="mt-auto grid gap-0.5">
        {secondaryNav.map((item) => (
          <NavLink key={item.id} {...item} active={current === item.id} onNavigate={onNavigate} />
        ))}
      </nav>
    </div>
  );
}

/** Switches the current project and keeps the section you are in. */
function ProjectSwitcher({
  projectId,
  current,
  onNavigate,
}: {
  projectId: string;
  current: AppSection;
  onNavigate?: () => void;
}) {
  const ws = useWorkspace();
  const router = useRouter();
  const projects = ws?.projects ?? [demoProject];
  const selectId = useId();

  function onChange(next: string) {
    updateWorkspace((w) => setCurrentProject(w, next));
    const target = projectNav(next).find((item) => item.id === current);
    // Workspace routes (Dashboard, Design, Settings) stay where they are.
    if (target && target.id !== "design") router.push(target.href);
    else if (current === "projects") router.push(projectNav(next)[0]!.href);
    onNavigate?.();
  }

  return (
    <div className="grid gap-1 px-1">
      <label htmlFor={selectId} className="px-1 text-caption text-ink-subtle">
        Current project
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={projectId}
          disabled={!ws}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-full appearance-none truncate rounded-md bg-raised pr-8 pl-2.5 text-ui font-semibold text-ink shadow-[inset_0_0_0_1px_var(--color-border-input)] disabled:text-ink-muted max-lg:h-11"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <Icon
          name="chevrons-up-down"
          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-subtle"
        />
      </div>
    </div>
  );
}

function NavLink({
  label,
  icon,
  href,
  active,
  onNavigate,
}: {
  label: string;
  icon: IconName;
  href: string;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-9 items-center gap-2.5 rounded-md px-2.5 text-ui font-medium transition-colors duration-120 ease-standard max-lg:h-11",
        active
          ? "bg-raised font-semibold text-ink shadow-[inset_0_0_0_1px_var(--color-hairline)]"
          : "text-ink-muted hover:bg-raised/70 hover:text-ink",
      )}
    >
      <Icon name={icon} className={active ? "text-ink" : "text-ink-subtle"} />
      <span className="flex-1 truncate">{label}</span>
    </Link>
  );
}

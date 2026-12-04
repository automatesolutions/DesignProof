"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon, type IconName } from "@designproof/ui/components/icon";
import { cn } from "@designproof/ui/lib/cn";

type Command = {
  id: string;
  label: string;
  group: "Go to" | "Actions";
  icon: IconName;
  href: string;
  hint?: string;
};

function commandsFor(projectId: string): Command[] {
  const base = `/app/projects/${encodeURIComponent(projectId)}`;
  return [
    { id: "dashboard", label: "Dashboard", group: "Go to", icon: "layout-dashboard", href: "/app" },
    {
      id: "projects",
      label: "Projects",
      group: "Go to",
      icon: "folder-kanban",
      href: "/app/projects",
    },
    { id: "overview", label: "Project overview", group: "Go to", icon: "folder-open", href: base },
    {
      id: "standards",
      label: "Standards map",
      group: "Go to",
      icon: "scale",
      href: `${base}/standards`,
    },
    {
      id: "review",
      label: "Design review",
      group: "Go to",
      icon: "scan-search",
      href: `${base}/review`,
    },
    { id: "design", label: "Design", group: "Go to", icon: "circuit-board", href: "/app/design" },
    { id: "parts", label: "Parts", group: "Go to", icon: "git-compare", href: "/app/parts" },
    {
      id: "approvals",
      label: "Parts approval board",
      group: "Go to",
      icon: "stamp",
      href: `${base}/parts`,
    },
    {
      id: "evaluations",
      label: "Evaluation plan",
      group: "Go to",
      icon: "flask-conical",
      href: `${base}/evaluations`,
    },
    {
      id: "new-project",
      label: "New project",
      group: "Actions",
      icon: "plus",
      href: "/app/projects#new-project",
      hint: "Category and target markets",
    },
    {
      id: "compare-parts",
      label: "Compare parts",
      group: "Actions",
      icon: "replace",
      href: "/app/parts/new",
      hint: "Original and 1 to 4 candidates",
    },
    {
      id: "import-parts",
      label: "Import parts list",
      group: "Actions",
      icon: "upload",
      href: "/app/parts",
      hint: "CSV, XLSX or XLS",
    },
    {
      id: "start-design",
      label: "Start a design",
      group: "Actions",
      icon: "circuit-board",
      href: "/app/design/new",
      hint: "One run on your own key",
    },
    {
      id: "settings",
      label: "Settings",
      group: "Actions",
      icon: "settings",
      href: "/app/settings",
    },
  ];
}

export function CommandPalette({
  open,
  onClose,
  projectId,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const commands = commandsFor(projectId);
    const q = query.trim().toLowerCase();
    return q ? commands.filter((c) => c.label.toLowerCase().includes(q)) : commands;
  }, [query, projectId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function run(command: Command | undefined) {
    if (!command) return;
    onClose();
    router.push(command.href);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(results[active]);
    }
  }

  const groups = (["Go to", "Actions"] as const)
    .map((group) => ({ group, items: results.filter((r) => r.group === group) }))
    .filter((g) => g.items.length);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command palette"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="fixed inset-x-0 top-[12dvh] mx-auto w-[min(40rem,calc(100vw-2rem))] overflow-hidden rounded-lg bg-raised p-0 text-ink shadow-dialog backdrop:bg-scrim"
    >
      <div className="flex items-center gap-3 border-b border-hairline px-4">
        <Icon name="search" className="size-4 text-ink-subtle" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
          aria-autocomplete="list"
          placeholder="Jump to a page or run a command"
          className="h-12 flex-1 bg-transparent text-body outline-none placeholder:text-ink-subtle focus-visible:outline-none"
        />
        <kbd className="rounded-xs bg-surface px-1.5 font-mono text-micro text-ink-subtle">Esc</kbd>
      </div>

      <div
        id={listId}
        role="listbox"
        aria-label="Commands"
        className="max-h-[50dvh] overflow-y-auto p-2"
      >
        {groups.length === 0 ? (
          <p className="px-3 py-6 text-center text-body-sm text-ink-muted">
            No command matches “{query}”.
          </p>
        ) : (
          groups.map(({ group, items }) => (
            <div key={group} role="group" aria-label={group} className="pb-1">
              <p aria-hidden className="px-3 pt-2 pb-1 text-caption text-ink-subtle">
                {group}
              </p>
              {items.map((command) => {
                const index = results.indexOf(command);
                const selected = index === active;
                return (
                  <div
                    key={command.id}
                    id={`${listId}-${command.id}`}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(index)}
                    onClick={() => run(command)}
                    className={cn(
                      "flex h-9 cursor-pointer items-center gap-3 rounded-md px-3 text-ui",
                      selected ? "bg-surface text-ink" : "text-ink-muted",
                    )}
                  >
                    <Icon name={command.icon} />
                    <span className="flex-1">{command.label}</span>
                    {command.hint ? (
                      <span className="text-caption text-ink-subtle">{command.hint}</span>
                    ) : null}
                    {selected ? (
                      <Icon name="arrow-right" className="size-3.5 text-ink-subtle" />
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      <p className="border-t border-hairline px-4 py-2.5 text-caption font-medium text-ink-subtle">
        Project pages open for the current project. MPN search arrives in a later release.
      </p>
    </dialog>
  );
}

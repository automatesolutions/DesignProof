"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@designproof/ui/components/button";
import { Field, Input, Select, Textarea } from "@designproof/ui/components/field";
import { Icon } from "@designproof/ui/components/icon";
import { Chip } from "@designproof/ui/components/status-chip";
import { cn } from "@designproof/ui/lib/cn";
import { currentUser } from "@/fixtures/dashboard";
import { findCategory, marketLabel, markets, productCategories } from "@/lib/projects/catalog";
import { resetWorkspace, updateWorkspace, useWorkspace } from "@/lib/projects/store";
import type { Market, ProductCategoryId, Workspace } from "@/lib/projects/types";
import { createProject, projectData } from "@/lib/projects/workspace";
import { DemoTag, number } from "../parts/parts-ui";
import { panel, ProjectLoading } from "./project-ui";

/** /app/projects: every project in the demo workspace, and a form to start one. */
export function ProjectsScreen() {
  const ws = useWorkspace();
  if (!ws) return <ProjectLoading />;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid max-w-[64ch] gap-1">
          <h1 className="text-page-title">Projects</h1>
          <p className="text-body-sm text-ink-muted">
            A project holds one product: its category, target markets, standards, design artifacts,
            parts approvals and evaluation plan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoTag />
          <Button size="sm" variant="ghost" icon="undo" onClick={resetWorkspace}>
            Reset demo data
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <ProjectList ws={ws} />
        <NewProjectForm />
      </div>
    </div>
  );
}

function ProjectList({ ws }: { ws: Workspace }) {
  return (
    <section aria-labelledby="project-list-title" className={cn(panel, "min-w-0 self-start")}>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <h2 id="project-list-title" className="text-title">
          Your projects
        </h2>
        <span className="text-caption text-ink-subtle">{ws.projects.length} in this tab</span>
      </div>
      <div
        role="region"
        aria-labelledby="project-list-title"
        tabIndex={0}
        className="relative overflow-x-auto"
      >
        <table className="w-full min-w-[44rem] text-ui">
          <thead>
            <tr className="border-y border-hairline bg-surface text-left text-caption text-ink-muted">
              <th scope="col" className="h-8 px-4 font-semibold">
                Project
              </th>
              <th scope="col" className="h-8 px-3 font-semibold">
                Category and markets
              </th>
              <th scope="col" className="h-8 px-3 text-right font-semibold">
                Applicable standards
              </th>
              <th scope="col" className="h-8 px-3 text-right font-semibold">
                Open findings
              </th>
              <th scope="col" className="h-8 px-4 text-right font-semibold">
                Pending approvals
              </th>
            </tr>
          </thead>
          <tbody>
            {ws.projects.map((p) => {
              const data = projectData(ws, p.id);
              const category = findCategory(p.productCategoryId);
              return (
                <tr key={p.id} className="border-b border-hairline last:border-0 hover:bg-surface">
                  <th scope="row" className="h-12 px-4 text-left font-normal">
                    <Link
                      href={`/app/projects/${encodeURIComponent(p.id)}`}
                      className="grid hover:underline"
                    >
                      <span className="font-semibold text-ink">{p.name}</span>
                      <span className="text-[0.75rem] text-ink-subtle">{p.revision}</span>
                    </Link>
                  </th>
                  <td className="px-3 text-ink-muted">
                    <span className="flex flex-wrap items-center gap-1.5">
                      {category.name}
                      {category.higherRisk ? (
                        <Chip tone="warning" icon="triangle-alert" size="sm">
                          Higher risk
                        </Chip>
                      ) : null}
                    </span>
                    <span className="block text-[0.75rem] text-ink-subtle">
                      {p.targetMarkets.map(marketLabel).join(", ") || "No market yet"}
                    </span>
                  </td>
                  <td className="px-3 text-right tabular-nums">
                    {number.format(
                      data.standardsMap.filter((r) => r.applicability === "applicable").length,
                    )}
                  </td>
                  <td className="px-3 text-right tabular-nums">
                    {number.format(data.findings.filter((f) => f.status === "open").length)}
                  </td>
                  <td className="px-4 text-right tabular-nums">
                    {number.format(data.approvals.filter((a) => a.state === "pending").length)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function NewProjectForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [revision, setRevision] = useState("Rev A");
  const [categoryId, setCategoryId] = useState<ProductCategoryId>("ite-av");
  const [chosen, setChosen] = useState<Market[]>(["eu", "us"]);
  const [description, setDescription] = useState("");
  const [tried, setTried] = useState(false);
  const category = findCategory(categoryId);
  const nameError = tried && !name.trim() ? "Enter a project name." : undefined;
  const marketError = tried && !chosen.length ? "Choose at least 1 target market." : undefined;

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setTried(true);
    if (!name.trim() || !chosen.length) return;
    let id = "";
    updateWorkspace((ws) => {
      const created = createProject(
        ws,
        {
          name: name.trim(),
          revision: revision.trim() || "Rev A",
          productCategoryId: categoryId,
          targetMarkets: chosen,
          description: description.trim(),
        },
        currentUser.name,
      );
      id = created.id;
      return created.workspace;
    });
    router.push(`/app/projects/${encodeURIComponent(id)}/standards`);
  }

  return (
    <section
      id="new-project"
      aria-labelledby="new-project-title"
      className={cn(panel, "grid scroll-mt-20 content-start gap-4 p-4 sm:p-5")}
    >
      <div className="grid gap-1">
        <h2 id="new-project-title" className="text-title">
          New project
        </h2>
        <p className="text-ui text-ink-muted">
          DesignProof suggests standards from the category and markets. You confirm each one next.
        </p>
      </div>
      <form noValidate onSubmit={onSubmit} className="grid gap-4">
        <Field label="Project name (required)" error={nameError}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              value={name}
              placeholder="Motor driver"
              onChange={(e) => setName(e.target.value)}
              className="max-lg:h-11"
            />
          )}
        </Field>
        <Field label="Revision">
          {({ id }) => (
            <Input
              id={id}
              value={revision}
              onChange={(e) => setRevision(e.target.value)}
              className="max-lg:h-11"
            />
          )}
        </Field>
        <Field label="Product category" hint={category.notes}>
          {({ id, describedBy }) => (
            <Select
              id={id}
              aria-describedby={describedBy}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value as ProductCategoryId)}
              className="max-lg:h-11"
            >
              {productCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.higherRisk ? " (higher risk)" : ""}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <MarketPicker chosen={chosen} onChange={setChosen} error={marketError} />
        <Field label="Description" hint="What the product does and where it is used.">
          {({ id, describedBy }) => (
            <Textarea
              id={id}
              aria-describedby={describedBy}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          )}
        </Field>
        <Button type="submit" variant="primary" icon="plus" className="w-fit max-lg:h-11">
          Create project
        </Button>
      </form>
    </section>
  );
}

export function MarketPicker({
  chosen,
  onChange,
  error,
  legend = "Target markets (required)",
}: {
  chosen: Market[];
  onChange: (next: Market[]) => void;
  error?: string;
  legend?: string;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {markets.map((m) => {
          const on = chosen.includes(m.id);
          return (
            <label
              key={m.id}
              className={cn(
                "flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-ui font-semibold shadow-[inset_0_0_0_1px_var(--color-hairline-strong)] hover:bg-surface has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus max-lg:h-11",
                on && "bg-surface shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
              )}
            >
              <input
                type="checkbox"
                checked={on}
                onChange={(e) =>
                  onChange(e.target.checked ? [...chosen, m.id] : chosen.filter((x) => x !== m.id))
                }
                className="size-4 accent-[var(--color-accent)]"
              />
              {m.label}
            </label>
          );
        })}
      </div>
      {error ? (
        <p className="flex items-center gap-1.5 text-caption font-medium text-status-rejected">
          <Icon name="x-circle" />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

import { demoComparisons } from "@/fixtures/parts/comparisons";
import { demoProjectId } from "@/fixtures/projects/power-board";
import { AppShell } from "@/screens/app/app-shell";
import { ApprovalBoard } from "@/screens/app/projects/approval-board";
import { EvaluationsScreen } from "@/screens/app/projects/evaluations-screen";
import { ProjectOverview } from "@/screens/app/projects/project-overview";
import { ProjectsScreen } from "@/screens/app/projects/projects-screen";
import { ReviewScreen } from "@/screens/app/projects/review-screen";
import { StandardsScreen } from "@/screens/app/projects/standards-screen";

/** Project screens on the seeded demo workspace (Power board Rev C). */
export const reviewStates = ["schematic", "pcb", "mechanical"] as const;
const reviewArtifact: Record<string, string> = {
  schematic: "sch-rev-c",
  pcb: "pcb-rev-c",
  mechanical: "enc-rev-a",
};

export function ProjectsArtboard() {
  return (
    <AppShell current="projects" title="Projects">
      <ProjectsScreen />
    </AppShell>
  );
}

export function ProjectOverviewArtboard() {
  return (
    <AppShell current="overview" title="Project overview">
      <ProjectOverview projectId={demoProjectId} />
    </AppShell>
  );
}

export function StandardsArtboard() {
  return (
    <AppShell current="standards" title="Standards">
      <StandardsScreen projectId={demoProjectId} />
    </AppShell>
  );
}

export function ReviewArtboard({ state }: { state: string }) {
  return (
    <AppShell current="review" title="Design review">
      <ReviewScreen projectId={demoProjectId} artifactId={reviewArtifact[state] ?? "sch-rev-c"} />
    </AppShell>
  );
}

export function ApprovalBoardArtboard() {
  return (
    <AppShell current="parts" title="Parts">
      <ApprovalBoard projectId={demoProjectId} comparisons={demoComparisons()} />
    </AppShell>
  );
}

export function EvaluationsArtboard() {
  return (
    <AppShell current="evaluations" title="Evaluations">
      <EvaluationsScreen projectId={demoProjectId} />
    </AppShell>
  );
}

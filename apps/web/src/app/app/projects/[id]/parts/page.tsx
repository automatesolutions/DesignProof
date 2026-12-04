import type { Metadata } from "next";
import { Suspense } from "react";
import { demoComparisons } from "@/fixtures/parts/comparisons";
import { ApprovalBoard } from "@/screens/app/projects/approval-board";
import { ProjectLoading } from "@/screens/app/projects/project-ui";

export const metadata: Metadata = { title: "Parts approval" };

// Projects live only in the browser tab that holds the demo workspace, so this route renders on request.
export const instant = false;

export default function Page({ params }: PageProps<"/app/projects/[id]/parts">) {
  return (
    <Suspense fallback={<ProjectLoading />}>
      <Screen params={params} />
    </Suspense>
  );
}

async function Screen({ params }: Pick<PageProps<"/app/projects/[id]/parts">, "params">) {
  const { id } = await params;
  return <ApprovalBoard projectId={id} comparisons={demoComparisons()} />;
}

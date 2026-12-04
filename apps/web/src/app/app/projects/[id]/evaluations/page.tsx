import type { Metadata } from "next";
import { Suspense } from "react";
import { EvaluationsScreen } from "@/screens/app/projects/evaluations-screen";
import { ProjectLoading } from "@/screens/app/projects/project-ui";

export const metadata: Metadata = { title: "Evaluations" };

// Projects live only in the browser tab that holds the demo workspace, so this route renders on request.
export const instant = false;

export default function Page({ params }: PageProps<"/app/projects/[id]/evaluations">) {
  return (
    <Suspense fallback={<ProjectLoading />}>
      <Screen params={params} />
    </Suspense>
  );
}

async function Screen({ params }: Pick<PageProps<"/app/projects/[id]/evaluations">, "params">) {
  const { id } = await params;
  return <EvaluationsScreen projectId={id} />;
}

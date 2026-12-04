import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectOverview } from "@/screens/app/projects/project-overview";
import { ProjectLoading } from "@/screens/app/projects/project-ui";

export const metadata: Metadata = { title: "Project overview" };

// Projects live only in the browser tab that holds the demo workspace, so this route renders on request.
export const instant = false;

export default function Page({ params }: PageProps<"/app/projects/[id]">) {
  return (
    <Suspense fallback={<ProjectLoading />}>
      <Screen params={params} />
    </Suspense>
  );
}

async function Screen({ params }: Pick<PageProps<"/app/projects/[id]">, "params">) {
  const { id } = await params;
  return <ProjectOverview projectId={id} />;
}

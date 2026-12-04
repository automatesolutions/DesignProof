import type { Metadata } from "next";
import { Suspense } from "react";
import { StandardsScreen } from "@/screens/app/projects/standards-screen";
import { ProjectLoading } from "@/screens/app/projects/project-ui";

export const metadata: Metadata = { title: "Standards" };

// Projects live only in the browser tab that holds the demo workspace, so this route renders on request.
export const instant = false;

export default function Page({ params }: PageProps<"/app/projects/[id]/standards">) {
  return (
    <Suspense fallback={<ProjectLoading />}>
      <Screen params={params} />
    </Suspense>
  );
}

async function Screen({ params }: Pick<PageProps<"/app/projects/[id]/standards">, "params">) {
  const { id } = await params;
  return <StandardsScreen projectId={id} />;
}

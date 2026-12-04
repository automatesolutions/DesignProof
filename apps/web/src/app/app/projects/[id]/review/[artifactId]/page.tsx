import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewScreen } from "@/screens/app/projects/review-screen";
import { ProjectLoading } from "@/screens/app/projects/project-ui";

export const metadata: Metadata = { title: "Design review" };

// Projects live only in the browser tab that holds the demo workspace, so this route renders on request.
export const instant = false;

export default function Page({ params }: PageProps<"/app/projects/[id]/review/[artifactId]">) {
  return (
    <Suspense fallback={<ProjectLoading />}>
      <Screen params={params} />
    </Suspense>
  );
}

async function Screen({
  params,
}: Pick<PageProps<"/app/projects/[id]/review/[artifactId]">, "params">) {
  const { id, artifactId } = await params;
  return <ReviewScreen projectId={id} artifactId={artifactId} />;
}

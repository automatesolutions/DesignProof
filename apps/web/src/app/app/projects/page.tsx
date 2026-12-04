import type { Metadata } from "next";
import { ProjectsScreen } from "@/screens/app/projects/projects-screen";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return <ProjectsScreen />;
}

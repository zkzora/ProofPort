import { AppShell } from "@/components/layout/AppShell";
import { TaskDetailClient } from "@/components/tasks/TaskDetailClient";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TaskDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <AppShell breadcrumbs={["Workspace", "Tasks", `#${id}`]}>
      <TaskDetailClient id={id} />
    </AppShell>
  );
}

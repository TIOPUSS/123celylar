import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import TaskForm from "../../TaskForm";
import { saveTask } from "@/lib/actions/tasks";

export const dynamic = "force-dynamic";

export default async function EditTaskPage({ params }: { params: { id: string } }) {
  const [task, costCenters] = await Promise.all([
    prisma.task.findUnique({ where: { id: params.id } }),
    prisma.costCenter.findMany({ where: { hasTasks: true }, orderBy: { name: "asc" } }),
  ]);
  if (!task) notFound();

  async function action(formData: FormData) {
    "use server";
    await saveTask(formData);
    redirect(`/cost-centers/${task!.costCenterId}?tab=tasks`);
  }

  return (
    <>
      <PageHeader
        title="Editar tarefa"
        breadcrumbs={[{ label: "Tarefas", href: "/tasks" }, { label: "Editar" }]}
      />
      <div className="card max-w-2xl">
        <TaskForm initial={task} costCenters={costCenters} action={action} />
      </div>
    </>
  );
}

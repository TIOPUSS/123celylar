import Link from "next/link";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import TaskForm from "../TaskForm";
import { saveTask } from "@/lib/actions/tasks";

export const dynamic = "force-dynamic";

export default async function NewTaskPage({
  searchParams,
}: {
  searchParams: { costCenterId?: string };
}) {
  const costCenters = await prisma.costCenter.findMany({
    where: { hasTasks: true },
    orderBy: { name: "asc" },
  });

  if (costCenters.length === 0) {
    return (
      <>
        <PageHeader title="Nova tarefa" />
        <div className="card text-center py-10">
          <p className="mb-4">
            Nenhum centro de custo com módulo de tarefas ativo.
          </p>
          <Link href="/cost-centers" className="btn btn-primary inline-flex">Gerenciar centros</Link>
        </div>
      </>
    );
  }

  async function action(formData: FormData) {
    "use server";
    await saveTask(formData);
    const cc = formData.get("costCenterId") as string;
    redirect(`/cost-centers/${cc}?tab=tasks`);
  }

  return (
    <>
      <PageHeader
        title="Nova tarefa"
        breadcrumbs={[{ label: "Tarefas", href: "/tasks" }, { label: "Nova" }]}
      />
      <div className="card max-w-2xl">
        <TaskForm
          costCenters={costCenters}
          action={action}
          defaultCostCenterId={searchParams.costCenterId}
        />
      </div>
    </>
  );
}

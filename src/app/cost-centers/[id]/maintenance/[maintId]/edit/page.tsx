import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import MaintenanceForm from "../../MaintenanceForm";
import { saveMaintenance } from "@/lib/actions/maintenance";

export const dynamic = "force-dynamic";

export default async function EditMaintenancePage({ params }: { params: { id: string; maintId: string } }) {
  const [cc, m] = await Promise.all([
    prisma.costCenter.findUnique({ where: { id: params.id } }),
    prisma.maintenance.findUnique({ where: { id: params.maintId } }),
  ]);
  if (!cc || !m) notFound();

  async function action(formData: FormData) {
    "use server";
    await saveMaintenance(formData);
    redirect(`/cost-centers/${params.id}?tab=maintenance`);
  }

  return (
    <>
      <PageHeader
        title={`Editar · ${m.title}`}
        breadcrumbs={[
          { label: "Centros de Custo", href: "/cost-centers" },
          { label: cc.name, href: `/cost-centers/${cc.id}` },
          { label: "Manutenção", href: `/cost-centers/${cc.id}?tab=maintenance` },
          { label: "Editar" },
        ]}
      />
      <div className="card max-w-2xl">
        <MaintenanceForm initial={m} costCenterId={cc.id} action={action} />
      </div>
    </>
  );
}

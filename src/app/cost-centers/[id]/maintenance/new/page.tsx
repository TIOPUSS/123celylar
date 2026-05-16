import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import MaintenanceForm from "../MaintenanceForm";
import { saveMaintenance } from "@/lib/actions/maintenance";

export const dynamic = "force-dynamic";

export default async function NewMaintenancePage({ params }: { params: { id: string } }) {
  const cc = await prisma.costCenter.findUnique({ where: { id: params.id } });
  if (!cc) notFound();

  async function action(formData: FormData) {
    "use server";
    await saveMaintenance(formData);
    redirect(`/cost-centers/${params.id}?tab=maintenance`);
  }

  return (
    <>
      <PageHeader
        title="Nova manutenção"
        breadcrumbs={[
          { label: "Centros de Custo", href: "/cost-centers" },
          { label: cc.name, href: `/cost-centers/${cc.id}` },
          { label: "Manutenção", href: `/cost-centers/${cc.id}?tab=maintenance` },
          { label: "Nova" },
        ]}
      />
      <div className="card max-w-2xl">
        <MaintenanceForm costCenterId={cc.id} action={action} />
      </div>
    </>
  );
}

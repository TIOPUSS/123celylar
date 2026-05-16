import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import CostCenterForm from "../../CostCenterForm";
import { updateCostCenter } from "@/lib/actions/cost-centers";

export const dynamic = "force-dynamic";

export default async function EditCostCenterPage({ params }: { params: { id: string } }) {
  const cc = await prisma.costCenter.findUnique({ where: { id: params.id } });
  if (!cc) notFound();

  const action = updateCostCenter.bind(null, cc.id);

  return (
    <>
      <PageHeader
        title={`Editar · ${cc.name}`}
        breadcrumbs={[
          { label: "Centros de Custo", href: "/cost-centers" },
          { label: cc.name, href: `/cost-centers/${cc.id}` },
          { label: "Editar" },
        ]}
      />
      <div className="card max-w-2xl">
        <CostCenterForm initial={cc} action={action} />
      </div>
    </>
  );
}

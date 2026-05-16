import PageHeader from "@/components/PageHeader";
import { createCostCenter } from "@/lib/actions/cost-centers";
import CostCenterForm from "../CostCenterForm";

export default function NewCostCenterPage() {
  return (
    <>
      <PageHeader
        title="Novo centro de custo"
        breadcrumbs={[
          { label: "Centros de Custo", href: "/cost-centers" },
          { label: "Novo" },
        ]}
      />
      <div className="card max-w-2xl">
        <CostCenterForm action={createCostCenter} />
      </div>
    </>
  );
}

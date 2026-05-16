import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import StockForm from "../StockForm";
import { saveStockItem } from "@/lib/actions/stock";

export const dynamic = "force-dynamic";

export default async function NewStockPage({ params }: { params: { id: string } }) {
  const cc = await prisma.costCenter.findUnique({ where: { id: params.id } });
  if (!cc) notFound();

  async function action(formData: FormData) {
    "use server";
    await saveStockItem(formData);
    redirect(`/cost-centers/${params.id}?tab=stock`);
  }

  return (
    <>
      <PageHeader
        title="Novo item de estoque"
        breadcrumbs={[
          { label: "Centros de Custo", href: "/cost-centers" },
          { label: cc.name, href: `/cost-centers/${cc.id}` },
          { label: "Estoque", href: `/cost-centers/${cc.id}?tab=stock` },
          { label: "Novo" },
        ]}
      />
      <div className="card max-w-2xl">
        <StockForm costCenterId={cc.id} action={action} />
      </div>
    </>
  );
}

import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import StockForm from "../../StockForm";
import { saveStockItem } from "@/lib/actions/stock";

export const dynamic = "force-dynamic";

export default async function EditStockPage({ params }: { params: { id: string; itemId: string } }) {
  const [cc, item] = await Promise.all([
    prisma.costCenter.findUnique({ where: { id: params.id } }),
    prisma.stockItem.findUnique({ where: { id: params.itemId } }),
  ]);
  if (!cc || !item) notFound();

  async function action(formData: FormData) {
    "use server";
    await saveStockItem(formData);
    redirect(`/cost-centers/${params.id}?tab=stock`);
  }

  return (
    <>
      <PageHeader
        title={`Editar · ${item.name}`}
        breadcrumbs={[
          { label: "Centros de Custo", href: "/cost-centers" },
          { label: cc.name, href: `/cost-centers/${cc.id}` },
          { label: "Estoque", href: `/cost-centers/${cc.id}?tab=stock` },
          { label: "Editar" },
        ]}
      />
      <div className="card max-w-2xl">
        <StockForm initial={item} costCenterId={cc.id} action={action} />
      </div>
    </>
  );
}

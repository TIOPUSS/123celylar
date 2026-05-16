import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import AssetForm from "../AssetForm";
import { saveAsset } from "@/lib/actions/assets";

export const dynamic = "force-dynamic";

export default async function NewAssetPage({ params }: { params: { id: string } }) {
  const cc = await prisma.costCenter.findUnique({ where: { id: params.id } });
  if (!cc) notFound();

  async function action(formData: FormData) {
    "use server";
    await saveAsset(formData);
    redirect(`/cost-centers/${params.id}?tab=assets`);
  }

  return (
    <>
      <PageHeader
        title="Novo ativo"
        breadcrumbs={[
          { label: "Centros de Custo", href: "/cost-centers" },
          { label: cc.name, href: `/cost-centers/${cc.id}` },
          { label: "Ativos", href: `/cost-centers/${cc.id}?tab=assets` },
          { label: "Novo" },
        ]}
      />
      <div className="card max-w-3xl">
        <AssetForm costCenterId={cc.id} action={action} />
      </div>
    </>
  );
}

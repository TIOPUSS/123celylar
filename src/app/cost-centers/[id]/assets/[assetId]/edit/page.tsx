import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import AssetForm from "../../AssetForm";
import { saveAsset } from "@/lib/actions/assets";

export const dynamic = "force-dynamic";

export default async function EditAssetPage({ params }: { params: { id: string; assetId: string } }) {
  const [cc, asset] = await Promise.all([
    prisma.costCenter.findUnique({ where: { id: params.id } }),
    prisma.asset.findUnique({ where: { id: params.assetId } }),
  ]);
  if (!cc || !asset) notFound();

  async function action(formData: FormData) {
    "use server";
    await saveAsset(formData);
    redirect(`/cost-centers/${params.id}?tab=assets`);
  }

  return (
    <>
      <PageHeader
        title={`Editar · ${asset.name}`}
        breadcrumbs={[
          { label: "Centros de Custo", href: "/cost-centers" },
          { label: cc.name, href: `/cost-centers/${cc.id}` },
          { label: "Ativos", href: `/cost-centers/${cc.id}?tab=assets` },
          { label: "Editar" },
        ]}
      />
      <div className="card max-w-3xl">
        <AssetForm initial={asset} costCenterId={cc.id} action={action} />
      </div>
    </>
  );
}

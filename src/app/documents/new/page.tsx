import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import DocumentForm from "../DocumentForm";
import { saveDocument } from "@/lib/actions/documents";

export const dynamic = "force-dynamic";

export default async function NewDocumentPage({
  searchParams,
}: {
  searchParams: { costCenterId?: string };
}) {
  const costCenters = await prisma.costCenter.findMany({ orderBy: { name: "asc" } });

  async function action(formData: FormData) {
    "use server";
    await saveDocument(formData);
    redirect("/documents");
  }

  return (
    <>
      <PageHeader
        title="Novo documento"
        breadcrumbs={[
          { label: "Documentos", href: "/documents" },
          { label: "Novo" },
        ]}
      />
      <div className="card max-w-3xl">
        <DocumentForm
          costCenters={costCenters}
          action={action}
          defaultCostCenterId={searchParams.costCenterId}
        />
      </div>
    </>
  );
}

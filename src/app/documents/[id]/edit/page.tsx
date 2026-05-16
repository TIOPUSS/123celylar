import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import DocumentForm from "../../DocumentForm";
import { saveDocument } from "@/lib/actions/documents";

export const dynamic = "force-dynamic";

export default async function EditDocumentPage({ params }: { params: { id: string } }) {
  const [doc, costCenters] = await Promise.all([
    prisma.document.findUnique({ where: { id: params.id } }),
    prisma.costCenter.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!doc) notFound();

  async function action(formData: FormData) {
    "use server";
    await saveDocument(formData);
    redirect("/documents");
  }

  return (
    <>
      <PageHeader
        title="Editar documento"
        breadcrumbs={[
          { label: "Documentos", href: "/documents" },
          { label: "Editar" },
        ]}
      />
      <div className="card max-w-3xl">
        <DocumentForm initial={doc} costCenters={costCenters} action={action} />
      </div>
    </>
  );
}

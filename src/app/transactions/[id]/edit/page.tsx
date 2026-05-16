import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import TransactionForm from "../../TransactionForm";
import { saveTransaction } from "@/lib/actions/transactions";

export const dynamic = "force-dynamic";

export default async function EditTransactionPage({ params }: { params: { id: string } }) {
  const [tx, costCenters] = await Promise.all([
    prisma.transaction.findUnique({ where: { id: params.id } }),
    prisma.costCenter.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!tx) notFound();

  async function action(formData: FormData) {
    "use server";
    await saveTransaction(formData);
    redirect("/transactions");
  }

  return (
    <>
      <PageHeader
        title="Editar lançamento"
        breadcrumbs={[
          { label: "Lançamentos", href: "/transactions" },
          { label: "Editar" },
        ]}
      />
      <div className="card max-w-3xl">
        <TransactionForm
          initial={tx}
          costCenters={costCenters}
          action={action}
        />
      </div>
    </>
  );
}

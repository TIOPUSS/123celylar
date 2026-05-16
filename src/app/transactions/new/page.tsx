import Link from "next/link";
import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import TransactionForm from "../TransactionForm";
import { saveTransaction } from "@/lib/actions/transactions";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function NewTransactionPage({
  searchParams,
}: {
  searchParams: { costCenterId?: string };
}) {
  const costCenters = await prisma.costCenter.findMany({ orderBy: { name: "asc" } });

  if (costCenters.length === 0) {
    return (
      <>
        <PageHeader title="Novo lançamento" />
        <div className="card text-center py-10">
          <p className="mb-4">Você precisa criar pelo menos um centro de custo antes.</p>
          <Link href="/cost-centers/new" className="btn btn-primary inline-flex">
            Criar centro de custo
          </Link>
        </div>
      </>
    );
  }

  async function action(formData: FormData) {
    "use server";
    await saveTransaction(formData);
    redirect("/transactions");
  }

  return (
    <>
      <PageHeader
        title="Novo lançamento"
        breadcrumbs={[
          { label: "Lançamentos", href: "/transactions" },
          { label: "Novo" },
        ]}
      />
      <div className="card max-w-3xl">
        <TransactionForm
          costCenters={costCenters}
          action={action}
          defaultCostCenterId={searchParams.costCenterId}
        />
      </div>
    </>
  );
}

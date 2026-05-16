import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.costCenter.count();
  if (existing > 0) {
    console.log("Banco já populado, pulando seed.");
    return;
  }

  console.log("Criando centros de custo iniciais...");

  const barco = await prisma.costCenter.create({
    data: {
      name: "Barco",
      description: "Embarcação - despesas, manutenção e estoque",
      color: "#06b6d4",
      type: "despesa",
      hasMaintenance: true,
      hasStock: true,
      hasAssets: false,
      hasTasks: true,
    },
  });

  const fl = await prisma.costCenter.create({
    data: {
      name: "FL",
      description: "Imóveis e investimentos - receitas, despesas e ativos",
      color: "#3b82f6",
      type: "misto",
      hasMaintenance: false,
      hasStock: false,
      hasAssets: true,
      hasTasks: true,
    },
  });

  const black = await prisma.costCenter.create({
    data: {
      name: "Black",
      description: "Estúdio - receitas e despesas",
      color: "#8b5cf6",
      type: "misto",
      hasMaintenance: true,
      hasStock: false,
      hasAssets: false,
      hasTasks: true,
    },
  });

  await prisma.costCenter.create({
    data: {
      name: "Lacerda PF",
      description: "Pessoa física - despesas pessoais",
      color: "#f59e0b",
      type: "despesa",
      hasMaintenance: false,
      hasStock: false,
      hasAssets: false,
      hasTasks: true,
    },
  });

  console.log("Centros criados.");

  const now = new Date();

  // Exemplos de lançamentos
  await prisma.transaction.createMany({
    data: [
      {
        costCenterId: barco.id,
        kind: "expense",
        description: "Combustível",
        category: "Combustível",
        amount: 1200,
        dueDate: new Date(now.getFullYear(), now.getMonth(), 10),
        status: "paid",
        paidDate: new Date(now.getFullYear(), now.getMonth(), 10),
      },
      {
        costCenterId: barco.id,
        kind: "expense",
        description: "Marina mensal",
        category: "Marina",
        amount: 3500,
        dueDate: new Date(now.getFullYear(), now.getMonth(), 25),
        status: "pending",
      },
      {
        costCenterId: fl.id,
        kind: "revenue",
        description: "Aluguel Apt 302",
        category: "Aluguel",
        amount: 4500,
        dueDate: new Date(now.getFullYear(), now.getMonth(), 5),
        status: "paid",
        paidDate: new Date(now.getFullYear(), now.getMonth(), 5),
      },
      {
        costCenterId: fl.id,
        kind: "expense",
        description: "IPTU Apt 302",
        category: "Impostos",
        amount: 380,
        dueDate: new Date(now.getFullYear(), now.getMonth(), 20),
        status: "pending",
      },
      {
        costCenterId: black.id,
        kind: "revenue",
        description: "Locação estúdio - sessão",
        category: "Locação",
        amount: 2800,
        dueDate: new Date(now.getFullYear(), now.getMonth(), 15),
        status: "paid",
        paidDate: new Date(now.getFullYear(), now.getMonth(), 15),
      },
    ],
  });

  // Documento exemplo
  await prisma.document.create({
    data: {
      costCenterId: barco.id,
      name: "Seguro do barco 2026",
      category: "seguro",
      issueDate: new Date(now.getFullYear() - 1, now.getMonth(), 1),
      expiresAt: new Date(now.getFullYear(), now.getMonth() + 1, 15),
      reminderDays: 30,
    },
  });

  // Ativo exemplo
  await prisma.asset.create({
    data: {
      costCenterId: fl.id,
      name: "Apt 302 Edif. Vista Mar",
      type: "imovel",
      purchasePrice: 450000,
      marketValue: 580000,
      purchaseDate: new Date(2022, 5, 15),
      installmentAmount: 3200,
      installmentsTotal: 240,
      installmentsPaid: 36,
      hasBalloon: false,
    },
  });

  // Tarefas exemplo
  await prisma.task.createMany({
    data: [
      {
        costCenterId: barco.id,
        title: "Vistoria anual do casco",
        status: "todo",
        priority: "high",
        module: "manutencao",
      },
      {
        costCenterId: barco.id,
        title: "Comprar coletes salva-vidas extras",
        status: "doing",
        module: "estoque",
      },
      {
        costCenterId: fl.id,
        title: "Renovar contrato Apt 302",
        status: "todo",
        priority: "normal",
      },
    ],
  });

  // Manutenção exemplo
  await prisma.maintenance.create({
    data: {
      costCenterId: barco.id,
      title: "Troca de óleo motor",
      scheduledDate: new Date(now.getFullYear(), now.getMonth() + 1, 5),
      cost: 850,
      provider: "Náutica Silva",
      status: "scheduled",
    },
  });

  // Estoque exemplo
  await prisma.stockItem.createMany({
    data: [
      {
        costCenterId: barco.id,
        name: "Óleo motor 2T",
        quantity: 8,
        unit: "L",
        minQuantity: 4,
        location: "Compartimento estibordo",
      },
      {
        costCenterId: barco.id,
        name: "Colete salva-vidas",
        quantity: 2,
        unit: "un",
        minQuantity: 6,
        location: "Cabine principal",
      },
    ],
  });

  console.log("✓ Seed completo.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

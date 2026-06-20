import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categories = await prisma.collection.findMany({
    where: { isPublished: true, isActive: true },
    orderBy: { sortOrder: 'asc' },
  });

  if (categories.length === 0) {
    console.log('No active categories found.');
    return;
  }

  await prisma.collection.updateMany({ data: { isFeatured: false } });

  const toFeature = categories.slice(0, 4);
  for (const cat of toFeature) {
    await prisma.collection.update({
      where: { id: cat.id },
      data: { isFeatured: true },
    });
  }

  console.log(
    `Featured ${toFeature.length} categories for homepage:`,
    toFeature.map((c) => c.id).join(', '),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const unsplash = (id: string, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

const images = {
  hero: unsplash('1618221195710-dd6b41faaea6', 1920),
  living: unsplash('1616486338812-3dadae4b4ace'),
  bedroom: unsplash('1586023492125-27b2c045efd7'),
  dining: unsplash('1617806118233-18e1de247200'),
  office: unsplash('1497366216548-37526070297c'),
  project1: unsplash('1600210492486-724fe5c67fb0'),
  project2: unsplash('1600607687939-ce8a6c25118c'),
  project3: unsplash('1600566753190-17f0baa2a6c3'),
  before: unsplash('1560448204-e02f11c3d0e2'),
  after: unsplash('1600585154340-be6161a56a0c'),
};

const fallbackCovers = [images.living, images.bedroom, images.dining, images.office];

async function main() {
  await prisma.heroSlide.updateMany({ data: { image: images.hero } });

  const collections = await prisma.collection.findMany({ orderBy: { sortOrder: 'asc' } });
  for (const [index, col] of collections.entries()) {
    const coverImage = col.coverImage ?? fallbackCovers[index] ?? images.living;
    await prisma.collection.update({
      where: { id: col.id },
      data: { coverImage },
    });
    await prisma.furnitureItem.updateMany({
      where: { collectionId: col.id },
      data: { coverImage, gallery: [coverImage] },
    });
  }

  const projects = await prisma.project.findMany({ orderBy: { sortOrder: 'asc' } });
  const projectImages = [images.project1, images.project2, images.project3];
  for (const [index, project] of projects.entries()) {
    const coverImage = projectImages[index] ?? images.project1;
    await prisma.project.update({
      where: { id: project.id },
      data: { coverImage },
    });
    await prisma.projectImage.updateMany({
      where: { projectId: project.id, isAfter: true, sortOrder: 0 },
      data: { url: coverImage },
    });
    await prisma.projectImage.updateMany({
      where: { projectId: project.id, isBefore: true },
      data: { url: images.before },
    });
    await prisma.projectImage.updateMany({
      where: { projectId: project.id, isAfter: true, sortOrder: { gt: 0 } },
      data: { url: images.after },
    });
  }

  console.log('Image URLs updated successfully');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

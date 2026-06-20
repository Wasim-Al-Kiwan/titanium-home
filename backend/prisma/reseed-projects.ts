import { PrismaClient, ProjectType } from '@prisma/client';

const prisma = new PrismaClient();

const unsplash = (id: string, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

const images = {
  project1: unsplash('1600210492486-724fe5c67fb0'),
  project2: unsplash('1600607687939-ce8a6c25118c'),
  project3: unsplash('1600566753190-17f0baa2a6c3'),
  before: unsplash('1560448204-e02f11c3d0e2'),
  after: unsplash('1600585154340-be6161a56a0c'),
};

const projects = [
  {
    type: ProjectType.VILLA,
    coverImage: images.project1,
    location: 'Damascus, Syria',
    year: 2024,
    en: {
      title: 'Al-Malki Villa',
      slug: 'al-malki-villa',
      description: 'A complete interior transformation of a luxury villa in the heart of Damascus.',
      story:
        'This project redefined urban luxury living with bespoke furniture and curated art pieces throughout the 800 sqm residence overlooking the Damascus skyline.',
    },
    ar: {
      title: 'فيلا المالكي',
      slug: 'al-malki-villa-ar',
      description: 'تحول داخلي كامل لفيلا فاخرة في قلب دمشق.',
      story:
        'أعاد هذا المشروع تعريف الحياة الحضرية الفاخرة بأثاث مخصص وقطع فنية منتقاة في جميع أنحاء المسكن البالغ 800 متر مربع المطل على أفق دمشق.',
    },
  },
  {
    type: ProjectType.APARTMENT,
    coverImage: images.project2,
    location: 'Aleppo, Syria',
    year: 2023,
    en: {
      title: 'Old Aleppo Penthouse',
      slug: 'old-aleppo-penthouse',
      description: 'Modern penthouse overlooking the historic citadel with custom furniture.',
      story:
        "Every room was designed to frame the views of Aleppo's old city while maintaining warmth and intimacy through carefully selected textures.",
    },
    ar: {
      title: 'بنتهاوس حلب القديمة',
      slug: 'old-aleppo-penthouse-ar',
      description: 'بنتهاوس عصري يطل على القلعة التاريخية مع أثاث مخصص.',
      story:
        'صُممت كل غرفة لتؤطر إطلالات المدينة القديمة في حلب مع الحفاظ على الدفء والحميمية من خلال خامات مختارة بعناية.',
    },
  },
  {
    type: ProjectType.OFFICE,
    coverImage: images.project3,
    location: 'Latakia, Syria',
    year: 2024,
    en: {
      title: 'Latakia Executive Headquarters',
      slug: 'latakia-executive-headquarters',
      description: 'Premium corporate office design for a leading financial institution on the Syrian coast.',
      story:
        'A workspace that commands respect — blending traditional craftsmanship with contemporary corporate aesthetics overlooking the Mediterranean.',
    },
    ar: {
      title: 'المقر التنفيذي في اللاذقية',
      slug: 'latakia-executive-headquarters-ar',
      description: 'تصميم مكتب فاخر لمؤسسة مالية رائدة على الساحل السوري.',
      story:
        'مساحة عمل تفرض الاحترام — تمزج بين الحرفية التقليدية وجماليات الشركات المعاصرة المطلّة على البحر المتوسط.',
    },
  },
];

async function main() {
  console.log('Removing existing projects...');
  await prisma.projectImage.deleteMany();
  await prisma.projectTranslation.deleteMany();
  await prisma.project.deleteMany();

  console.log('Creating Syrian projects...');
  for (const [index, proj] of projects.entries()) {
    await prisma.project.create({
      data: {
        type: proj.type,
        coverImage: proj.coverImage,
        location: proj.location,
        year: proj.year,
        sortOrder: index,
        isPublished: true,
        isFeatured: index < 2,
        translations: {
          create: [
            {
              languageCode: 'en',
              title: proj.en.title,
              slug: proj.en.slug,
              description: proj.en.description,
              story: proj.en.story,
            },
            {
              languageCode: 'ar',
              title: proj.ar.title,
              slug: proj.ar.slug,
              description: proj.ar.description,
              story: proj.ar.story,
            },
          ],
        },
        images: {
          create: [
            { url: proj.coverImage, sortOrder: 0, isAfter: true },
            { url: images.before, sortOrder: 1, isBefore: true },
            { url: images.after, sortOrder: 2, isAfter: true },
          ],
        },
      },
    });
  }

  console.log('Projects reseeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

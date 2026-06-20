import { PrismaClient, ProjectType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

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

async function main() {
  await prisma.language.createMany({
    data: [
      { code: 'en', name: 'English', isRtl: false, isActive: true },
      { code: 'ar', name: 'العربية', isRtl: true, isActive: true },
    ],
    skipDuplicates: true,
  });

  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@luxuryshowroom.com';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'Admin123!';

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 12),
      name: 'Admin',
      role: 'ADMIN',
    },
  });

  await prisma.heroSlide.create({
    data: {
      image: images.hero,
      sortOrder: 0,
      isPublished: true,
      translations: {
        create: [
          {
            languageCode: 'en',
            title: 'Timeless Elegance',
            subtitle: 'Curated luxury furniture for distinguished spaces',
            ctaText: 'Explore Categories',
          },
          {
            languageCode: 'ar',
            title: 'أناقة خالدة',
            subtitle: 'أثاث فاخر مختار بعناية للمساحات الراقية',
            ctaText: 'استكشف الفئات',
          },
        ],
      },
    },
  });

  const collections = [
    {
      coverImage: images.living,
      en: {
        title: 'Living Room',
        slug: 'living-room',
        description:
          'Sophisticated living spaces that blend comfort with refined aesthetics. Each piece tells a story of craftsmanship and timeless design.',
        shortDescription: 'Elevate your living space with curated luxury.',
      },
      ar: {
        title: 'غرفة المعيشة',
        slug: 'living-room-ar',
        description:
          'مساحات معيشة راقية تمزج بين الراحة والجماليات المت refined. كل قطعة تحكي قصة من الحرفية والتصميم الخالد.',
        shortDescription: 'ارتقِ بمساحة معيشتك مع الفخامة المختارة.',
      },
    },
    {
      coverImage: images.bedroom,
      en: {
        title: 'Bedroom',
        slug: 'bedroom',
        description:
          'Sanctuaries of rest crafted with the finest materials. Transform your bedroom into a haven of tranquility and luxury.',
        shortDescription: 'Rest in unparalleled comfort and style.',
      },
      ar: {
        title: 'غرفة النوم',
        slug: 'bedroom-ar',
        description:
          'ملاذات للراحة مصنوعة من أ finest المواد. حوّل غرفة نومك إلى واحة من الهدوء والفخامة.',
        shortDescription: 'استرح في راحة وأناقة لا مثيل لها.',
      },
    },
    {
      coverImage: images.dining,
      en: {
        title: 'Dining Room',
        slug: 'dining-room',
        description:
          'Tables and seating that transform every meal into an occasion. Where culinary artistry meets interior excellence.',
        shortDescription: 'Dine in distinguished elegance.',
      },
      ar: {
        title: 'غرفة الطعام',
        slug: 'dining-room-ar',
        description:
          'طاولات ومقاعد تحول كل وجبة إلى مناسبة. حيث يلتقي فن الطهي بالتميز في التصميم الداخلي.',
        shortDescription: 'تناول الطعام بأناقة مميزة.',
      },
    },
    {
      coverImage: images.office,
      en: {
        title: 'Office Furniture',
        slug: 'office-furniture',
        description:
          'Executive workspaces designed for productivity and prestige. Premium desks, chairs, and storage solutions.',
        shortDescription: 'Command your workspace with authority.',
      },
      ar: {
        title: 'أثاث المكتب',
        slug: 'office-furniture-ar',
        description:
          'مساحات عمل تنفيذية مصممة للإنتاجية وال prestige. مكاتب وكراسي وحلول تخزين فاخرة.',
        shortDescription: 'تحكم في مساحة عملك بثقة.',
      },
    },
  ];

  for (const [index, col] of collections.entries()) {
    const collection = await prisma.collection.create({
      data: {
        coverImage: col.coverImage,
        sortOrder: index,
        isPublished: true,
        isActive: true,
        isFeatured: index < 4,
        translations: {
          create: [
            {
              languageCode: 'en',
              title: col.en.title,
              slug: col.en.slug,
              description: col.en.description,
              shortDescription: col.en.shortDescription,
            },
            {
              languageCode: 'ar',
              title: col.ar.title,
              slug: col.ar.slug,
              description: col.ar.description,
              shortDescription: col.ar.shortDescription,
            },
          ],
        },
      },
    });

    await prisma.furnitureItem.create({
      data: {
        collectionId: collection.id,
        coverImage: col.coverImage,
        gallery: [col.coverImage],
        sortOrder: 0,
        isPublished: true,
        translations: {
          create: [
            {
              languageCode: 'en',
              title: `${col.en.title} Signature Piece`,
              slug: `${col.en.slug}-signature`,
              description: col.en.description,
              story: 'Handcrafted by master artisans using premium materials sourced from around the world.',
            },
            {
              languageCode: 'ar',
              title: `قطعة ${col.ar.title} المميزة`,
              slug: `${col.ar.slug}-signature`,
              description: col.ar.description,
              story: 'مصنوعة يدوياً بواسطة حرفيين ماهرين باستخدام مواد فاخرة من جميع أنحاء العالم.',
            },
          ],
        },
      },
    });
  }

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
        story: 'This project redefined urban luxury living with bespoke furniture and curated art pieces throughout the 800 sqm residence overlooking the Damascus skyline.',
      },
      ar: {
        title: 'فيلا المالكي',
        slug: 'al-malki-villa-ar',
        description: 'تحول داخلي كامل لفيلا فاخرة في قلب دمشق.',
        story: 'أعاد هذا المشروع تعريف الحياة الحضرية الفاخرة بأثاث مخصص وقطع فنية منتقاة في جميع أنحاء المسكن البالغ 800 متر مربع المطل على أفق دمشق.',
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
        story: 'Every room was designed to frame the views of Aleppo\'s old city while maintaining warmth and intimacy through carefully selected textures.',
      },
      ar: {
        title: 'بنتهاوس حلب القديمة',
        slug: 'old-aleppo-penthouse-ar',
        description: 'بنتهاوس عصري يطل على القلعة التاريخية مع أثاث مخصص.',
        story: 'صُممت كل غرفة لتؤطر إطلالات المدينة القديمة في حلب مع الحفاظ على الدفء والحميمية من خلال خامات مختارة بعناية.',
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
        story: 'A workspace that commands respect — blending traditional craftsmanship with contemporary corporate aesthetics overlooking the Mediterranean.',
      },
      ar: {
        title: 'المقر التنفيذي في اللاذقية',
        slug: 'latakia-executive-headquarters-ar',
        description: 'تصميم مكتب فاخر لمؤسسة مالية رائدة على الساحل السوري.',
        story: 'مساحة عمل تفرض الاحترام — تمزج بين الحرفية التقليدية وجماليات الشركات المعاصرة المطلّة على البحر المتوسط.',
      },
    },
  ];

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

  await prisma.testimonial.create({
    data: {
      rating: 5,
      sortOrder: 0,
      isPublished: true,
      translations: {
        create: [
          {
            languageCode: 'en',
            clientName: 'Sarah Al-Rashid',
            clientTitle: 'Interior Design Enthusiast',
            content:
              'An extraordinary experience from consultation to installation. The attention to detail and quality of craftsmanship exceeded all expectations.',
          },
          {
            languageCode: 'ar',
            clientName: 'سارة الرashid',
            clientTitle: 'مهتمة بالتصميم الداخلي',
            content:
              'تجربة استثنائية من الاستشارة إلى التركيب. الاهتمام بالتفاصيل وجودة الحرفية فاقت كل التوقعات.',
          },
        ],
      },
    },
  });

  await prisma.testimonial.create({
    data: {
      rating: 5,
      sortOrder: 1,
      isPublished: true,
      translations: {
        create: [
          {
            languageCode: 'en',
            clientName: 'Mohammed Al-Farsi',
            clientTitle: 'Villa Owner, Dubai',
            content:
              'They transformed our villa into a masterpiece. Every piece of furniture tells a story and the showroom visit was an inspiration in itself.',
          },
          {
            languageCode: 'ar',
            clientName: 'محمد الفارسي',
            clientTitle: 'مالك فيلا، دبي',
            content:
              'حولوا فيلتنا إلى تحفة فنية. كل قطعة أثاث تحكي قصة وكانت زيارة المعرض مصدر إلهام بحد ذاتها.',
          },
        ],
      },
    },
  });

  const inspirationUrls = [
    unsplash('1600210492486-724fe5c67fb0', 600),
    unsplash('1600607687939-ce8a6c25118c', 600),
    unsplash('1600566753190-17f0baa2a6c3', 600),
    unsplash('1616486338812-3dadae4b4ace', 600),
    unsplash('1615529328331-f8917597711f', 600),
    unsplash('1524758631624-e2822e304c36', 600),
  ];

  const inspirationCount = await prisma.inspirationItem.count();
  if (inspirationCount === 0) {
    await prisma.inspirationItem.createMany({
      data: inspirationUrls.map((url, index) => ({
        url,
        type: 'IMAGE',
        sortOrder: index,
        isPublished: true,
      })),
    });
  }

  console.log('Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

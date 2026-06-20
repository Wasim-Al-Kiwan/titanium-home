const unsplash = (id: string, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

export const images = {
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
  about: unsplash('1616486338812-3dadae4b4ace', 800),
  inspiration: [
    unsplash('1600210492486-724fe5c67fb0', 600),
    unsplash('1600607687939-ce8a6c25118c', 600),
    unsplash('1600566753190-17f0baa2a6c3', 600),
    unsplash('1616486338812-3dadae4b4ace', 600),
    unsplash('1615529328331-f8917597711f', 600),
    unsplash('1524758631624-e2822e304c36', 600),
  ],
} as const;

export const categoryFallbackImages: Record<string, string> = {
  LIVING_ROOM: images.living,
  BEDROOM: images.bedroom,
  DINING_ROOM: images.dining,
  OFFICE: images.office,
};

export const defaultCategoryImage = images.living;

/** @deprecated Use categoryFallbackImages */
export const collectionFallbackImages = categoryFallbackImages;

/** @deprecated Use defaultCategoryImage */
export const defaultCollectionImage = defaultCategoryImage;
export const defaultProjectImage = images.project1;

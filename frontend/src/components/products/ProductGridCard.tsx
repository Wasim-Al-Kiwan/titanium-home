import { Link } from '@/i18n/navigation';
import { MediaAsset, MediaAssetType } from '@/components/ui/MediaAsset';
import { defaultCategoryImage } from '@/lib/images';
import type { ProductSummary } from '@/lib/api';

type ProductGridCardProps = {
  product: ProductSummary;
  viewLabel?: string;
  fallbackImage?: string;
};

export function ProductGridCard({
  product,
  viewLabel,
  fallbackImage = defaultCategoryImage,
}: ProductGridCardProps) {
  const primary =
    product.primaryMedia ??
    product.media?.find((m) => m.isPrimary) ??
    product.media?.[0];
  const imageUrl = primary?.url ?? product.coverImage ?? fallbackImage;
  const mediaType = primary?.type as MediaAssetType | undefined;

  return (
    <Link
      href={`/products/${product.slug}`}
      aria-label={viewLabel ? `${viewLabel}: ${product.title}` : product.title}
      className="group block"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-beige/20">
        <MediaAsset
          url={imageUrl}
          type={mediaType}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-charcoal/0 transition-colors duration-500 group-hover:bg-charcoal/10" />
      </div>
      <h3 className="type-body-lead font-display mt-4 text-center font-light text-charcoal transition-colors duration-500 group-hover:text-gold">
        {product.title}
      </h3>
    </Link>
  );
}

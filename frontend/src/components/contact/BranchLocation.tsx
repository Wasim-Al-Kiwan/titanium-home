import { MapPin, ExternalLink } from 'lucide-react';

interface BranchLocationProps {
  name: string;
  address: string;
  mapEmbed: string;
  mapLink: string;
  openInMapsLabel: string;
}

export function BranchLocation({
  name,
  address,
  mapEmbed,
  mapLink,
  openInMapsLabel,
}: BranchLocationProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-sm border border-beige/60 bg-warm-white">
      <div className="p-5 md:p-6">
        <h3 className="font-display mb-2 text-lg text-charcoal md:text-xl">{name}</h3>
        <p className="type-body-lead font-body flex gap-2.5 text-charcoal/75">
          <MapPin size={16} className="mt-0.5 shrink-0 text-gold" strokeWidth={1.5} />
          <span>{address}</span>
        </p>
        <a
          href={mapLink}
          target="_blank"
          rel="noopener noreferrer"
          className="type-section-label mt-3 inline-flex items-center gap-2 text-gold uppercase transition-colors hover:text-charcoal"
        >
          {openInMapsLabel}
          <ExternalLink size={14} />
        </a>
      </div>

      <div className="aspect-video w-full border-t border-beige/40">
        <iframe
          src={mapEmbed}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={name}
          className="h-full w-full"
        />
      </div>
    </article>
  );
}

import { ArrowUpRight, GitCompare, Heart } from 'lucide-react';
import type { Property } from '../types/realEstate';
import { formatNumber, formatPrice } from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface PropertyCardProps {
  property: Property;
  currency: string;
  isWishlisted: boolean;
  isCompared: boolean;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenDetail: (property: Property) => void;
}

export function PropertyCard({
  property,
  currency,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onOpenDetail,
}: PropertyCardProps) {
  const specsLine =
    property.category === 'Commercial'
      ? `${property.propertyType} · ${formatNumber(property.areaSqft)} sq ft · ${property.bathrooms} Washrooms`
      : `${property.bedrooms} BHK · ${property.bathrooms} Baths · ${formatNumber(property.areaSqft)} sq ft`;

  return (
    <article className="group rounded-2xl bg-[#131317] border border-[#24242A] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C9A86A]/50 flex flex-col">
      {/* 4:3 Editorial Media Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1A1A20]">
        <button
          type="button"
          onClick={() => onOpenDetail(property)}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
          aria-label={`Inspect ${property.title}`}
        >
          <PropertyImage
            src={property.images[0] || ''}
            alt={property.title}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
        </button>

        {/* Quiet Top-Right Functional Controls */}
        <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
          <button
            type="button"
            onClick={() => onToggleCompare(property.id)}
            aria-label={isCompared ? `Remove ${property.title} from comparison` : `Compare ${property.title}`}
            title={isCompared ? 'Remove from comparison' : 'Compare property'}
            className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
              isCompared
                ? 'bg-[#C9A86A] text-[#0B0B0D] border-[#C9A86A]'
                : 'bg-black/60 text-[#F5F2EB] border-white/15 hover:border-[#C9A86A]'
            }`}
          >
            <GitCompare className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(property.id)}
            aria-label={isWishlisted ? `Remove ${property.title} from wishlist` : `Save ${property.title} to wishlist`}
            title={isWishlisted ? 'Saved to wishlist' : 'Save to wishlist'}
            className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
              isWishlisted
                ? 'bg-[#C9A86A] text-[#0B0B0D] border-[#C9A86A]'
                : 'bg-black/60 text-[#F5F2EB] border-white/15 hover:border-[#C9A86A]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom-Left Subtle Status Text */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between pointer-events-none">
          <span className="text-xs font-medium text-[#F5F2EB]/90 tracking-wide">
            {property.category} · {property.listingType === 'rent' ? 'For Rent' : 'For Sale'}
          </span>
          <span className="text-xs font-mono-num text-[#DFC48F]">
            {property.referenceCode}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-6 flex flex-col flex-1 justify-between gap-4">
        <div>
          {/* Zero-Pill Unboxed Metadata */}
          <div className="flex items-center gap-2 text-xs text-[#9E998E] truncate">
            <span>{property.location}</span>
            <span aria-hidden="true">·</span>
            <span>{property.propertyType}</span>
          </div>

          <h3 className="font-display text-2xl font-semibold text-[#F5F2EB] mt-1.5 leading-snug">
            <button
              type="button"
              onClick={() => onOpenDetail(property)}
              className="text-left hover:text-[#DFC48F] transition-colors"
            >
              {property.title}
            </button>
          </h3>

          <p className="text-sm text-[#A39E93] mt-1.5 line-clamp-2 leading-relaxed">
            {property.subtitle}
          </p>
        </div>

        <div className="pt-4 border-t border-[#222228] flex items-end justify-between gap-4">
          <div>
            <div className="text-lg font-semibold text-[#C9A86A] tabular-nums">
              {formatPrice(property.price, property.listingType, currency)}
            </div>
            <div className="text-xs text-[#9E998E] tabular-nums mt-0.5">
              {specsLine}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(property)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5F2EB] hover:text-[#C9A86A] transition-colors py-2 px-3 rounded-lg border border-[#2A2A32] hover:border-[#C9A86A]/60 whitespace-nowrap shrink-0"
          >
            Inspect
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

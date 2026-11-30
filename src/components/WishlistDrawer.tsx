import { ArrowUpRight, Heart, Trash2, X } from 'lucide-react';
import type { Property } from '../types/realEstate';
import { formatPrice } from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface WishlistDrawerProps {
  open: boolean;
  properties: Property[];
  currency: string;
  onClose: () => void;
  onRemove: (id: string) => void;
  onOpenDetail: (property: Property) => void;
}

export function WishlistDrawer({
  open,
  properties,
  currency,
  onClose,
  onRemove,
  onOpenDetail,
}: WishlistDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
    >
      <div className="w-full max-w-md h-full bg-[#101014] border-l border-[#25252D] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#22222A]">
          <div>
            <h2 className="font-display text-2xl text-[#F5F2EB]">Saved Portfolio</h2>
            <p className="text-xs text-[#9E998E] mt-0.5">
              {properties.length} curated {properties.length === 1 ? 'residence' : 'residences'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-9 h-9 rounded-lg border border-[#2C2C35] flex items-center justify-center text-[#F5F2EB] hover:border-[#C9A86A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {properties.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <Heart className="w-8 h-8 text-[#C9A86A]/60 mx-auto" />
              <div className="font-display text-xl text-[#F5F2EB]">No Saved Residences Yet</div>
              <p className="text-xs text-[#9E998E] max-w-xs mx-auto">
                Click the heart button on any residence card to curate your private shortlist.
              </p>
            </div>
          ) : (
            properties.map((prop) => (
              <div
                key={prop.id}
                className="p-3.5 rounded-xl bg-[#16161B] border border-[#25252E] flex items-center gap-3.5"
              >
                <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0">
                  <PropertyImage
                    src={prop.images[0] || ''}
                    alt={prop.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-[#9E998E] truncate">{prop.location}</div>
                  <div className="font-display text-lg text-[#F5F2EB] truncate">
                    {prop.title}
                  </div>
                  <div className="text-xs font-semibold text-[#C9A86A] tabular-nums">
                    {formatPrice(prop.price, prop.listingType, currency)}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDetail(prop);
                    }}
                    aria-label={`Inspect ${prop.title}`}
                    className="w-8 h-8 rounded-lg border border-[#2D2D36] flex items-center justify-center text-[#F5F2EB] hover:border-[#C9A86A]"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(prop.id)}
                    aria-label={`Remove ${prop.title}`}
                    className="w-8 h-8 rounded-lg border border-[#352428] flex items-center justify-center text-rose-300 hover:border-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

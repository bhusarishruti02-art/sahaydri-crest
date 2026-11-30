import { Trash2, X } from 'lucide-react';
import type { Property } from '../types/realEstate';
import { calculateMonthlyMortgage, formatNumber, formatPrice } from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface ComparisonModalProps {
  properties: Property[];
  currency: string;
  open: boolean;
  onClose: () => void;
  onRemove: (id: string) => void;
  onSelectProperty: (property: Property) => void;
}

export function ComparisonModal({
  properties,
  currency,
  open,
  onClose,
  onRemove,
  onSelectProperty,
}: ComparisonModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md overflow-y-auto p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Property Comparison"
    >
      <div className="max-w-6xl mx-auto rounded-2xl bg-[#0F0F13] border border-[#26262E] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#22222A] bg-[#131318]">
          <div>
            <h2 className="font-display text-2xl text-[#F5F2EB]">
              Side-by-Side Residence Comparison
            </h2>
            <p className="text-xs text-[#A39E93] mt-0.5">
              Comparing {properties.length} selected {properties.length === 1 ? 'estate' : 'estates'} across architectural and financial specifications.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="w-10 h-10 rounded-lg border border-[#2D2D36] flex items-center justify-center text-[#F5F2EB] hover:border-[#C9A86A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {properties.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#A39E93]">
            Select up to 3 residences using the compare toggle on any property card.
          </div>
        ) : (
          <div className="overflow-x-auto p-6">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr>
                  <th className="w-44 pb-4 pr-4 text-xs font-medium text-[#9E998E] align-bottom">
                    Specification
                  </th>
                  {properties.map((prop) => (
                    <th key={prop.id} className="pb-4 px-3 align-top">
                      <div className="rounded-xl bg-[#15151B] border border-[#24242D] overflow-hidden">
                        <div className="aspect-[4/3] relative">
                          <PropertyImage
                            src={prop.images[0] || ''}
                            alt={prop.title}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => onRemove(prop.id)}
                            aria-label={`Remove ${prop.title} from comparison`}
                            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 border border-white/15 flex items-center justify-center text-white hover:border-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="p-3.5">
                          <div className="text-[11px] text-[#9E998E] font-normal">
                            {prop.referenceCode} · {prop.location}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectProperty(prop);
                            }}
                            className="font-display text-lg font-semibold text-[#F5F2EB] hover:text-[#C9A86A] text-left mt-0.5"
                          >
                            {prop.title}
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#202027] text-sm">
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E]">Valuation</td>
                  {properties.map((p) => (
                    <td key={p.id} className="py-3.5 px-3 font-semibold text-[#C9A86A] tabular-nums">
                      {formatPrice(p.price, p.listingType, currency)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E]">Price / Sq Ft</td>
                  {properties.map((p) => (
                    <td key={p.id} className="py-3.5 px-3 text-[#F5F2EB] tabular-nums">
                      {p.listingType === 'buy'
                        ? formatPrice(Math.round(p.price / Math.max(1, p.areaSqft)), 'buy', currency)
                        : 'Lease'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E]">Segment / Type</td>
                  {properties.map((p) => (
                    <td key={p.id} className="py-3.5 px-3 text-[#F5F2EB]">
                      {p.category} · {p.propertyType}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E]">Configuration</td>
                  {properties.map((p) => (
                    <td key={p.id} className="py-3.5 px-3 text-[#F5F2EB] tabular-nums">
                      {p.category === 'Commercial'
                        ? `${p.bathrooms} Washrooms`
                        : `${p.bedrooms} BHK · ${p.bathrooms} Baths`}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E]">Built-Up Area</td>
                  {properties.map((p) => (
                    <td key={p.id} className="py-3.5 px-3 text-[#F5F2EB] tabular-nums">
                      {formatNumber(p.areaSqft)} sq ft
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E]">Plot Area</td>
                  {properties.map((p) => (
                    <td key={p.id} className="py-3.5 px-3 text-[#F5F2EB] tabular-nums">
                      {formatNumber(p.lotSqft)} sq ft
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E]">Developer / Architect</td>
                  {properties.map((p) => (
                    <td key={p.id} className="py-3.5 px-3 text-[#D4CFC4]">
                      {p.architect}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E]">Year Built</td>
                  {properties.map((p) => (
                    <td key={p.id} className="py-3.5 px-3 text-[#F5F2EB] tabular-nums">
                      {p.yearBuilt}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E]">Est. EMI (20% Down, 8.65%)</td>
                  {properties.map((p) => {
                    const est = calculateMonthlyMortgage(p.price, 20, 8.65, 20);
                    return (
                      <td key={p.id} className="py-3.5 px-3 text-[#D4CFC4] tabular-nums">
                        {p.listingType === 'buy'
                          ? `${formatPrice(Math.round(est.monthlyPayment), 'buy', currency)} / mo`
                          : formatPrice(p.price, 'rent', currency)}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 text-xs text-[#9E998E] align-top">Signature Amenities</td>
                  {properties.map((p) => (
                    <td key={p.id} className="py-3.5 px-3 text-xs text-[#A39E93] leading-relaxed">
                      {p.amenities.slice(0, 4).join(' · ')}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  Calculator,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  GitCompare,
  Heart,
  MessageCircle,
  Play,
  Pause,
  X,
} from 'lucide-react';
import type { Property } from '../types/realEstate';
import { buildWhatsAppUrl, formatNumber, formatPrice } from '../utils/formatters';
import { PropertyImage } from './PropertyImage';
import { SinglePropertyMap } from './SinglePropertyMap';

interface PropertyDetailModalProps {
  property: Property | null;
  currency: string;
  isWishlisted: boolean;
  isCompared: boolean;
  onClose: () => void;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onCalculateMortgage: (price: number) => void;
}

export function PropertyDetailModal({
  property,
  currency,
  isWishlisted,
  isCompared,
  onClose,
  onToggleWishlist,
  onToggleCompare,
  onCalculateMortgage,
}: PropertyDetailModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'gallery' | 'virtual-tour'>('gallery');
  const [tourRoomIdx, setTourRoomIdx] = useState(0);
  const [panOffset, setPanOffset] = useState(50);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const dragStartX = useRef<number | null>(null);

  // Inquiry form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setActiveImageIdx(0);
    setViewMode('gallery');
    setTourRoomIdx(0);
    setPanOffset(50);
    setSubmitted(false);
    setFormError('');
  }, [property?.id]);

  // Smooth panoramic virtual tour pan
  useEffect(() => {
    if (viewMode !== 'virtual-tour' || !autoOrbit) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let frame = 0;
    let direction = 1;
    let current = panOffset;

    const step = () => {
      current += 0.08 * direction;
      if (current >= 85) direction = -1;
      if (current <= 15) direction = 1;
      setPanOffset(current);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [viewMode, autoOrbit]);

  if (!property) return null;

  const tourRooms =
    property.virtualTourRooms.length > 0
      ? property.virtualTourRooms
      : property.images.map((img, i) => ({
          name: i === 0 ? 'Main Reception' : `Architectural Wing ${i + 1}`,
          image: img,
          description: `${property.title} spatial perspective`,
        }));

  const currentTourRoom = tourRooms[tourRoomIdx] || tourRooms[0];

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          propertyTitle: property.title,
          inquiryType: 'viewing',
          name,
          email,
          phone,
          preferredDate,
          message:
            message.trim() ||
            `Private viewing inquiry for ${property.title} (${property.referenceCode}).`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Unable to submit request.');
      } else {
        setSubmitted(true);
        setName('');
        setEmail('');
        setPhone('');
        setPreferredDate('');
        setMessage('');
      }
    } catch {
      setFormError('Network error while sending inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md overflow-y-auto p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={property.title}
    >
      <div className="max-w-6xl mx-auto rounded-2xl bg-[#0F0F13] border border-[#26262E] overflow-hidden shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#22222A] bg-[#131318]">
          <div className="min-w-0">
            <div className="text-xs text-[#A39E93]">
              {property.referenceCode} · {property.location} · {property.propertyType}
            </div>
            <h2 className="font-display text-2xl md:text-3xl text-[#F5F2EB] truncate">
              {property.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleWishlist(property.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                isWishlisted
                  ? 'bg-[#C9A86A] text-[#0B0B0D] border-[#C9A86A]'
                  : 'border-[#2D2D36] text-[#F5F2EB] hover:border-[#C9A86A]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
              {isWishlisted ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(property.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                isCompared
                  ? 'bg-[#C9A86A] text-[#0B0B0D] border-[#C9A86A]'
                  : 'border-[#2D2D36] text-[#F5F2EB] hover:border-[#C9A86A]'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              {isCompared ? 'Comparing' : 'Compare'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close residence dossier"
              className="w-10 h-10 rounded-lg border border-[#2D2D36] flex items-center justify-center text-[#F5F2EB] hover:border-[#C9A86A] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Gallery & 360 Virtual Tour Switcher */}
        <div className="p-6 md:p-8 space-y-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div className="inline-flex p-1 rounded-lg bg-[#18181E] border border-[#282832]">
                <button
                  type="button"
                  onClick={() => setViewMode('gallery')}
                  className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'gallery'
                      ? 'bg-[#C9A86A] text-[#0B0B0D]'
                      : 'text-[#A39E93] hover:text-[#F5F2EB]'
                  }`}
                >
                  Editorial Gallery ({property.images.length})
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('virtual-tour')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'virtual-tour'
                      ? 'bg-[#C9A86A] text-[#0B0B0D]'
                      : 'text-[#A39E93] hover:text-[#F5F2EB]'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  360° Virtual Tour
                </button>
              </div>

              {viewMode === 'virtual-tour' && (
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#A39E93]">
                    Drag horizon or toggle auto-pan
                  </span>
                  <button
                    type="button"
                    onClick={() => setAutoOrbit((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2E2E38] text-xs text-[#F5F2EB] hover:border-[#C9A86A] whitespace-nowrap"
                  >
                    {autoOrbit ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {autoOrbit ? 'Pause Orbit' : 'Auto Orbit'}
                  </button>
                </div>
              )}
            </div>

            {viewMode === 'gallery' ? (
              <div className="space-y-3">
                <div className="relative aspect-[16/9] max-h-[480px] w-full rounded-xl overflow-hidden bg-[#17171C] border border-[#24242C]">
                  <PropertyImage
                    src={property.images[activeImageIdx] || property.images[0] || ''}
                    alt={`${property.title} view ${activeImageIdx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {property.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() =>
                          setActiveImageIdx((i) => (i - 1 + property.images.length) % property.images.length)
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 border border-white/15 flex items-center justify-center text-white hover:border-[#C9A86A] transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={() => setActiveImageIdx((i) => (i + 1) % property.images.length)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 border border-white/15 flex items-center justify-center text-white hover:border-[#C9A86A] transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {property.images.length > 1 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                    {property.images.map((img, idx) => (
                      <button
                        key={`${img}-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`aspect-[4/3] rounded-lg overflow-hidden border transition-all ${
                          activeImageIdx === idx
                            ? 'border-[#C9A86A] ring-1 ring-[#C9A86A]'
                            : 'border-[#25252D] opacity-70 hover:opacity-100'
                        }`}
                      >
                        <PropertyImage
                          src={img}
                          alt={`${property.title} thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Interactive Panoramic 360 Virtual Tour Viewport */
              <div className="space-y-4">
                <div
                  className="relative h-[420px] w-full rounded-xl overflow-hidden border border-[#C9A86A]/40 bg-[#121216] cursor-grab active:cursor-grabbing select-none"
                  onMouseDown={(e) => {
                    setAutoOrbit(false);
                    dragStartX.current = e.clientX;
                  }}
                  onMouseMove={(e) => {
                    if (dragStartX.current === null) return;
                    const delta = e.clientX - dragStartX.current;
                    dragStartX.current = e.clientX;
                    setPanOffset((prev) => Math.max(0, Math.min(100, prev - delta * 0.18)));
                  }}
                  onMouseUp={() => {
                    dragStartX.current = null;
                  }}
                  onMouseLeave={() => {
                    dragStartX.current = null;
                  }}
                >
                  <img
                    src={currentTourRoom.image}
                    alt={currentTourRoom.name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    style={{
                      objectPosition: `${panOffset}% center`,
                    }}
                    className="w-full h-full object-cover scale-[1.14] transition-[object-position] duration-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25 pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#DFC48F] font-mono-num">
                        360° Spatial Walkthrough · Room {tourRoomIdx + 1} of {tourRooms.length}
                      </div>
                      <h4 className="font-display text-2xl text-white mt-0.5">
                        {currentTourRoom.name}
                      </h4>
                      <p className="text-xs text-[#D4CFC4] max-w-xl mt-1">
                        {currentTourRoom.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Room Switcher Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {tourRooms.map((room, idx) => (
                    <button
                      key={room.name}
                      type="button"
                      onClick={() => {
                        setTourRoomIdx(idx);
                        setPanOffset(50);
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                        tourRoomIdx === idx
                          ? 'bg-[#C9A86A] text-[#0B0B0D] border-[#C9A86A]'
                          : 'bg-[#17171D] text-[#F5F2EB] border-[#282832] hover:border-[#C9A86A]/60'
                      }`}
                    >
                      {idx + 1}. {room.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Main 2-Column Content & Booking Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Details */}
            <div className="lg:col-span-7 space-y-8">
              {/* Price + Key Specs */}
              <div className="p-6 rounded-xl bg-[#15151A] border border-[#24242C]">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <div className="text-xs text-[#A39E93]">
                      {property.listingType === 'rent' ? 'Monthly Lease Valuation' : 'Asking Valuation'}
                    </div>
                    <div className="text-3xl font-semibold text-[#C9A86A] tabular-nums mt-1">
                      {formatPrice(property.price, property.listingType, currency)}
                    </div>
                  </div>

                  {property.listingType === 'buy' && (
                    <button
                      type="button"
                      onClick={() => {
                        onCalculateMortgage(property.price);
                        onClose();
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#C9A86A]/50 text-xs font-medium text-[#DFC48F] hover:bg-[#C9A86A]/10 transition-colors whitespace-nowrap"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      Estimate Monthly EMI
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 mt-5 border-t border-[#24242C]">
                  <div>
                    <div className="text-xs text-[#9E998E]">
                      {property.category === 'Commercial' ? 'Segment' : 'Configuration'}
                    </div>
                    <div className="text-lg font-medium text-[#F5F2EB] tabular-nums mt-0.5">
                      {property.category === 'Commercial'
                        ? property.propertyType
                        : `${property.bedrooms} BHK`}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#9E998E]">
                      {property.category === 'Commercial' ? 'Washrooms' : 'Bathrooms'}
                    </div>
                    <div className="text-lg font-medium text-[#F5F2EB] tabular-nums mt-0.5">
                      {property.bathrooms}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#9E998E]">Built-Up Area</div>
                    <div className="text-lg font-medium text-[#F5F2EB] tabular-nums mt-0.5">
                      {formatNumber(property.areaSqft)} sq ft
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#9E998E]">Year Built</div>
                    <div className="text-lg font-medium text-[#F5F2EB] tabular-nums mt-0.5">
                      {property.yearBuilt}
                    </div>
                  </div>
                </div>
              </div>

              {/* Architectural Overview */}
              <div>
                <h3 className="font-display text-2xl text-[#F5F2EB] mb-3">
                  Property Overview &amp; Title
                </h3>
                <p className="text-sm text-[#C7C2B8] leading-relaxed">
                  {property.description}
                </p>
                <div className="mt-4 text-xs text-[#9E998E]">
                  Developer / Architect: <span className="text-[#F5F2EB]">{property.architect}</span> · Plot Area:{' '}
                  <span className="text-[#F5F2EB] tabular-nums">
                    {formatNumber(property.lotSqft)} sq ft
                  </span>
                </div>
              </div>

              {/* Highlights */}
              <div>
                <h3 className="font-display text-2xl text-[#F5F2EB] mb-3">
                  Key Highlights
                </h3>
                <ul className="space-y-2.5">
                  {property.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#D4CFC4]">
                      <Check className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Amenities */}
              <div>
                <h3 className="font-display text-2xl text-[#F5F2EB] mb-3">
                  Infrastructure &amp; Amenities
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-sm text-[#D4CFC4]">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="py-2.5 px-3 rounded-lg bg-[#15151A] border border-[#24242C]"
                    >
                      {amenity}
                    </div>
                  ))}
                </div>
              </div>

              {/* Single Property Location Map */}
              <div>
                <h3 className="font-display text-2xl text-[#F5F2EB] mb-3">
                  Location &amp; Nearby Landmarks
                </h3>
                <SinglePropertyMap
                  title={property.title}
                  location={property.location}
                  coordinates={property.coordinates}
                />
              </div>
            </div>

            {/* Right Sticky Private Inquiry Module */}
            <div className="lg:col-span-5 lg:sticky lg:top-6 rounded-xl bg-[#15151A] border border-[#26262F] p-6 space-y-5">
              <div>
                <h3 className="font-display text-2xl text-[#F5F2EB]">
                  Schedule a Site Visit
                </h3>
                <p className="text-xs text-[#A39E93] mt-1">
                  Arrange a guided inspection for {property.title} ({property.referenceCode}).
                </p>
              </div>

              {submitted ? (
                <div className="p-5 rounded-xl bg-[#111A14] border border-[#2C4B34] text-sm text-[#D1EAD7] space-y-2">
                  <div className="font-semibold">Site Visit Request Confirmed</div>
                  <p className="text-xs text-[#A9CEB3]">
                    Our Kedgaon &amp; Ahilyanagar advisor has received your request and will confirm timing shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="text-xs underline text-[#DFC48F] pt-1"
                  >
                    Send another note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Kulkarni"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D0D11] border border-[#292932] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@domain.in"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D0D11] border border-[#292932] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Phone</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98220 00000"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D0D11] border border-[#292932] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Preferred Visit Date</label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#A39E93] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#0D0D11] border border-[#292932] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Questions or Requirements</label>
                    <textarea
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ask about NA/RERA title documents, bank loan tie-ups, or site inspection..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D0D11] border border-[#292932] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>

                  {formError && <p className="text-xs text-rose-400">{formError}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-sm font-semibold hover:bg-[#DFC48F] transition-colors disabled:opacity-60"
                  >
                    {submitting ? 'Sending Request...' : 'Request Site Visit'}
                  </button>
                </form>
              )}

              <div className="pt-4 border-t border-[#24242C]">
                <a
                  href={buildWhatsAppUrl(property.title, property.referenceCode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#2C2C35] text-xs font-semibold text-[#F5F2EB] hover:border-[#C9A86A] hover:text-[#DFC48F] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#C9A86A]" />
                  Inquire Instantly via WhatsApp Concierge
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

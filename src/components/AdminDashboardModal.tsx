import { useEffect, useState } from 'react';
import {
  Building2,
  Edit3,
  ImagePlus,
  Mail,
  MessageCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Inquiry,
  InquiryStatus,
  ListingType,
  Property,
  PropertyCategory,
  PropertyStatus,
  PropertyType,
} from '../types/realEstate';
import { buildWhatsAppUrl, formatPrice, isSafeDisplayUrl } from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface AdminDashboardModalProps {
  open: boolean;
  token: string;
  properties: Property[];
  presetImages: string[];
  currency: string;
  onClose: () => void;
  onRefreshPortfolio: () => Promise<void>;
}

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  location: 'Kedgaon, Ahilyanagar',
  city: 'Kedgaon',
  country: 'India',
  price: '12500000',
  listingType: 'buy' as ListingType,
  category: 'Residential' as PropertyCategory,
  propertyType: 'Villa / Bungalow' as PropertyType,
  status: 'available' as PropertyStatus,
  bedrooms: '3',
  bathrooms: '3',
  areaSqft: '2400',
  architect: 'Sahyadri Urban Studio',
  lat: '19.0642',
  lng: '74.7165',
  description: '',
  featured: true,
  trending: false,
  images: [] as string[],
};

export function AdminDashboardModal({
  open,
  token,
  properties,
  presetImages,
  currency,
  onClose,
  onRefreshPortfolio,
}: AdminDashboardModalProps) {
  const [activeTab, setActiveTab] = useState<'properties' | 'inquiries'>('properties');
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM, images: presetImages.slice(0, 2) });
  const [newImageUrl, setNewImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const fetchInquiries = async () => {
    setLoadingInquiries(true);
    try {
      const res = await fetch('/api/admin/inquiries', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setInquiries(data.inquiries || []);
      }
    } finally {
      setLoadingInquiries(false);
    }
  };

  useEffect(() => {
    if (open && token) {
      fetchInquiries();
    }
  }, [open, token]);

  if (!open) return null;

  const totalVolume = properties
    .filter((p) => p.listingType === 'buy')
    .reduce((acc, p) => acc + p.price, 0);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      images: presetImages.length > 0 ? [presetImages[0]] : [],
    });
    setErrorMessage('');
    setStatusMessage('');
    setShowEditor(true);
  };

  const openEditForm = (prop: Property) => {
    setEditingId(prop.id);
    setForm({
      title: prop.title,
      subtitle: prop.subtitle,
      location: prop.location,
      city: prop.city,
      country: prop.country,
      price: String(prop.price),
      listingType: prop.listingType,
      category: prop.category,
      propertyType: prop.propertyType,
      status: prop.status,
      bedrooms: String(prop.bedrooms),
      bathrooms: String(prop.bathrooms),
      areaSqft: String(prop.areaSqft),
      architect: prop.architect,
      lat: String(prop.coordinates.lat),
      lng: String(prop.coordinates.lng),
      description: prop.description,
      featured: prop.featured,
      trending: prop.trending,
      images: [...prop.images],
    });
    setErrorMessage('');
    setStatusMessage('');
    setShowEditor(true);
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!isSafeDisplayUrl(trimmed)) {
      setErrorMessage('Image URL must begin with https:// or be a verified studio asset.');
      return;
    }
    setErrorMessage('');
    setForm((prev) => ({
      ...prev,
      images: prev.images.includes(trimmed) ? prev.images : [...prev.images, trimmed],
    }));
    setNewImageUrl('');
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage('');
    setStatusMessage('');

    const payload = {
      title: form.title,
      subtitle: form.subtitle,
      location: form.location,
      city: form.city,
      country: form.country,
      price: Number(form.price),
      listingType: form.listingType,
      category: form.category,
      propertyType: form.propertyType,
      status: form.status,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      areaSqft: Number(form.areaSqft),
      architect: form.architect,
      coordinates: {
        lat: Number(form.lat),
        lng: Number(form.lng),
      },
      description: form.description,
      featured: form.featured,
      trending: form.trending,
      images: form.images,
    };

    try {
      const url = editingId ? `/api/admin/properties/${editingId}` : '/api/admin/properties';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Failed to save property.');
      } else {
        await onRefreshPortfolio();
        setShowEditor(false);
        setStatusMessage(editingId ? 'Property listing updated.' : 'New property published.');
      }
    } catch {
      setErrorMessage('Network error while saving property.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    const res = await fetch(`/api/admin/properties/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await onRefreshPortfolio();
      setStatusMessage('Property removed from portfolio.');
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((inq) => inq.id !== id));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md overflow-y-auto p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Administrator Dashboard"
    >
      <div className="max-w-6xl mx-auto rounded-2xl bg-[#0E0E12] border border-[#26262F] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#22222A] bg-[#141419]">
          <div>
            <div className="text-xs text-[#C9A86A] font-medium">
              Sahyadri Crest Realty · Kedgaon &amp; Ahilyanagar
            </div>
            <h2 className="font-display text-2xl md:text-3xl text-[#F5F2EB]">
              Inventory &amp; Client Inquiries
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin dashboard"
            className="w-10 h-10 rounded-lg border border-[#2D2D36] flex items-center justify-center text-[#F5F2EB] hover:border-[#C9A86A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#15151B] border border-[#24242C]">
              <div className="text-xs text-[#9E998E]">Active Listings</div>
              <div className="font-display text-3xl text-[#F5F2EB] tabular-nums mt-1">
                {properties.length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#15151B] border border-[#24242C]">
              <div className="text-xs text-[#9E998E]">For-Sale Inventory</div>
              <div className="font-display text-3xl text-[#C9A86A] tabular-nums mt-1">
                {formatPrice(totalVolume, 'buy', currency)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#15151B] border border-[#24242C]">
              <div className="text-xs text-[#9E998E]">Total Inquiries</div>
              <div className="font-display text-3xl text-[#F5F2EB] tabular-nums mt-1">
                {inquiries.length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#15151B] border border-[#24242C]">
              <div className="text-xs text-[#9E998E]">New Leads</div>
              <div className="font-display text-3xl text-[#DFC48F] tabular-nums mt-1">
                {inquiries.filter((i) => i.status === 'new').length}
              </div>
            </div>
          </div>

          {/* Workspace Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex p-1 rounded-lg bg-[#16161C] border border-[#262630]">
              <button
                type="button"
                onClick={() => setActiveTab('properties')}
                className={`px-4 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'properties'
                    ? 'bg-[#C9A86A] text-[#0B0B0D]'
                    : 'text-[#A39E93] hover:text-white'
                }`}
              >
                Properties &amp; Photos ({properties.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`px-4 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'inquiries'
                    ? 'bg-[#C9A86A] text-[#0B0B0D]'
                    : 'text-[#A39E93] hover:text-white'
                }`}
              >
                Inquiries &amp; Valuations ({inquiries.length})
              </button>
            </div>

            {activeTab === 'properties' && !showEditor && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-xs font-semibold hover:bg-[#DFC48F] transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Add Property Listing
              </button>
            )}
          </div>

          {statusMessage && (
            <div className="px-4 py-2.5 rounded-lg bg-[#131F16] border border-[#2E5238] text-xs text-[#BEE6C8]">
              {statusMessage}
            </div>
          )}

          {/* Properties Tab */}
          {activeTab === 'properties' && (
            showEditor ? (
              <form
                onSubmit={handleSaveProperty}
                className="rounded-xl bg-[#14141A] border border-[#262630] p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-[#22222A] pb-3">
                  <h3 className="font-display text-2xl text-[#F5F2EB]">
                    {editingId ? 'Edit Property Listing' : 'Publish New Property'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowEditor(false)}
                    className="text-xs text-[#A39E93] hover:text-white"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Property Title</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Locality (e.g. Kedgaon, Ahilyanagar)</label>
                    <input
                      type="text"
                      required
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-[#A39E93] mb-1">Headline Summary</label>
                    <input
                      type="text"
                      value={form.subtitle}
                      onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A39E93] mb-1">Price (INR ₹)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] tabular-nums focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Segment</label>
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({ ...form, category: e.target.value as PropertyCategory })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-xs text-[#F5F2EB]"
                      >
                        <option value="Residential">Residential</option>
                        <option value="Commercial">Commercial</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Mode</label>
                      <select
                        value={form.listingType}
                        onChange={(e) =>
                          setForm({ ...form, listingType: e.target.value as ListingType })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-xs text-[#F5F2EB]"
                      >
                        <option value="buy">For Sale</option>
                        <option value="rent">For Rent</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Type</label>
                      <select
                        value={form.propertyType}
                        onChange={(e) =>
                          setForm({ ...form, propertyType: e.target.value as PropertyType })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-xs text-[#F5F2EB]"
                      >
                        <option value="Villa / Bungalow">Villa / Bungalow</option>
                        <option value="Apartment">Apartment</option>
                        <option value="Row House">Row House</option>
                        <option value="Residential Plot">Residential Plot</option>
                        <option value="Commercial Office">Commercial Office</option>
                        <option value="Retail Showroom">Retail Showroom</option>
                        <option value="Commercial Complex">Commercial Complex</option>
                        <option value="Industrial / Warehouse">Industrial / Warehouse</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">BHK (0 if Commercial)</label>
                      <input
                        type="number"
                        min={0}
                        value={form.bedrooms}
                        onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Baths / Washrooms</label>
                      <input
                        type="number"
                        min={1}
                        value={form.bathrooms}
                        onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Area (Sq Ft)</label>
                      <input
                        type="number"
                        min={200}
                        value={form.areaSqft}
                        onChange={(e) => setForm({ ...form, areaSqft: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Latitude</label>
                      <input
                        type="number"
                        step="any"
                        value={form.lat}
                        onChange={(e) => setForm({ ...form, lat: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Longitude</label>
                      <input
                        type="number"
                        step="any"
                        value={form.lng}
                        onChange={(e) => setForm({ ...form, lng: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#A39E93] mb-1">Property Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>

                {/* Image Gallery Manager */}
                <div className="space-y-3 pt-2 border-t border-[#22222A]">
                  <div className="text-xs font-medium text-[#DFC48F]">
                    Gallery Images ({form.images.length})
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Add https:// image URL..."
                      className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg bg-[#0B0B0D] border border-[#282832] text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C9A86A]/60 text-xs font-medium text-[#DFC48F] hover:bg-[#C9A86A]/10"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Add URL
                    </button>
                  </div>

                  <div className="text-[11px] text-[#9E998E]">
                    Or toggle verified architectural photos:
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {presetImages.map((imgUrl, idx) => {
                      const selected = form.images.includes(imgUrl);
                      return (
                        <button
                          key={imgUrl}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: selected
                                ? prev.images.filter((i) => i !== imgUrl)
                                : [...prev.images, imgUrl],
                            }))
                          }
                          className={`aspect-[4/3] rounded-lg overflow-hidden border transition-all ${
                            selected
                              ? 'border-[#C9A86A] ring-2 ring-[#C9A86A]'
                              : 'border-[#25252E] opacity-55 hover:opacity-100'
                          }`}
                        >
                          <PropertyImage
                            src={imgUrl}
                            alt={`Preset ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Visibility Toggles */}
                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <label className="inline-flex items-center gap-2 text-xs text-[#F5F2EB] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="accent-[#C9A86A]"
                    />
                    Featured Listing
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-[#F5F2EB] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.trending}
                      onChange={(e) => setForm({ ...form, trending: e.target.checked })}
                      className="accent-[#C9A86A]"
                    />
                    Trending in Ahilyanagar
                  </label>
                </div>

                {errorMessage && <p className="text-xs text-rose-400">{errorMessage}</p>}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEditor(false)}
                    className="px-4 py-2 rounded-lg border border-[#2C2C35] text-xs text-[#F5F2EB]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-xs font-semibold hover:bg-[#DFC48F]"
                  >
                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Listing'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                {properties.map((prop) => (
                  <div
                    key={prop.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#14141A] border border-[#24242C]"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-20 h-14 rounded-lg overflow-hidden shrink-0 bg-[#1B1B22]">
                        <PropertyImage
                          src={prop.images[0] || ''}
                          alt={prop.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs text-[#9E998E]">
                          {prop.referenceCode} · {prop.category} · {prop.location} · {prop.listingType === 'rent' ? 'Rent' : 'Sale'}
                        </div>
                        <div className="font-display text-xl text-[#F5F2EB] truncate">
                          {prop.title}
                        </div>
                        <div className="text-xs font-medium text-[#C9A86A] tabular-nums">
                          {formatPrice(prop.price, prop.listingType, currency)} · {prop.images.length} photos
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(prop)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2C2C36] text-xs text-[#F5F2EB] hover:border-[#C9A86A]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProperty(prop.id)}
                        aria-label={`Delete ${prop.title}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#352428] text-xs text-rose-300 hover:border-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {/* Inquiries Tab */}
          {activeTab === 'inquiries' && (
            <div className="space-y-3">
              {loadingInquiries ? (
                <div className="p-8 text-center text-xs text-[#A39E93]">Loading inquiries...</div>
              ) : inquiries.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#A39E93] rounded-xl bg-[#14141A] border border-[#24242C]">
                  <Building2 className="w-8 h-8 text-[#C9A86A] mx-auto mb-2" />
                  No client inquiries or valuation leads yet.
                </div>
              ) : (
                inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-5 rounded-xl bg-[#14141A] border border-[#24242C] space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="text-xs text-[#C9A86A]">
                          {inq.inquiryType.toUpperCase()} · {new Date(inq.createdAt).toLocaleDateString()}
                          {inq.propertyTitle ? ` · ${inq.propertyTitle}` : ''}
                        </div>
                        <div className="font-display text-xl text-[#F5F2EB] mt-0.5">
                          {inq.name}
                        </div>
                        <div className="text-xs text-[#9E998E]">
                          {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            handleUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus)
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#0B0B0D] border border-[#2D2D36] text-xs text-[#F5F2EB]"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="scheduled">Scheduled</option>
                          <option value="archived">Archived</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq.id)}
                          aria-label="Delete inquiry"
                          className="p-2 rounded-lg border border-[#352428] text-rose-300 hover:border-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-[#D4CFC4] leading-relaxed">{inq.message}</p>

                    {inq.valuationDetails && (
                      <div className="text-xs text-[#A39E93] pt-2 border-t border-[#22222A]">
                        Property: {inq.valuationDetails.address} · Type: {inq.valuationDetails.propertyType} · Est: {inq.valuationDetails.estimatedValue} · Area: {inq.valuationDetails.areaSqft} sq ft
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <a
                        href={`mailto:${inq.email}?subject=${encodeURIComponent(
                          `Sahyadri Crest Realty — Regarding ${inq.propertyTitle || 'Your Inquiry'}`
                        )}`}
                        className="inline-flex items-center gap-1.5 text-xs text-[#DFC48F] hover:underline"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Reply by Email
                      </a>
                      <a
                        href={buildWhatsAppUrl(inq.propertyTitle || 'Property Inquiry')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#DFC48F] hover:underline"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Open WhatsApp
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

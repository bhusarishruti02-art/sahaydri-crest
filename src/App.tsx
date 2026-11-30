import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  GitCompare,
  Heart,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  Shield,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { AnimatedCounter } from './components/AnimatedCounter';
import { AuthModal } from './components/AuthModal';
import { ComparisonModal } from './components/ComparisonModal';
import { InteractivePortfolioMap } from './components/InteractivePortfolioMap';
import { MapsProviderWrapper } from './components/MapsProviderWrapper';
import { MortgageCalculator } from './components/MortgageCalculator';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { PropertyImage } from './components/PropertyImage';
import { SellWithUsSection } from './components/SellWithUsSection';
import { WishlistDrawer } from './components/WishlistDrawer';
import type {
  LuxuryProject,
  Property,
  Testimonial,
  UserAccount,
} from './types/realEstate';
import { buildWhatsAppUrl, formatPrice } from './utils/formatters';

const HERO_IMAGE = '/src/assets/images/kedgaon_hero_residence_1796030483457.jpg';

export default function App() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [projects, setProjects] = useState<LuxuryProject[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [presetImages, setPresetImages] = useState<string[]>([]);
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [portfolioError, setPortfolioError] = useState('');

  const [quotaExceeded, setQuotaExceeded] = useState(false);

  // Auth Session held in memory
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [guestWishlist, setGuestWishlist] = useState<string[]>([]);

  // Filters & Workspace State
  const [segmentFilter, setSegmentFilter] = useState<'all' | 'Residential' | 'Commercial'>('all');
  const [modeTab, setModeTab] = useState<'all' | 'buy' | 'rent' | 'featured' | 'trending'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [minBeds, setMinBeds] = useState(0);
  const [maxPriceFilter, setMaxPriceFilter] = useState(0);
  const [sortBy, setSortBy] = useState<'featured' | 'price-desc' | 'price-asc'>('featured');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [currency, setCurrency] = useState('INR');

  // Modals & Drawers
  const [selectedMapPropertyId, setSelectedMapPropertyId] = useState<string | null>(null);
  const [detailProperty, setDetailProperty] = useState<Property | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Mortgage / EMI Calculator State (INR baseline)
  const [calcPrice, setCalcPrice] = useState(18500000);
  const [calcDownPct, setCalcDownPct] = useState(20);
  const [calcRate, setCalcRate] = useState(8.65);
  const [calcYears, setCalcYears] = useState(20);

  // Concierge Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactError, setContactError] = useState('');

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const fetchPortfolio = useCallback(async () => {
    setLoadingPortfolio(true);
    setPortfolioError('');
    try {
      const res = await fetch('/api/portfolio');
      if (!res.ok) throw new Error('Failed to load portfolio');
      const data = await res.json();
      setProperties(data.properties || []);
      setProjects(data.projects || []);
      setTestimonials(data.testimonials || []);
      setPresetImages(data.presetImages || []);
      if (data.properties?.[0]?.id) {
        setSelectedMapPropertyId((prev) => prev || data.properties[0].id);
      }
    } catch {
      setPortfolioError('Unable to load property portfolio. Please refresh.');
    } finally {
      setLoadingPortfolio(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  const wishlistIds = currentUser ? currentUser.wishlist : guestWishlist;

  const handleToggleWishlist = async (propertyId: string) => {
    if (authToken && currentUser && currentUser.id !== 'env-admin') {
      try {
        const res = await fetch('/api/wishlist/toggle', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ propertyId }),
        });
        if (res.ok) {
          const data = await res.json();
          setCurrentUser((prev) => (prev ? { ...prev, wishlist: data.wishlist } : prev));
          return;
        }
      } catch {
        // Fallback locally
      }
    }
    setGuestWishlist((prev) =>
      prev.includes(propertyId) ? prev.filter((id) => id !== propertyId) : [...prev, propertyId]
    );
  };

  const handleToggleCompare = (propertyId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(propertyId)) return prev.filter((id) => id !== propertyId);
      if (prev.length >= 3) return [...prev.slice(1), propertyId];
      return [...prev, propertyId];
    });
  };

  const handleAuthenticated = (token: string, user: UserAccount) => {
    setAuthToken(token);
    setCurrentUser(user);
    if (user.role === 'admin') {
      setAdminModalOpen(true);
    }
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setAdminModalOpen(false);
  };

  const handleJumpToMortgage = (price: number) => {
    setCalcPrice(Math.min(80000000, Math.max(2500000, price)));
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleProjectInquiry = (projectTitle: string) => {
    setContactMessage(
      `I would like floor plans, RERA details, and pricing for ${projectTitle} in Ahilyanagar.`
    );
    document.getElementById('advisory')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    setContactSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType: 'general',
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          message: contactMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setContactError(data.error || 'Unable to send inquiry.');
      } else {
        setContactSubmitted(true);
        setContactName('');
        setContactEmail('');
        setContactPhone('');
        setContactMessage('');
      }
    } catch {
      setContactError('Network error while sending message.');
    } finally {
      setContactSubmitting(false);
    }
  };

  const uniqueAreas = useMemo(() => {
    const areas = Array.from(new Set(properties.map((p) => p.city)));
    return areas.sort();
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = properties.filter((p) => {
      if (segmentFilter !== 'all' && p.category !== segmentFilter) return false;
      if (modeTab === 'buy' && p.listingType !== 'buy') return false;
      if (modeTab === 'rent' && p.listingType !== 'rent') return false;
      if (modeTab === 'featured' && !p.featured) return false;
      if (modeTab === 'trending' && !p.trending) return false;
      if (locationFilter !== 'all' && p.city !== locationFilter) return false;
      if (typeFilter !== 'all' && p.propertyType !== typeFilter) return false;
      if (minBeds > 0 && p.bedrooms < minBeds) return false;
      if (maxPriceFilter > 0 && p.price > maxPriceFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.location} ${p.architect} ${p.propertyType} ${p.category} ${p.referenceCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [properties, segmentFilter, modeTab, locationFilter, typeFilter, minBeds, maxPriceFilter, searchQuery, sortBy]);

  const wishlistProperties = useMemo(
    () => properties.filter((p) => wishlistIds.includes(p.id)),
    [properties, wishlistIds]
  );

  const compareProperties = useMemo(
    () => properties.filter((p) => compareIds.includes(p.id)),
    [properties, compareIds]
  );

  const resetAllFilters = () => {
    setSegmentFilter('all');
    setModeTab('all');
    setSearchQuery('');
    setLocationFilter('all');
    setTypeFilter('all');
    setMinBeds(0);
    setMaxPriceFilter(0);
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F5F2EB] flex flex-col">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 glass-dark border-b border-[#1E1E24]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-wide text-[#F5F2EB] whitespace-nowrap shrink-0"
          >
            Sahyadri Crest
          </a>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B8B3A8]">
            <a href="#properties" className="hover:text-[#F5F2EB] transition-colors whitespace-nowrap shrink-0">
              Properties
            </a>
            <a href="#map-explorer" className="hover:text-[#F5F2EB] transition-colors whitespace-nowrap shrink-0">
              Map Explorer
            </a>
            <a href="#projects" className="hover:text-[#F5F2EB] transition-colors whitespace-nowrap shrink-0">
              Projects
            </a>
            <a href="#sell" className="hover:text-[#F5F2EB] transition-colors whitespace-nowrap shrink-0">
              Sell
            </a>
            <a href="#advisory" className="hover:text-[#F5F2EB] transition-colors whitespace-nowrap shrink-0">
              Contact
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu */}
          <div className="flex items-center gap-3 shrink-0">
            {currentUser?.role === 'admin' ? (
              <button
                type="button"
                onClick={() => setAdminModalOpen(true)}
                className="px-4 py-2 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-xs font-semibold hover:bg-[#DFC48F] transition-colors whitespace-nowrap shrink-0"
              >
                Admin Console
              </button>
            ) : currentUser ? (
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                className="px-4 py-2 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-xs font-semibold hover:bg-[#DFC48F] transition-colors whitespace-nowrap shrink-0"
              >
                Saved ({wishlistIds.length})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-4 py-2 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-xs font-semibold hover:bg-[#DFC48F] transition-colors whitespace-nowrap shrink-0"
              >
                Client Portal
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-10 h-10 rounded-lg border border-[#282830] flex items-center justify-center text-[#F5F2EB]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#1E1E24] bg-[#0E0E12] px-6 py-4 flex flex-col gap-3 text-sm text-[#D4CFC4]">
            <a href="#properties" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Properties
            </a>
            <a href="#map-explorer" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Map Explorer
            </a>
            <a href="#projects" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Projects
            </a>
            <a href="#sell" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Sell With Us
            </a>
            <a href="#advisory" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Contact
            </a>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Cinematic Animated Hero Section */}
        <section className="relative min-h-[82vh] flex items-end pb-14 pt-28 px-6 overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={HERO_IMAGE}
              alt="Contemporary residential bungalow in Kedgaon, Ahilyanagar at twilight"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/60 to-black/35" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto w-full space-y-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl space-y-5"
            >
              <div className="text-xs font-medium tracking-[0.2em] uppercase text-[#DFC48F]">
                Kedgaon · Savedi · Burudgaon Road · Station Road · Nagapur MIDC
              </div>
              <h1
                className="font-display font-semibold text-white leading-[1.05] text-balance"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4.4rem)' }}
              >
                Residential &amp; Commercial Properties in Kedgaon &amp; Ahilyanagar.
              </h1>
              <p className="text-base md:text-lg text-[#D8D3C8] max-w-2xl leading-relaxed">
                Buy, sell, or rent RERA-verified bungalows, apartments, highway retail showrooms, corporate offices, and MIDC complexes across Ahilyanagar’s highest-growth corridors.
              </p>

              <div className="pt-2">
                <a
                  href="#properties"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-sm font-semibold hover:bg-[#DFC48F] transition-colors whitespace-nowrap"
                >
                  Browse Properties
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </motion.div>

            {/* Floating Glassmorphism Quick Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="glass-dark rounded-2xl border border-white/12 p-4 md:p-5 shadow-2xl"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  document.getElementById('properties')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-4">
                  <label className="block text-[11px] uppercase tracking-wider text-[#A39E93] mb-1.5">
                    Locality or Keyword
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#C9A86A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Kedgaon, Savedi, Showroom, 3 BHK..."
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#0B0B0D]/80 border border-[#2B2B35] text-sm text-[#F5F2EB] placeholder:text-[#757168] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[11px] uppercase tracking-wider text-[#A39E93] mb-1.5">
                    Transaction Type
                  </label>
                  <select
                    value={modeTab === 'buy' || modeTab === 'rent' ? modeTab : 'all'}
                    onChange={(e) => setModeTab(e.target.value as 'all' | 'buy' | 'rent')}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D]/80 border border-[#2B2B35] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                  >
                    <option value="all">Buy &amp; Rent</option>
                    <option value="buy">Buy / Purchase</option>
                    <option value="rent">Rent / Lease</option>
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[11px] uppercase tracking-wider text-[#A39E93] mb-1.5">
                    Property Segment
                  </label>
                  <select
                    value={segmentFilter}
                    onChange={(e) =>
                      setSegmentFilter(e.target.value as 'all' | 'Residential' | 'Commercial')
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D]/80 border border-[#2B2B35] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                  >
                    <option value="all">Residential &amp; Commercial</option>
                    <option value="Residential">Residential Only</option>
                    <option value="Commercial">Commercial Only</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-sm font-semibold hover:bg-[#DFC48F] transition-colors whitespace-nowrap"
                  >
                    Search Listings
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </section>

        {/* Full-Width 4-Column Animated Statistics Strip */}
        <section className="border-y border-[#1E1E24] bg-[#0F0F13] py-10 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-display text-4xl md:text-5xl font-semibold text-[#C9A86A]">
                <AnimatedCounter target={480} prefix="₹" suffix=" Cr+" />
              </div>
              <div className="text-xs text-[#9E998E] mt-1.5">
                Transacted Ahilyanagar Volume
              </div>
            </div>
            <div>
              <div className="font-display text-4xl md:text-5xl font-semibold text-[#F5F2EB]">
                <AnimatedCounter target={185} suffix="+" />
              </div>
              <div className="text-xs text-[#9E998E] mt-1.5">
                Residential &amp; Commercial Closings
              </div>
            </div>
            <div>
              <div className="font-display text-4xl md:text-5xl font-semibold text-[#F5F2EB]">
                <AnimatedCounter target={14} />
              </div>
              <div className="text-xs text-[#9E998E] mt-1.5">
                Kedgaon &amp; Ahilyanagar Micro-Markets
              </div>
            </div>
            <div>
              <div className="font-display text-4xl md:text-5xl font-semibold text-[#DFC48F]">
                <AnimatedCounter target={100} suffix="%" />
              </div>
              <div className="text-xs text-[#9E998E] mt-1.5">
                Clear-Title &amp; RERA Verified Deeds
              </div>
            </div>
          </div>
        </section>

        {/* Properties Collection (#properties) */}
        <section id="properties" className="py-20 md:py-24 px-6 max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="text-xs font-medium tracking-[0.18em] uppercase text-[#C9A86A]">
                Verified Inventory
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-semibold text-[#F5F2EB] mt-2 text-balance">
                Kedgaon &amp; Ahilyanagar Listings
              </h2>
            </div>

            {/* Workspace Toolbar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#15151A] border border-[#272730] text-xs font-medium text-[#F5F2EB] hover:border-[#C9A86A] transition-colors whitespace-nowrap"
              >
                <Heart className="w-3.5 h-3.5 text-[#C9A86A]" />
                Wishlist ({wishlistIds.length})
              </button>
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#15151A] border border-[#272730] text-xs font-medium text-[#F5F2EB] hover:border-[#C9A86A] transition-colors whitespace-nowrap"
              >
                <GitCompare className="w-3.5 h-3.5 text-[#C9A86A]" />
                Compare ({compareIds.length}/3)
              </button>
              {currentUser ? (
                <div className="inline-flex items-center gap-2">
                  {currentUser.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => setAdminModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A1710] border border-[#C9A86A]/50 text-xs font-medium text-[#DFC48F] hover:bg-[#C9A86A]/15 whitespace-nowrap"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      Admin Dashboard
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15151A] border border-[#272730] text-xs text-[#A39E93] hover:text-white whitespace-nowrap"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#15151A] border border-[#272730] text-xs font-medium text-[#F5F2EB] hover:border-[#C9A86A] transition-colors whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5 text-[#C9A86A]" />
                  Sign In / Admin
                </button>
              )}
            </div>
          </div>

          {/* Segment + Mode Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[#1E1E24]">
            <div className="flex flex-wrap items-center gap-3">
              {/* Residential / Commercial Segment Toggle */}
              <div className="inline-flex p-1 rounded-lg bg-[#131317] border border-[#24242B]">
                {(
                  [
                    { key: 'all', label: 'All Segments' },
                    { key: 'Residential', label: 'Residential' },
                    { key: 'Commercial', label: 'Commercial' },
                  ] as const
                ).map((seg) => (
                  <button
                    key={seg.key}
                    type="button"
                    onClick={() => setSegmentFilter(seg.key)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      segmentFilter === seg.key
                        ? 'bg-[#F5F2EB] text-[#0B0B0D]'
                        : 'text-[#A39E93] hover:text-[#F5F2EB]'
                    }`}
                  >
                    {seg.label}
                  </button>
                ))}
              </div>

              {/* Buy / Rent / Featured Tabs */}
              <div className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-[#131317] border border-[#24242B]">
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'buy', label: 'For Sale' },
                    { key: 'rent', label: 'For Rent' },
                    { key: 'featured', label: 'Featured' },
                    { key: 'trending', label: 'Trending' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setModeTab(tab.key)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      modeTab === tab.key
                        ? 'bg-[#C9A86A] text-[#0B0B0D]'
                        : 'text-[#A39E93] hover:text-[#F5F2EB]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowAdvancedFilters((v) => !v)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#272730] text-xs font-medium text-[#F5F2EB] hover:border-[#C9A86A] whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#C9A86A]" />
                {showAdvancedFilters ? 'Hide Filters' : 'More Filters'}
              </button>

              <select
                aria-label="Sort properties"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-desc' | 'price-asc')}
                className="px-3.5 py-2 rounded-lg bg-[#131317] border border-[#272730] text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
              >
                <option value="featured">Featured First</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="price-asc">Price: Low to High</option>
              </select>
            </div>
          </div>

          {/* Expandable Advanced Filter Bar */}
          {showAdvancedFilters && (
            <div className="p-5 rounded-xl bg-[#131317] border border-[#24242C] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <div>
                <label className="block text-xs text-[#9E998E] mb-1.5">Ahilyanagar Locality</label>
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0B0D] border border-[#282831] text-xs text-[#F5F2EB]"
                >
                  <option value="all">All Localities</option>
                  {uniqueAreas.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#9E998E] mb-1.5">Property Type</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0B0D] border border-[#282831] text-xs text-[#F5F2EB]"
                >
                  <option value="all">All Types</option>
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
              <div>
                <label className="block text-xs text-[#9E998E] mb-1.5">Minimum BHK</label>
                <select
                  value={minBeds}
                  onChange={(e) => setMinBeds(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0B0D] border border-[#282831] text-xs text-[#F5F2EB]"
                >
                  <option value={0}>Any Configuration</option>
                  <option value={2}>2+ BHK</option>
                  <option value={3}>3+ BHK</option>
                  <option value={4}>4+ BHK</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#9E998E] mb-1.5">Max Budget (INR)</label>
                <select
                  value={maxPriceFilter}
                  onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0B0D] border border-[#282831] text-xs text-[#F5F2EB]"
                >
                  <option value={0}>No Maximum</option>
                  <option value={100000}>Up to ₹1 L / mo (Rent)</option>
                  <option value={15000000}>Up to ₹1.50 Cr</option>
                  <option value={25000000}>Up to ₹2.50 Cr</option>
                  <option value={40000000}>Up to ₹4.00 Cr</option>
                </select>
              </div>
              <div>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="w-full py-2 px-4 rounded-lg border border-[#2E2E38] text-xs text-[#DFC48F] hover:border-[#C9A86A]"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          )}

          {/* Property Grid */}
          {loadingPortfolio ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[440px] rounded-2xl bg-[#131317] border border-[#222229] animate-pulse"
                />
              ))}
            </div>
          ) : portfolioError ? (
            <div className="p-10 rounded-2xl bg-[#131317] border border-[#352428] text-center text-sm text-rose-300">
              {portfolioError}
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="p-14 rounded-2xl bg-[#131317] border border-[#24242C] text-center space-y-3">
              <h3 className="font-display text-2xl text-[#F5F2EB]">No Matching Properties</h3>
              <p className="text-sm text-[#A39E93] max-w-md mx-auto">
                Adjust your locality or budget filters to view all available residential and commercial listings across Kedgaon and Ahilyanagar.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-xs font-semibold"
              >
                Show All Properties
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  currency={currency}
                  isWishlisted={wishlistIds.includes(property.id)}
                  isCompared={compareIds.includes(property.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onToggleCompare={handleToggleCompare}
                  onOpenDetail={(prop) => setDetailProperty(prop)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Interactive Google Maps Portfolio Explorer (#map-explorer) */}
        <section id="map-explorer" className="py-20 px-6 bg-[#0E0E12] border-y border-[#1E1E24]">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="max-w-2xl">
              <div className="text-xs font-medium tracking-[0.18em] uppercase text-[#C9A86A]">
                Ahilyanagar Location Map
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-semibold text-[#F5F2EB] mt-2 text-balance">
                Kedgaon &amp; Nearby Micro-Market Map
              </h2>
              <p className="text-sm md:text-base text-[#A39E93] mt-3">
                Explore verified residential bungalows, apartments, retail showrooms, and MIDC hubs across Kedgaon, Burudgaon Road, Station Road, Savedi, and Nagapur.
              </p>
            </div>

            <MapsProviderWrapper>
              <InteractivePortfolioMap
                properties={filteredProperties.length > 0 ? filteredProperties : properties}
                selectedPropertyId={selectedMapPropertyId}
                onSelectProperty={setSelectedMapPropertyId}
                onOpenDetail={(prop) => setDetailProperty(prop)}
                currency={currency}
              />
            </MapsProviderWrapper>
          </div>
        </section>

        {/* Featured Luxury Developments (#projects) */}
        <section id="projects" className="py-20 md:py-24 px-6 max-w-7xl mx-auto space-y-10">
          <div className="max-w-2xl">
            <div className="text-xs font-medium tracking-[0.18em] uppercase text-[#C9A86A]">
              Upcoming &amp; Ready Developments
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-semibold text-[#F5F2EB] mt-2 text-balance">
              Signature Kedgaon &amp; Ahilyanagar Projects
            </h2>
            <p className="text-sm md:text-base text-[#A39E93] mt-3">
              MahaRERA-registered residential enclaves and Grade-A commercial hubs curated for end-users and investors.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="rounded-2xl bg-[#131317] border border-[#24242C] overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] relative bg-[#1A1A20]">
                  <PropertyImage
                    src={proj.image}
                    alt={proj.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 text-xs text-[#DFC48F]">
                    {proj.status} · {proj.completion}
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1 justify-between space-y-4">
                  <div>
                    <div className="text-xs text-[#9E998E]">
                      {proj.location} · {proj.architect}
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#F5F2EB] mt-1">
                      {proj.title}
                    </h3>
                    <p className="text-sm text-[#A39E93] mt-2 leading-relaxed">
                      {proj.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#222229] flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#9E998E]">Starting From</div>
                      <div className="text-base font-semibold text-[#C9A86A] tabular-nums">
                        {formatPrice(proj.startingPrice, 'buy', currency)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleProjectInquiry(proj.title)}
                      className="px-4 py-2 rounded-lg border border-[#2E2E38] text-xs font-semibold text-[#F5F2EB] hover:border-[#C9A86A] hover:text-[#DFC48F] transition-colors whitespace-nowrap"
                    >
                      Request Brochure
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Warm Alabaster Contrast Section: EMI Calculator */}
        <MortgageCalculator
          propertyPrice={calcPrice}
          downPaymentPct={calcDownPct}
          interestRate={calcRate}
          loanYears={calcYears}
          currency={currency}
          onChangePrice={setCalcPrice}
          onChangeDownPayment={setCalcDownPct}
          onChangeInterestRate={setCalcRate}
          onChangeLoanYears={setCalcYears}
          onChangeCurrency={setCurrency}
        />

        {/* Sell With Us Section */}
        <SellWithUsSection />

        {/* Client Endorsements & Contact Desk (#advisory) */}
        <section id="advisory" className="py-20 md:py-24 px-6 bg-[#0F0F14] border-t border-[#1E1E24]">
          <div className="max-w-7xl mx-auto space-y-16">
            <div>
              <div className="max-w-2xl mb-10">
                <div className="text-xs font-medium tracking-[0.18em] uppercase text-[#C9A86A]">
                  Client Stories
                </div>
                <h2 className="font-display text-4xl md:text-5xl font-semibold text-[#F5F2EB] mt-2 text-balance">
                  Trusted Across Ahilyanagar
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((t) => (
                  <blockquote
                    key={t.id}
                    className="p-7 rounded-2xl bg-[#14141A] border border-[#24242C] flex flex-col justify-between space-y-5"
                  >
                    <p className="font-display text-xl text-[#F5F2EB] leading-relaxed">
                      “{t.quote}”
                    </p>
                    <footer className="pt-4 border-t border-[#222229]">
                      <div className="text-sm font-semibold text-[#F5F2EB]">{t.name}</div>
                      <div className="text-xs text-[#9E998E] mt-0.5">
                        {t.role} · {t.city}
                      </div>
                      <div className="text-xs text-[#C9A86A] mt-1">{t.acquisition}</div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>

            {/* Direct Advisory Contact Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-8 border-t border-[#1F1F27]">
              <div className="lg:col-span-5 space-y-4">
                <div className="text-xs font-medium tracking-[0.18em] uppercase text-[#C9A86A]">
                  Kedgaon &amp; Savedi Offices
                </div>
                <h2 className="font-display text-4xl text-[#F5F2EB] text-balance">
                  Speak With Our Ahilyanagar Desk
                </h2>
                <p className="text-sm text-[#A39E93] leading-relaxed">
                  Visit our advisory office on Kedgaon Bypass Road or Savedi Pipeline Road for guided site tours, NA/RERA title verification, and commercial lease negotiations.
                </p>
                <div className="pt-2">
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg border border-[#C9A86A]/60 text-xs font-semibold text-[#DFC48F] hover:bg-[#C9A86A]/10 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message on WhatsApp
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl bg-[#14141A] border border-[#24242C] p-6 md:p-8">
                {contactSubmitted ? (
                  <div className="p-6 rounded-xl bg-[#111A14] border border-[#2C4B34] text-[#D1EAD7] space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Inquiry Received
                    </div>
                    <p className="text-xs text-[#A9CEB3]">
                      A Sahyadri Crest advisor in Ahilyanagar will reach out shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSubmitted(false)}
                      className="text-xs underline text-[#DFC48F] pt-1"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#A39E93] mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Amol Shinde"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#A39E93] mb-1">Email Address</label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="amol@domain.in"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Mobile / WhatsApp</label>
                      <input
                        type="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+91 98220 55100"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A39E93] mb-1">Requirement Details</label>
                      <textarea
                        rows={3}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Looking to buy/rent a 3 BHK in Kedgaon or a commercial showroom near Solapur Highway..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>

                    {contactError && <p className="text-xs text-rose-400">{contactError}</p>}

                    <button
                      type="submit"
                      disabled={contactSubmitting}
                      className="w-full py-3 px-6 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-sm font-semibold hover:bg-[#DFC48F] transition-colors disabled:opacity-60"
                    >
                      {contactSubmitting ? 'Dispatching Inquiry...' : 'Send Inquiry'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Luxury Footer */}
      <footer className="bg-[#08080A] border-t border-[#1D1D23] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <div className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Sahyadri Crest Realty
            </div>
            <p className="text-xs text-[#8C877E] mt-1">
              Kedgaon · Savedi · Burudgaon Road · Station Road · Nagapur MIDC, Ahilyanagar
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#A39E93]">
            <a href="#properties" className="hover:text-[#F5F2EB]">
              Properties
            </a>
            <a href="#map-explorer" className="hover:text-[#F5F2EB]">
              Map Explorer
            </a>
            <a href="#calculator" className="hover:text-[#F5F2EB]">
              EMI Calculator
            </a>
            <a href="#sell" className="hover:text-[#F5F2EB]">
              Sell With Us
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#DFC48F]"
            >
              Instagram
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#DFC48F]"
            >
              LinkedIn
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-[#18181D] flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#75716A]">
          <span>© 2026 Sahyadri Crest Realty, Ahilyanagar. All rights reserved.</span>
          <span>Residential &amp; Commercial Advisory · Clear-Title &amp; RERA Verified</span>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Sahyadri Crest Realty on WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#131317] border border-[#C9A86A] text-[#F5F2EB] text-xs font-semibold shadow-2xl hover:bg-[#C9A86A] hover:text-[#0B0B0D] transition-colors"
      >
        <MessageCircle className="w-4 h-4 text-[#C9A86A]" />
        <span className="hidden sm:inline">WhatsApp Desk</span>
      </a>

      {/* Modals & Drawers */}
      <MapsProviderWrapper>
        <PropertyDetailModal
          property={detailProperty}
          currency={currency}
          isWishlisted={detailProperty ? wishlistIds.includes(detailProperty.id) : false}
          isCompared={detailProperty ? compareIds.includes(detailProperty.id) : false}
          onClose={() => setDetailProperty(null)}
          onToggleWishlist={handleToggleWishlist}
          onToggleCompare={handleToggleCompare}
          onCalculateMortgage={handleJumpToMortgage}
        />
      </MapsProviderWrapper>

      <ComparisonModal
        properties={compareProperties}
        currency={currency}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onRemove={handleToggleCompare}
        onSelectProperty={(prop) => setDetailProperty(prop)}
      />

      <WishlistDrawer
        open={wishlistOpen}
        properties={wishlistProperties}
        currency={currency}
        onClose={() => setWishlistOpen(false)}
        onRemove={handleToggleWishlist}
        onOpenDetail={(prop) => setDetailProperty(prop)}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      {authToken && currentUser?.role === 'admin' && (
        <AdminDashboardModal
          open={adminModalOpen}
          token={authToken}
          properties={properties}
          presetImages={presetImages}
          currency={currency}
          onClose={() => setAdminModalOpen(false)}
          onRefreshPortfolio={fetchPortfolio}
        />
      )}
    </div>
  );
}

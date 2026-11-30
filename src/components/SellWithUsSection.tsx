import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export function SellWithUsSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [propertyType, setPropertyType] = useState('Villa / Bungalow');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [areaSqft, setAreaSqft] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType: 'valuation',
          name,
          email,
          phone,
          message:
            message.trim() ||
            `Property valuation & listing request for ${propertyType} at ${address}.`,
          valuationDetails: {
            address,
            propertyType,
            estimatedValue,
            areaSqft,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit valuation request.');
      } else {
        setSubmitted(true);
        setName('');
        setEmail('');
        setPhone('');
        setAddress('');
        setEstimatedValue('');
        setAreaSqft('');
        setMessage('');
      }
    } catch {
      setError('Network error while submitting request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="sell" className="py-20 md:py-24 px-6 bg-[#0B0B0D] border-t border-[#1D1D23]">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Advisory Narrative */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="text-xs font-medium tracking-[0.18em] uppercase text-[#C9A86A]">
              Sell or Lease Your Property
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-semibold text-[#F5F2EB] mt-2 text-balance">
              List Your Kedgaon &amp; Ahilyanagar Asset
            </h2>
            <p className="text-sm md:text-base text-[#A39E93] mt-3 leading-relaxed">
              From independent bungalows and NA plots in Kedgaon to highway showrooms, offices, and MIDC complexes across Ahilyanagar, we connect owners with verified buyers and corporate tenants.
            </p>
          </div>

          <div className="space-y-5 pt-4 border-t border-[#202027]">
            <div>
              <h3 className="text-base font-semibold text-[#F5F2EB]">
                01. On-Site Market Valuation
              </h3>
              <p className="text-xs text-[#9E998E] mt-1 leading-relaxed">
                Accurate micro-market pricing across Kedgaon, Savedi, Burudgaon Road, and Nagapur MIDC within 24 hours.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#F5F2EB]">
                02. Vetted Buyers &amp; Corporate Tenants
              </h3>
              <p className="text-xs text-[#9E998E] mt-1 leading-relaxed">
                Direct outreach to local families, NRI investors, banks, and expanding commercial enterprises.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#F5F2EB]">
                03. Legal, NA &amp; Registration Support
              </h3>
              <p className="text-xs text-[#9E998E] mt-1 leading-relaxed">
                End-to-end title search, 7/12 extract verification, bank loan coordination, and sub-registrar documentation.
              </p>
            </div>
          </div>
        </div>

        {/* Right Valuation Form */}
        <div className="lg:col-span-7 rounded-2xl bg-[#131317] border border-[#24242C] p-6 md:p-8">
          <h3 className="font-display text-2xl text-[#F5F2EB]">
            Request a Free Property Valuation
          </h3>
          <p className="text-xs text-[#9E998E] mt-1 mb-6">
            Submit residential or commercial property details for a confidential assessment.
          </p>

          {submitted ? (
            <div className="p-6 rounded-xl bg-[#111A14] border border-[#2C4B34] text-[#D1EAD7] space-y-2">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Property Submission Received
              </div>
              <p className="text-xs text-[#A9CEB3]">
                Our Kedgaon &amp; Ahilyanagar partner desk will contact you within 24 hours to schedule a site evaluation.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs underline text-[#DFC48F] pt-2"
              >
                Submit another property
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#A39E93] mb-1">Owner Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rajendra Patwardhan"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A39E93] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@domain.in"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#A39E93] mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98220 55100"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A39E93] mb-1">Property Type</label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                  >
                    <option value="Villa / Bungalow">Residential — Villa / Bungalow</option>
                    <option value="Apartment">Residential — Apartment / Flat</option>
                    <option value="Row House">Residential — Row House</option>
                    <option value="Residential Plot">Residential — NA Plot</option>
                    <option value="Commercial Office">Commercial — Office Space</option>
                    <option value="Retail Showroom">Commercial — Retail Showroom</option>
                    <option value="Commercial Complex">Commercial — Building / Complex</option>
                    <option value="Industrial / Warehouse">Commercial — MIDC / Warehouse</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#A39E93] mb-1">Property Locality / Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Kedgaon Devi Road, Near Solapur Bypass, Ahilyanagar"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#A39E93] mb-1">Expected Price / Rent</label>
                  <input
                    type="text"
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(e.target.value)}
                    placeholder="₹1.60 Cr or ₹65,000 / mo"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A39E93] mb-1">Built-up / Plot Area (sq ft)</label>
                  <input
                    type="text"
                    value={areaSqft}
                    onChange={(e) => setAreaSqft(e.target.value)}
                    placeholder="3,200 sq ft"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#A39E93] mb-1">Additional Details</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share road frontage, NA status, tenant occupancy, or preferred timeline..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0B0D] border border-[#282831] text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-6 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-sm font-semibold hover:bg-[#DFC48F] transition-colors disabled:opacity-60"
              >
                {submitting ? 'Submitting Valuation...' : 'Submit Property for Valuation'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

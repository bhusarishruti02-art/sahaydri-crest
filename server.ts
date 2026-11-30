import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  ASSET_IMAGES,
  createInquiryRecord,
  hashPassword,
  isValidImageUrl,
  loadDb,
  safeEqualSecret,
  sanitizeUser,
  saveDb,
  updateInquiryStatus,
  verifyPassword,
} from './server/store.ts';
import type {
  InquiryStatus,
  InquiryType,
  ListingType,
  Property,
  PropertyCategory,
  PropertyStatus,
  PropertyType,
} from './src/types/realEstate.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  role: 'member' | 'admin';
  exp: number;
}

interface AuthedRequest extends Request {
  auth?: TokenPayload;
}

function signToken(payload: Omit<TokenPayload, 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as TokenPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  req.auth = payload;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.auth?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required' });
      return;
    }
    next();
  });
}

function cleanStr(val: unknown, maxLen = 400): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

const VALID_LISTING_TYPES: ListingType[] = ['buy', 'rent'];
const VALID_CATEGORIES: PropertyCategory[] = ['Residential', 'Commercial'];
const VALID_PROPERTY_TYPES: PropertyType[] = [
  'Villa / Bungalow',
  'Apartment',
  'Row House',
  'Residential Plot',
  'Commercial Office',
  'Retail Showroom',
  'Commercial Complex',
  'Industrial / Warehouse',
];
const VALID_PROPERTY_STATUSES: PropertyStatus[] = ['available', 'reserved', 'sold'];
const VALID_INQUIRY_TYPES: InquiryType[] = ['viewing', 'general', 'valuation', 'whatsapp'];
const VALID_INQUIRY_STATUSES: InquiryStatus[] = ['new', 'contacted', 'scheduled', 'archived'];

async function startServer() {
  loadDb();
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/portfolio', (_req, res) => {
    const db = loadDb();
    res.json({
      properties: db.properties,
      projects: db.projects,
      testimonials: db.testimonials,
      presetImages: Object.values(ASSET_IMAGES),
    });
  });

  app.get('/api/properties', (req, res) => {
    const db = loadDb();
    let list = [...db.properties];

    const listingType = cleanStr(req.query.listingType, 20);
    const category = cleanStr(req.query.category, 30);
    const propertyType = cleanStr(req.query.propertyType, 40);
    const location = cleanStr(req.query.location, 80).toLowerCase();
    const search = cleanStr(req.query.search, 120).toLowerCase();
    const minPrice = Number(req.query.minPrice || 0);
    const maxPrice = Number(req.query.maxPrice || 0);
    const minBeds = Number(req.query.minBeds || 0);
    const featured = req.query.featured === 'true';
    const trending = req.query.trending === 'true';

    if (listingType && listingType !== 'all') {
      list = list.filter((p) => p.listingType === listingType);
    }
    if (category && category !== 'all') {
      list = list.filter((p) => p.category === category);
    }
    if (propertyType && propertyType !== 'all') {
      list = list.filter((p) => p.propertyType === propertyType);
    }
    if (location && location !== 'all') {
      list = list.filter(
        (p) =>
          p.location.toLowerCase().includes(location) ||
          p.city.toLowerCase().includes(location) ||
          p.country.toLowerCase().includes(location)
      );
    }
    if (search) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.location.toLowerCase().includes(search) ||
          p.architect.toLowerCase().includes(search) ||
          p.referenceCode.toLowerCase().includes(search) ||
          p.propertyType.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search)
      );
    }
    if (minPrice > 0) list = list.filter((p) => p.price >= minPrice);
    if (maxPrice > 0) list = list.filter((p) => p.price <= maxPrice);
    if (minBeds > 0) list = list.filter((p) => p.bedrooms >= minBeds);
    if (featured) list = list.filter((p) => p.featured);
    if (trending) list = list.filter((p) => p.trending);

    res.json({ properties: list });
  });

  app.get('/api/auth/admin-status', (_req, res) => {
    const db = loadDb();
    const hasAdmin = db.users.some((u) => u.role === 'admin');
    const envConfigured = Boolean((process.env.ADMIN_PASSCODE || '').trim());
    res.json({ claimed: hasAdmin, envConfigured });
  });

  app.post('/api/auth/register', (req, res) => {
    const name = cleanStr(req.body?.name, 80);
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    const db = loadDb();
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser = {
      id: `usr-${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      role: 'member' as const,
      wishlist: [],
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDb(db);

    const token = signToken({
      sub: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    });

    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const db = loadDb();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    res.json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/claim-admin', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      res.status(403).json({ error: 'Admin passcode is managed via server environment.' });
      return;
    }

    const db = loadDb();
    if (db.users.some((u) => u.role === 'admin')) {
      res.status(409).json({ error: 'Administrator account has already been claimed.' });
      return;
    }

    const name = cleanStr(req.body?.name, 80) || 'Managing Partner';
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Valid administrator email is required.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Administrator password must be 8–128 characters.' });
      return;
    }
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'Email is already registered as a member. Use a dedicated admin email.' });
      return;
    }

    const adminUser = {
      id: `adm-${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      role: 'admin' as const,
      wishlist: [],
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(adminUser);
    saveDb(db);

    const token = signToken({
      sub: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: 'admin',
    });

    res.status(201).json({ token, user: sanitizeUser(adminUser) });
  });

  app.post('/api/auth/admin-passcode', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';

    if (!envPasscode) {
      res.status(400).json({ error: 'Server passcode is not configured; sign in with claimed admin credentials.' });
      return;
    }
    if (!passcode || !safeEqualSecret(passcode, envPasscode)) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }

    const token = signToken({
      sub: 'env-admin',
      email: 'director@sahyadricrest.in',
      name: 'Managing Partner',
      role: 'admin',
    });

    res.json({
      token,
      user: {
        id: 'env-admin',
        name: 'Managing Partner',
        email: 'director@sahyadricrest.in',
        role: 'admin',
        wishlist: [],
        createdAt: new Date().toISOString(),
      },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.auth!;
    if (auth.sub === 'env-admin') {
      res.json({
        user: {
          id: 'env-admin',
          name: auth.name,
          email: auth.email,
          role: 'admin',
          wishlist: [],
          createdAt: new Date().toISOString(),
        },
      });
      return;
    }

    const db = loadDb();
    const user = db.users.find((u) => u.id === auth.sub);
    if (!user) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  });

  app.post('/api/wishlist/toggle', requireAuth, (req: AuthedRequest, res) => {
    const propertyId = cleanStr(req.body?.propertyId, 80);
    if (!propertyId) {
      res.status(400).json({ error: 'propertyId is required.' });
      return;
    }
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.auth!.sub);
    if (!user) {
      res.json({ wishlist: [propertyId] });
      return;
    }
    const exists = user.wishlist.includes(propertyId);
    user.wishlist = exists
      ? user.wishlist.filter((id) => id !== propertyId)
      : [...user.wishlist, propertyId];
    saveDb(db);
    res.json({ wishlist: user.wishlist });
  });

  app.post('/api/inquiries', (req, res) => {
    const name = cleanStr(req.body?.name, 100);
    const email = cleanStr(req.body?.email, 160);
    const phone = cleanStr(req.body?.phone, 40);
    const message = cleanStr(req.body?.message, 1500);
    const propertyId = cleanStr(req.body?.propertyId, 80) || undefined;
    const propertyTitle = cleanStr(req.body?.propertyTitle, 160) || undefined;
    const preferredDate = cleanStr(req.body?.preferredDate, 40) || undefined;
    const rawType = cleanStr(req.body?.inquiryType, 30) as InquiryType;
    const inquiryType: InquiryType = VALID_INQUIRY_TYPES.includes(rawType) ? rawType : 'general';

    if (name.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (message.length < 4) {
      res.status(400).json({ error: 'Please include brief details about your inquiry.' });
      return;
    }

    let valuationDetails;
    if (req.body?.valuationDetails && typeof req.body.valuationDetails === 'object') {
      valuationDetails = {
        address: cleanStr(req.body.valuationDetails.address, 200),
        propertyType: cleanStr(req.body.valuationDetails.propertyType, 60),
        estimatedValue: cleanStr(req.body.valuationDetails.estimatedValue, 50),
        areaSqft: cleanStr(req.body.valuationDetails.areaSqft, 30),
      };
    }

    const inquiry = createInquiryRecord({
      propertyId,
      propertyTitle,
      inquiryType,
      name,
      email,
      phone,
      message,
      preferredDate,
      valuationDetails,
    });

    res.status(201).json({ inquiry });
  });

  app.post('/api/admin/properties', requireAdmin, (req, res) => {
    const title = cleanStr(req.body?.title, 120);
    const subtitle = cleanStr(req.body?.subtitle, 200);
    const location = cleanStr(req.body?.location, 120);
    const city = cleanStr(req.body?.city, 80) || location.split(',')[0]?.trim() || 'Kedgaon';
    const country = cleanStr(req.body?.country, 80) || 'India';
    const price = Number(req.body?.price);
    const listingType = VALID_LISTING_TYPES.includes(req.body?.listingType) ? req.body.listingType : 'buy';
    const category = VALID_CATEGORIES.includes(req.body?.category) ? req.body.category : 'Residential';
    const propertyType = VALID_PROPERTY_TYPES.includes(req.body?.propertyType)
      ? req.body.propertyType
      : category === 'Commercial'
        ? 'Commercial Office'
        : 'Villa / Bungalow';
    const status = VALID_PROPERTY_STATUSES.includes(req.body?.status) ? req.body.status : 'available';
    const bedrooms = Math.max(0, Math.min(30, Number(req.body?.bedrooms ?? (category === 'Commercial' ? 0 : 3))));
    const bathrooms = Math.max(1, Math.min(35, Number(req.body?.bathrooms || 3)));
    const areaSqft = Math.max(200, Math.min(200000, Number(req.body?.areaSqft || 2400)));
    const lotSqft = Math.max(200, Math.min(2000000, Number(req.body?.lotSqft || areaSqft)));
    const yearBuilt = Math.max(1950, Math.min(2030, Number(req.body?.yearBuilt || 2025)));
    const architect = cleanStr(req.body?.architect, 100) || 'Sahyadri Urban Studio';
    const description = cleanStr(req.body?.description, 2500);
    const lat = Number(req.body?.coordinates?.lat ?? 19.0642);
    const lng = Number(req.body?.coordinates?.lng ?? 74.7165);

    if (title.length < 3 || location.length < 2 || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Valid title, location, and positive price are required.' });
      return;
    }

    const rawImages = Array.isArray(req.body?.images) ? req.body.images : [];
    const validImages: string[] = rawImages
      .filter((u: unknown): u is string => typeof u === 'string' && isValidImageUrl(u))
      .slice(0, 10);
    if (validImages.length === 0) {
      validImages.push(
        category === 'Commercial' ? ASSET_IMAGES.commercialPlaza : ASSET_IMAGES.kedgaonHero
      );
    }

    const rawAmenities = Array.isArray(req.body?.amenities) ? req.body.amenities : [];
    const amenities = rawAmenities
      .map((a: unknown) => cleanStr(a, 50))
      .filter(Boolean)
      .slice(0, 12);

    const rawHighlights = Array.isArray(req.body?.highlights) ? req.body.highlights : [];
    const highlights = rawHighlights
      .map((h: unknown) => cleanStr(h, 160))
      .filter(Boolean)
      .slice(0, 8);

    const db = loadDb();
    const newProperty: Property = {
      id: `prop-${crypto.randomBytes(5).toString('hex')}`,
      referenceCode: `SCR-${Math.floor(600 + Math.random() * 390)}`,
      title,
      subtitle: subtitle || `${category} ${propertyType} in ${location}`,
      location,
      city,
      country,
      coordinates: {
        lat: Number.isFinite(lat) ? lat : 19.0642,
        lng: Number.isFinite(lng) ? lng : 74.7165,
      },
      price,
      listingType,
      category,
      propertyType,
      status,
      bedrooms,
      bathrooms,
      areaSqft,
      lotSqft,
      yearBuilt,
      architect,
      description:
        description || `${title} is a clear-title ${category.toLowerCase()} property located in ${location}.`,
      highlights:
        highlights.length > 0
          ? highlights
          : ['Clear title & verified documentation', 'Prime Ahilyanagar connectivity'],
      amenities:
        amenities.length > 0 ? amenities : ['Dedicated Parking', '24/7 Power & Water'],
      images: validImages,
      virtualTourRooms: validImages.slice(0, 3).map((img, idx) => ({
        name: idx === 0 ? 'Primary Frontage' : idx === 1 ? 'Interior Hall' : 'Outdoor Zone',
        image: img,
        description: `${title} visual walkthrough.`,
      })),
      featured: Boolean(req.body?.featured),
      trending: Boolean(req.body?.trending),
      createdAt: new Date().toISOString(),
    };

    db.properties.unshift(newProperty);
    saveDb(db);
    res.status(201).json({ property: newProperty });
  });

  app.put('/api/admin/properties/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const index = db.properties.findIndex((p) => p.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }

    const existing = db.properties[index];
    const title = cleanStr(req.body?.title, 120) || existing.title;
    const subtitle = cleanStr(req.body?.subtitle, 200) || existing.subtitle;
    const location = cleanStr(req.body?.location, 120) || existing.location;
    const price = Number(req.body?.price);
    const listingType = VALID_LISTING_TYPES.includes(req.body?.listingType)
      ? req.body.listingType
      : existing.listingType;
    const category = VALID_CATEGORIES.includes(req.body?.category)
      ? req.body.category
      : existing.category;
    const propertyType = VALID_PROPERTY_TYPES.includes(req.body?.propertyType)
      ? req.body.propertyType
      : existing.propertyType;
    const status = VALID_PROPERTY_STATUSES.includes(req.body?.status) ? req.body.status : existing.status;

    const rawImages = Array.isArray(req.body?.images) ? req.body.images : existing.images;
    const validImages: string[] = rawImages
      .filter((u: unknown): u is string => typeof u === 'string' && isValidImageUrl(u))
      .slice(0, 10);

    const updated: Property = {
      ...existing,
      title,
      subtitle,
      location,
      city: cleanStr(req.body?.city, 80) || existing.city,
      country: cleanStr(req.body?.country, 80) || existing.country,
      price: Number.isFinite(price) && price > 0 ? price : existing.price,
      listingType,
      category,
      propertyType,
      status,
      bedrooms: Number.isFinite(Number(req.body?.bedrooms)) ? Number(req.body.bedrooms) : existing.bedrooms,
      bathrooms: Number.isFinite(Number(req.body?.bathrooms)) ? Number(req.body.bathrooms) : existing.bathrooms,
      areaSqft: Number.isFinite(Number(req.body?.areaSqft)) ? Number(req.body.areaSqft) : existing.areaSqft,
      architect: cleanStr(req.body?.architect, 100) || existing.architect,
      description: cleanStr(req.body?.description, 2500) || existing.description,
      coordinates: {
        lat: Number.isFinite(Number(req.body?.coordinates?.lat))
          ? Number(req.body.coordinates.lat)
          : existing.coordinates.lat,
        lng: Number.isFinite(Number(req.body?.coordinates?.lng))
          ? Number(req.body.coordinates.lng)
          : existing.coordinates.lng,
      },
      images: validImages.length > 0 ? validImages : existing.images,
      featured: typeof req.body?.featured === 'boolean' ? req.body.featured : existing.featured,
      trending: typeof req.body?.trending === 'boolean' ? req.body.trending : existing.trending,
    };

    db.properties[index] = updated;
    saveDb(db);
    res.json({ property: updated });
  });

  app.delete('/api/admin/properties/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const before = db.properties.length;
    db.properties = db.properties.filter((p) => p.id !== req.params.id);
    if (db.properties.length === before) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    saveDb(db);
    res.json({ deleted: true });
  });

  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    const db = loadDb();
    res.json({ inquiries: db.inquiries });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const status = cleanStr(req.body?.status, 30) as InquiryStatus;
    if (!VALID_INQUIRY_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }
    const updated = updateInquiryStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ inquiry: updated });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const before = db.inquiries.length;
    db.inquiries = db.inquiries.filter((i) => i.id !== req.params.id);
    if (db.inquiries.length === before) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    saveDb(db);
    res.json({ deleted: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sahyadri Crest Realty server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

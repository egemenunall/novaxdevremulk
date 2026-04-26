import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

function loadEnvLocal() {
  const envPath = path.join(repoRoot, '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function required(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Eksik env: ${name}`);
  return v;
}

function toIsoDate(input) {
  const [day, month, year] = input.split('.');
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

function toPriceNumber(input) {
  return Number(input.replace(/[^\d]/g, ''));
}

function normalizeLocation(input) {
  return input.replace('\\', '/').replace(/\s+/g, ' ').trim();
}

function shuffle(arr) {
  const next = [...arr];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

const rawListings = [
  { contractNo: 'NO0011', propertyType: 'Devremülk', facilityName: 'Valide Sultan Tesisleri', titleDeedStatus: 'Sözleşme', roomType: '4+1 kişilik', areaM2: '85m', season: 'Y.Kırmızı', status: 'Kullanıma hazır', location: 'Ankara/Ayaş', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '06.04.2026', price: '1.850.000 TL' },
  { contractNo: 'NO0012', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '4+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '07.04.2026', price: '1.500.000₺' },
  { contractNo: 'NO013', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '07.04.2026', price: '1.000.000₺' },
  { contractNo: 'NO0014', propertyType: 'Devremülk', facilityName: 'Valide Sultan Tesisleri', titleDeedStatus: 'Sözleşmeli', roomType: '2+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Ankara\\Ayaş', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '07.04.2026', price: '1.200.000₺' },
  { contractNo: 'NO0016', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '11.04.2026', price: '1.000.000₺' },
  { contractNo: 'NO0017', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Tapulu', roomType: '4+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '13.04.2026', price: '1.500.000₺' },
  { contractNo: 'NO0018', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '14.04.2026', price: '6.000.000₺' },
  { contractNo: 'NO0010', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '2+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '04.04.2026', price: '550.000₺' },
  { contractNo: 'NO0020', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', areaM2: '85m', season: 'Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '20.04.2026', price: '600.000₺' },
  { contractNo: 'NO0021', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '2+1 kişilik', areaM2: '85m', season: 'Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '21.04.2026', price: '1.450.000₺' },
  { contractNo: 'NO0019', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '2+1 kişilik', areaM2: '85m', season: 'Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '14.04.2026', price: '1.450.000₺' },
  { contractNo: 'NO0022', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Tapulu', roomType: '4+1 kişilik', areaM2: '85m', season: 'Beyaz Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '21.04.2026', price: '1.800.000₺' },
  { contractNo: 'NO0023', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '22.04.2026', price: '1.900.000₺' },
  { contractNo: 'NO0024', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '24.04.2026', price: '1.000.000₺' },
  { contractNo: 'NO0025', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '24.04.2026', price: '1.000.000₺' },
  { contractNo: 'NO0026', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '24.04.2026', price: '1.000.000₺' },
  { contractNo: 'NO0027', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '24.04.2026', price: '1.000.000₺' },
  { contractNo: 'NO0028', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '24.04.2026', price: '1.000.000₺' },
  { contractNo: 'NO0029', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '6+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 1 hafta', date: '24.04.2026', price: '1.000.000₺' },
  { contractNo: 'NO0030', propertyType: 'Devremülk', facilityName: 'Yalova termal city', titleDeedStatus: 'Sözleşmeli', roomType: '2+1 kişilik', areaM2: '85m', season: 'Yüksek Kırmızı Dönem', status: 'Kullanıma hazır', location: 'Yalova/Akköy', view: 'doğa ve Bahçe Manzarası', dues: 'Uygun', furnished: 'eşyalı', usageRight: 'Her yıl 2 hafta', date: '24.04.2026', price: '1.400.000₺' },
];

loadEnvLocal();

const supabase = createClient(
  required('NEXT_PUBLIC_SUPABASE_URL'),
  required('SUPABASE_SERVICE_ROLE_KEY'),
  { auth: { persistSession: false, autoRefreshToken: false } }
);

async function main() {
  const { data: media, error: mediaErr } = await supabase
    .from('media_library')
    .select('file_url')
    .order('created_at', { ascending: false });

  if (mediaErr) {
    console.error('Medya kütüphanesi okunamadı:', mediaErr);
    process.exit(1);
  }

  const mediaUrls = (media ?? []).map((m) => m.file_url).filter(Boolean);
  if (mediaUrls.length < 5) {
    console.error(
      `Medya kütüphanesinde en az 5 görsel gerekli. Bulunan: ${mediaUrls.length}`
    );
    process.exit(1);
  }

  const listingsPayload = rawListings.map((item) => ({
    name: `${item.facilityName} - ${item.contractNo}`,
    description: `${item.propertyType} | ${item.roomType} | ${normalizeLocation(item.location)} | ${item.status}`,
    price: toPriceNumber(item.price),
    period: item.season,
    listing_date: toIsoDate(item.date),
    is_featured: false,
    details: {
      contract_no: item.contractNo,
      property_type: item.propertyType,
      facility_name: item.facilityName,
      title_deed_status: item.titleDeedStatus,
      room_type: item.roomType,
      area_m2: item.areaM2,
      season: item.season,
      capacity: item.roomType,
      status: item.status,
      location: normalizeLocation(item.location),
      view: item.view,
      dues: item.dues,
      furnished: item.furnished,
      usage_right: item.usageRight,
    },
  }));

  const { data: insertedListings, error: insertErr } = await supabase
    .from('listings')
    .insert(listingsPayload)
    .select('id,name');

  if (insertErr) {
    console.error('İlan ekleme hatası:', insertErr);
    process.exit(1);
  }

  const imageRows = [];
  for (const listing of insertedListings ?? []) {
    const selected = shuffle(mediaUrls).slice(0, 5);
    selected.forEach((url, order) => {
      imageRows.push({
        listing_id: listing.id,
        image_url: url,
        order,
      });
    });
  }

  const { error: imageErr } = await supabase
    .from('listing_images')
    .insert(imageRows);

  if (imageErr) {
    console.error('İlan görselleri ekleme hatası:', imageErr);
    process.exit(1);
  }

  console.log(`Eklenen ilan sayısı: ${insertedListings?.length ?? 0}`);
  console.log(`Eklenen görsel sayısı: ${imageRows.length}`);
  console.log('İşlem tamamlandı.');
}

main().catch((err) => {
  console.error('Beklenmeyen hata:', err);
  process.exit(1);
});

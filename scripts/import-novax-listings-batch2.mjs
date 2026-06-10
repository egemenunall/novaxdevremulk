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
  { contractNo: 'NO0032', facilityName: 'Aydın Termal', titleDeedStatus: 'Tapulu', roomType: '1+1 kişilik', season: 'Kırmızı Dönem', location: 'Afyonkarahisar Gazlıgöl', date: '26.04.2026', price: '1.600.000₺' },
  { contractNo: 'NO0033', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '2+1 kişilik', season: 'yüksek Kırmızı Dönem', location: 'Yalova akköy', date: '28.04.2026', price: '1.600.000₺' },
  { contractNo: 'NO0034', facilityName: 'termacity', titleDeedStatus: 'sözleşmeli', roomType: '2+1 kişilik', season: 'Kırmızı Dönem', location: 'Afyonkarahisar Gazlıgöl', date: '29.04.2026', price: '1.850.000₺' },
  { contractNo: 'NO0035', facilityName: 'Aydın Termal', titleDeedStatus: 'Tapulu', roomType: '2+1 kişilik', season: 'Kırmızı Dönem', location: 'Yalova akköy', date: '01.05.2026', price: '1.200.000₺' },
  { contractNo: 'NO0036', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '4+1 kişilik', season: 'Kırmızı Dönem', location: 'Yalova akköy', date: '01.05.2026', price: '400.000₺' },
  { contractNo: 'NO0037', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '2+1 kişilik', season: 'Kırmızı Dönem', location: 'Yalova akköy', date: '03.05.2026', price: '1.400.000₺' },
  { contractNo: 'NO0038', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '2+1 kişilik', season: 'Kırmızı Dönem', location: 'Yalova akköy', date: '03.05.2026', price: '1.400.000₺' },
  { contractNo: 'NO0039', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '2+1 kişilik', season: 'Kırmızı Dönem', location: 'Yalova akköy', date: '04.05.2026', price: '1.400.000₺' },
  { contractNo: 'NO0040', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '2+1 kişilik', season: 'Kırmızı Dönem', location: 'Yalova akköy', date: '05.05.2026', price: '1.400.000₺' },
  { contractNo: 'NO0041', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '06.05.2026', price: '600.000₺' },
  { contractNo: 'NO0042', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '06.05.2026', price: '600.000₺' },
  { contractNo: 'NO0043', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '06.05.2026', price: '600.000₺' },
  { contractNo: 'NO0044', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '06.05.2026', price: '600.000₺' },
  { contractNo: 'NO0045', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '06.05.2026', price: '600.000₺' },
  { contractNo: 'NO0046', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '06.05.2026', price: '600.000₺' },
  { contractNo: 'NO0047', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '06.05.2026', price: '600.000₺' },
  { contractNo: 'NO0048', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '06.05.2026', price: '600.000₺' },
  { contractNo: 'NO0049', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '06.05.2026', price: '600.000₺' },
  { contractNo: 'NO0050', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '08.05.2026', price: '400.000₺' },
  { contractNo: 'NO0051', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '1+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '10.05.2026', price: '400.000₺' },
  { contractNo: 'NO0052', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '12.05.2026', price: '2.450.000₺' },
  { contractNo: 'NO0053', facilityName: 'termal City', titleDeedStatus: 'Tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '12.05.2026', price: '1.450.000₺' },
  { contractNo: 'NO0058', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '2+1 kişilik', season: 'kırmızı Dönem', location: 'Yalova akköy', date: '16.05.2026', price: '500.000₺' },
  { contractNo: 'NO0062', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '2+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '19.05.2026', price: '300.000₺' },
  { contractNo: 'NO0060', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '2+1 kişilik', season: 'kırmızı Dönem', location: 'Yalova akköy', date: '03.06.2026', price: '100.000₺' },
  { contractNo: 'NO0064', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '21.05.2026', price: '700.000₺' },
  { contractNo: 'NO0067', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '2+1 kişilik', season: 'kırmızı Dönem', location: 'Yalova akköy', date: '21.05.2026', price: '700.000₺' },
  { contractNo: 'NO0066', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '4+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '18.05.2026', price: '500.000₺' },
  { contractNo: 'NO0061', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '1+1 kişilik', season: 'kırmızı Dönem', location: 'Yalova akköy', date: '19.05.2026', price: '300.000₺' },
  { contractNo: 'NO0068', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '4+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '14.06.2026', price: '250.000₺' },
  { contractNo: 'NO0069', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '2+1 kişilik', season: 'kırmızı Dönem', location: 'Yalova akköy', date: '02.06.2026', price: '1.500.000₺' },
  { contractNo: 'NO0063', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '21.05.2026', price: '800.000₺' },
  { contractNo: 'NO0070', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '21.05.2026', price: '800.000₺' },
  { contractNo: 'NO0065', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '21.05.2026', price: '800.000₺' },
  { contractNo: 'NO0071', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '07.06.2026', price: '1.200.000₺' },
  { contractNo: 'NO0073', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '07.06.2026', price: '1.200.000₺' },
  { contractNo: 'NO0074', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '07.06.2026', price: '1.200.000₺' },
  { contractNo: 'NO0075', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '6+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '07.06.2026', price: '1.200.000₺' },
  { contractNo: 'NO0059', facilityName: 'termal City', titleDeedStatus: 'sözleşmeli', roomType: '2+1 kişilik', season: 'kırmızı Dönem', location: 'Yalova akköy', date: '17.05.2026', price: '500.000₺' },
  { contractNo: 'NO0057', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '4+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '16.05.2026', price: '1.400.000₺' },
  { contractNo: 'NO0056', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '6+1 kişilik', season: 'kırmızı Dönem', location: 'Yalova akköy', date: '14.05.2026', price: '1.450.000₺' },
  { contractNo: 'NO0054', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '2+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '14.05.2026', price: '450.000₺' },
  { contractNo: 'NO0055', facilityName: 'termal City', titleDeedStatus: 'tapulu', roomType: '4+1 kişilik', season: 'yüksek kırmızı Dönem', location: 'Yalova akköy', date: '14.05.2026', price: '450.000₺' },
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
    description: `Devremülk | ${item.roomType} | ${normalizeLocation(item.location)} | Kullanıma hazır`,
    price: toPriceNumber(item.price),
    period: item.season,
    listing_date: toIsoDate(item.date),
    is_featured: false,
    details: {
      contract_no: item.contractNo,
      property_type: 'Devremülk',
      facility_name: item.facilityName,
      title_deed_status: item.titleDeedStatus,
      room_type: item.roomType,
      area_m2: '85m',
      season: item.season,
      capacity: item.roomType,
      status: 'Kullanıma hazır',
      location: normalizeLocation(item.location),
      view: 'doğa ve Bahçe Manzarası',
      dues: 'Uygun',
      furnished: 'eşyalı',
      usage_right: 'Her yıl 1 hafta',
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

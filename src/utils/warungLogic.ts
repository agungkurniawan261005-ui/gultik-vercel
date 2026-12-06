import type {
  CatatanPemasukan,
  CatatanPengeluaran,
  FilterPeriode,
  MetodePembayaran,
  RekapPenjualan,
  RingkasanKeuangan,
  TransaksiPenjualan,
} from '../types/warung';

export const HARGA_PORSI_DEFAULT = 15000;

export const STORAGE_KEYS = {
  PENJUALAN: 'warung_gultik_penjualan',
  PEMASUKAN: 'warung_gultik_pemasukan',
  PENGELUARAN: 'warung_gultik_pengeluaran',
  HARGA_PORSI: 'warung_gultik_harga_porsi',
} as const;

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalTimeString(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatRupiah(nominal: number): string {
  const safeValue = Number.isFinite(nominal) ? Math.round(nominal) : 0;
  const prefix = safeValue < 0 ? '-Rp ' : 'Rp ';
  const absFormatted = Math.abs(safeValue)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${prefix}${absFormatted}`;
}

export function formatTanggalIndonesia(dateKey: string): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return dateKey;
  }
  const [year, month, day] = parts;
  const bulan = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  const namaBulan = bulan[month - 1] ?? '';
  return `${day} ${namaBulan} ${year}`;
}

export function validasiPenjualan(
  porsi: number,
  metode: MetodePembayaran | null
): string | null {
  if (!Number.isFinite(porsi) || porsi <= 0) {
    return 'Jumlah porsi harus diisi';
  }
  if (!metode) {
    return 'Pilih metode pembayaran';
  }
  return null;
}

export function validasiNominalKas(nominalInput: number | string): {
  valid: boolean;
  nilai: number;
  pesanError: string | null;
} {
  if (typeof nominalInput === 'number') {
    if (!Number.isFinite(nominalInput) || nominalInput <= 0) {
      return { valid: false, nilai: 0, pesanError: 'Nominal tidak valid' };
    }
    return { valid: true, nilai: Math.round(nominalInput), pesanError: null };
  }

  const cleaned = nominalInput.replace(/[^\d]/g, '');
  if (!cleaned) {
    return { valid: false, nilai: 0, pesanError: 'Nominal tidak valid' };
  }

  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return { valid: false, nilai: 0, pesanError: 'Nominal tidak valid' };
  }

  return { valid: true, nilai: parsed, pesanError: null };
}

export function buatTransaksiPenjualan(
  porsi: number,
  hargaSatuan: number,
  metode: MetodePembayaran,
  waktu: Date = new Date()
): TransaksiPenjualan {
  return {
    id: `JUAL-${waktu.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    porsi,
    hargaSatuan,
    totalHarga: porsi * hargaSatuan,
    metode,
    tanggal: getLocalDateKey(waktu),
    jam: getLocalTimeString(waktu),
    dibuatPada: waktu.toISOString(),
  };
}

export function filterBerdasarkanPeriode<T extends { tanggal: string }>(
  items: T[],
  periode: FilterPeriode,
  tanggalDipilih: string,
  hariIni: string = getLocalDateKey()
): T[] {
  if (periode === 'SEMUA_WAKTU') {
    return items;
  }
  const targetTanggal = periode === 'HARI_INI' ? hariIni : tanggalDipilih;
  if (!targetTanggal) {
    return items;
  }
  return items.filter((item) => item.tanggal === targetTanggal);
}

export function hitungRekapPenjualan(
  penjualan: TransaksiPenjualan[]
): RekapPenjualan {
  return penjualan.reduce<RekapPenjualan>(
    (acc, item) => {
      acc.totalTransaksi += 1;
      acc.totalPorsi += item.porsi;
      acc.totalPendapatan += item.totalHarga;
      if (item.metode === 'TUNAI') {
        acc.totalTunai += item.totalHarga;
        acc.porsiTunai += item.porsi;
        acc.transaksiTunai += 1;
      } else {
        acc.totalQris += item.totalHarga;
        acc.porsiQris += item.porsi;
        acc.transaksiQris += 1;
      }
      return acc;
    },
    {
      totalTransaksi: 0,
      totalPorsi: 0,
      totalPendapatan: 0,
      totalTunai: 0,
      porsiTunai: 0,
      transaksiTunai: 0,
      totalQris: 0,
      porsiQris: 0,
      transaksiQris: 0,
    }
  );
}

export function hitungRingkasanKeuangan(
  penjualan: TransaksiPenjualan[],
  pemasukan: CatatanPemasukan[],
  pengeluaran: CatatanPengeluaran[]
): RingkasanKeuangan {
  const pendapatanPenjualan = penjualan.reduce(
    (sum, item) => sum + item.totalHarga,
    0
  );
  const pemasukanLain = pemasukan.reduce((sum, item) => sum + item.nominal, 0);
  const totalPengeluaran = pengeluaran.reduce(
    (sum, item) => sum + item.nominal,
    0
  );
  const saldoBersihUsaha =
    pendapatanPenjualan + pemasukanLain - totalPengeluaran;

  return {
    pendapatanPenjualan,
    pemasukanLain,
    totalPengeluaran,
    saldoBersihUsaha,
  };
}

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function bacaDaftarDariStorage<T>(
  storage: StorageAdapter | undefined,
  key: string
): T[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function simpanDaftarKeStorage<T>(
  storage: StorageAdapter | undefined,
  key: string,
  data: T[]
): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function bacaHargaPorsiDariStorage(
  storage: StorageAdapter | undefined
): number {
  if (!storage) return HARGA_PORSI_DEFAULT;
  try {
    const raw = storage.getItem(STORAGE_KEYS.HARGA_PORSI);
    if (!raw) return HARGA_PORSI_DEFAULT;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 1000
      ? parsed
      : HARGA_PORSI_DEFAULT;
  } catch {
    return HARGA_PORSI_DEFAULT;
  }
}

export function buatDataContoh(sekarang: Date = new Date()): {
  penjualan: TransaksiPenjualan[];
  pemasukan: CatatanPemasukan[];
  pengeluaran: CatatanPengeluaran[];
} {
  const hariIni = getLocalDateKey(sekarang);
  const kemarinDate = new Date(sekarang);
  kemarinDate.setDate(kemarinDate.getDate() - 1);
  const kemarin = getLocalDateKey(kemarinDate);

  const penjualan: TransaksiPenjualan[] = [
    {
      id: 'DEMO-JUAL-4',
      porsi: 4,
      hargaSatuan: 15000,
      totalHarga: 60000,
      metode: 'QRIS',
      tanggal: hariIni,
      jam: '19:40',
      dibuatPada: new Date(sekarang.getTime() - 25 * 60000).toISOString(),
    },
    {
      id: 'DEMO-JUAL-3',
      porsi: 1,
      hargaSatuan: 15000,
      totalHarga: 15000,
      metode: 'TUNAI',
      tanggal: hariIni,
      jam: '19:05',
      dibuatPada: new Date(sekarang.getTime() - 60 * 60000).toISOString(),
    },
    {
      id: 'DEMO-JUAL-2',
      porsi: 3,
      hargaSatuan: 15000,
      totalHarga: 45000,
      metode: 'QRIS',
      tanggal: hariIni,
      jam: '18:20',
      dibuatPada: new Date(sekarang.getTime() - 120 * 60000).toISOString(),
    },
    {
      id: 'DEMO-JUAL-1',
      porsi: 2,
      hargaSatuan: 15000,
      totalHarga: 30000,
      metode: 'TUNAI',
      tanggal: hariIni,
      jam: '17:45',
      dibuatPada: new Date(sekarang.getTime() - 180 * 60000).toISOString(),
    },
    {
      id: 'DEMO-JUAL-5',
      porsi: 5,
      hargaSatuan: 15000,
      totalHarga: 75000,
      metode: 'TUNAI',
      tanggal: kemarin,
      jam: '20:15',
      dibuatPada: kemarinDate.toISOString(),
    },
  ];

  const pemasukan: CatatanPemasukan[] = [
    {
      id: 'DEMO-MASUK-1',
      nominal: 40000,
      keterangan: 'Titipan es teh & kerupuk',
      tanggal: hariIni,
      jam: '17:15',
      dibuatPada: new Date(sekarang.getTime() - 210 * 60000).toISOString(),
    },
    {
      id: 'DEMO-MASUK-2',
      nominal: 50000,
      keterangan: 'Pesanan tambahan sate telur puyuh',
      tanggal: kemarin,
      jam: '19:30',
      dibuatPada: kemarinDate.toISOString(),
    },
  ];

  const pengeluaran: CatatanPengeluaran[] = [
    {
      id: 'DEMO-KELUAR-1',
      nominal: 50000,
      keterangan: 'Beli daging sapi & jeroan',
      tanggal: hariIni,
      jam: '15:30',
      dibuatPada: new Date(sekarang.getTime() - 260 * 60000).toISOString(),
    },
    {
      id: 'DEMO-KELUAR-2',
      nominal: 22000,
      keterangan: 'Gas elpiji 3 kg',
      tanggal: hariIni,
      jam: '16:10',
      dibuatPada: new Date(sekarang.getTime() - 240 * 60000).toISOString(),
    },
    {
      id: 'DEMO-KELUAR-3',
      nominal: 30000,
      keterangan: 'Beras, santan & bumbu gultik',
      tanggal: kemarin,
      jam: '15:00',
      dibuatPada: kemarinDate.toISOString(),
    },
  ];

  return { penjualan, pemasukan, pengeluaran };
}

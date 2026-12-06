export type MetodePembayaran = 'TUNAI' | 'QRIS';

export type JenisKas = 'PENGELUARAN' | 'PEMASUKAN';

export type FilterPeriode = 'HARI_INI' | 'SEMUA_WAKTU' | 'PILIH_TANGGAL';

export type TabAktif = 'penjualan' | 'kas' | 'rekap' | 'riwayat';

export interface TransaksiPenjualan {
  id: string;
  porsi: number;
  hargaSatuan: number;
  totalHarga: number;
  metode: MetodePembayaran;
  tanggal: string; // YYYY-MM-DD (waktu lokal)
  jam: string; // HH:mm
  dibuatPada: string; // ISO timestamp
}

export interface CatatanPemasukan {
  id: string;
  nominal: number;
  keterangan: string;
  tanggal: string; // YYYY-MM-DD
  jam: string; // HH:mm
  dibuatPada: string;
}

export interface CatatanPengeluaran {
  id: string;
  nominal: number;
  keterangan: string;
  tanggal: string; // YYYY-MM-DD
  jam: string; // HH:mm
  dibuatPada: string;
}

export interface RekapPenjualan {
  totalTransaksi: number;
  totalPorsi: number;
  totalPendapatan: number;
  totalTunai: number;
  porsiTunai: number;
  transaksiTunai: number;
  totalQris: number;
  porsiQris: number;
  transaksiQris: number;
}

export interface RingkasanKeuangan {
  pendapatanPenjualan: number;
  pemasukanLain: number;
  totalPengeluaran: number;
  saldoBersihUsaha: number;
}

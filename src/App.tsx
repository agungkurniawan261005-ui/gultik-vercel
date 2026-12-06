import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  ClipboardList,
  PlusCircle,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { CatatKasPanel } from './components/CatatKasPanel';
import { CatatPenjualanPanel } from './components/CatatPenjualanPanel';
import { RekapDanKeuanganPanel } from './components/RekapDanKeuanganPanel';
import { RingkasanSampingPanel } from './components/RingkasanSampingPanel';
import { RiwayatPenjualanPanel } from './components/RiwayatPenjualanPanel';
import type {
  CatatanPemasukan,
  CatatanPengeluaran,
  FilterPeriode,
  JenisKas,
  MetodePembayaran,
  TabAktif,
  TransaksiPenjualan,
} from './types/warung';
import {
  HARGA_PORSI_DEFAULT,
  STORAGE_KEYS,
  bacaDaftarDariStorage,
  bacaHargaPorsiDariStorage,
  buatDataContoh,
  buatTransaksiPenjualan,
  filterBerdasarkanPeriode,
  formatTanggalIndonesia,
  getLocalDateKey,
  getLocalTimeString,
  hitungRekapPenjualan,
  hitungRingkasanKeuangan,
  simpanDaftarKeStorage,
} from './utils/warungLogic';

function getBrowserStorage() {
  if (typeof window === 'undefined') return undefined;
  return window.localStorage;
}

export default function App() {
  const storage = getBrowserStorage();
  const hariIni = getLocalDateKey();

  const [tabAktif, setTabAktif] = useState<TabAktif>('penjualan');
  const [hargaPorsi, setHargaPorsi] = useState<number>(() =>
    bacaHargaPorsiDariStorage(storage)
  );
  const [penjualan, setPenjualan] = useState<TransaksiPenjualan[]>(() =>
    bacaDaftarDariStorage<TransaksiPenjualan>(storage, STORAGE_KEYS.PENJUALAN)
  );
  const [pemasukan, setPemasukan] = useState<CatatanPemasukan[]>(() =>
    bacaDaftarDariStorage<CatatanPemasukan>(storage, STORAGE_KEYS.PEMASUKAN)
  );
  const [pengeluaran, setPengeluaran] = useState<CatatanPengeluaran[]>(() =>
    bacaDaftarDariStorage<CatatanPengeluaran>(storage, STORAGE_KEYS.PENGELUARAN)
  );

  const [periode, setPeriode] = useState<FilterPeriode>('HARI_INI');
  const [tanggalDipilih, setTanggalDipilih] = useState<string>(hariIni);
  const [pesanGlobal, setPesanGlobal] = useState<string | null>(null);

  useEffect(() => {
    simpanDaftarKeStorage(storage, STORAGE_KEYS.PENJUALAN, penjualan);
  }, [penjualan, storage]);

  useEffect(() => {
    simpanDaftarKeStorage(storage, STORAGE_KEYS.PEMASUKAN, pemasukan);
  }, [pemasukan, storage]);

  useEffect(() => {
    simpanDaftarKeStorage(storage, STORAGE_KEYS.PENGELUARAN, pengeluaran);
  }, [pengeluaran, storage]);

  useEffect(() => {
    if (!storage) return;
    try {
      storage.setItem(STORAGE_KEYS.HARGA_PORSI, String(hargaPorsi));
    } catch {
      // Ignore storage write errors
    }
  }, [hargaPorsi, storage]);

  const handleSimpanPenjualan = (porsi: number, metode: MetodePembayaran) => {
    const transaksiBaru = buatTransaksiPenjualan(
      porsi,
      hargaPorsi,
      metode,
      new Date()
    );
    setPenjualan((prev) => [transaksiBaru, ...prev]);
    setPesanGlobal(null);
  };

  const handleSimpanKas = (
    jenis: JenisKas,
    nominal: number,
    keterangan: string
  ) => {
    const sekarang = new Date();
    const recordBase = {
      id: `${jenis}-${sekarang.getTime()}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      nominal,
      keterangan,
      tanggal: getLocalDateKey(sekarang),
      jam: getLocalTimeString(sekarang),
      dibuatPada: sekarang.toISOString(),
    };

    if (jenis === 'PEMASUKAN') {
      setPemasukan((prev) => [recordBase, ...prev]);
    } else {
      setPengeluaran((prev) => [recordBase, ...prev]);
    }
    setPesanGlobal(null);
  };

  const handleIsiDataContoh = () => {
    const demo = buatDataContoh(new Date());
    setPenjualan(demo.penjualan);
    setPemasukan(demo.pemasukan);
    setPengeluaran(demo.pengeluaran);
    setHargaPorsi(HARGA_PORSI_DEFAULT);
    setPeriode('HARI_INI');
    setTanggalDipilih(getLocalDateKey());
    setPesanGlobal(
      'Data contoh berhasil diisi ke penyimpanan Penjualan, Pemasukan, dan Pengeluaran.'
    );
  };

  const handleResetData = () => {
    setPenjualan([]);
    setPemasukan([]);
    setPengeluaran([]);
    if (storage) {
      storage.removeItem(STORAGE_KEYS.PENJUALAN);
      storage.removeItem(STORAGE_KEYS.PEMASUKAN);
      storage.removeItem(STORAGE_KEYS.PENGELUARAN);
    }
    setPesanGlobal('Semua data penjualan, pemasukan, dan pengeluaran telah direset.');
  };

  // Data terfilter sesuai pilihan periode (Hari Ini / Semua Waktu / Pilih Tanggal)
  const penjualanTerfilter = useMemo(
    () => filterBerdasarkanPeriode(penjualan, periode, tanggalDipilih, hariIni),
    [penjualan, periode, tanggalDipilih, hariIni]
  );

  const pemasukanTerfilter = useMemo(
    () => filterBerdasarkanPeriode(pemasukan, periode, tanggalDipilih, hariIni),
    [pemasukan, periode, tanggalDipilih, hariIni]
  );

  const pengeluaranTerfilter = useMemo(
    () =>
      filterBerdasarkanPeriode(pengeluaran, periode, tanggalDipilih, hariIni),
    [pengeluaran, periode, tanggalDipilih, hariIni]
  );

  const rekapTerfilter = useMemo(
    () => hitungRekapPenjualan(penjualanTerfilter),
    [penjualanTerfilter]
  );

  const ringkasanTerfilter = useMemo(
    () =>
      hitungRingkasanKeuangan(
        penjualanTerfilter,
        pemasukanTerfilter,
        pengeluaranTerfilter
      ),
    [penjualanTerfilter, pemasukanTerfilter, pengeluaranTerfilter]
  );

  // Ringkasan khusus hari ini untuk panel samping
  const penjualanHariIni = useMemo(
    () => filterBerdasarkanPeriode(penjualan, 'HARI_INI', hariIni, hariIni),
    [penjualan, hariIni]
  );
  const pemasukanHariIni = useMemo(
    () => filterBerdasarkanPeriode(pemasukan, 'HARI_INI', hariIni, hariIni),
    [pemasukan, hariIni]
  );
  const pengeluaranHariIni = useMemo(
    () => filterBerdasarkanPeriode(pengeluaran, 'HARI_INI', hariIni, hariIni),
    [pengeluaran, hariIni]
  );

  const rekapHariIni = useMemo(
    () => hitungRekapPenjualan(penjualanHariIni),
    [penjualanHariIni]
  );
  const ringkasanHariIni = useMemo(
    () =>
      hitungRingkasanKeuangan(
        penjualanHariIni,
        pemasukanHariIni,
        pengeluaranHariIni
      ),
    [penjualanHariIni, pemasukanHariIni, pengeluaranHariIni]
  );

  const navItems: { id: TabAktif; label: string; labelPendek: string }[] = [
    { id: 'penjualan', label: 'Catat Penjualan', labelPendek: 'Jualan' },
    { id: 'kas', label: 'Pemasukan & Keluar', labelPendek: 'Catat Kas' },
    { id: 'rekap', label: 'Rekap & Keuangan', labelPendek: 'Rekap' },
    { id: 'riwayat', label: 'Riwayat Penjualan', labelPendek: 'Riwayat' },
  ];

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1C1917] pb-24 lg:pb-12">
      {/* Top Bar: 3 zona rapi di desktop, ringkas 48px di mobile */}
      <header className="sticky top-0 z-30 h-12 lg:h-16 bg-white/95 backdrop-blur-md border-b-2 border-[#E2DDD3]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#utama"
            onClick={(e) => {
              e.preventDefault();
              setTabAktif('penjualan');
            }}
            className="inline-flex items-center gap-2 text-lg sm:text-xl font-extrabold text-[#14532D] tracking-tight whitespace-nowrap shrink-0"
          >
            <UtensilsCrossed className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Warung Gultik Nusantara</span>
          </a>

          <nav
            aria-label="Navigasi Utama Desktop"
            className="hidden lg:flex items-center gap-6"
          >
            {navItems.map((item) => {
              const aktif = tabAktif === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTabAktif(item.id)}
                  aria-current={aktif ? 'page' : undefined}
                  className={`py-1.5 text-base font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    aktif
                      ? 'text-[#14532D] border-[#14532D]'
                      : 'text-[#57534E] border-transparent hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setTabAktif('rekap')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rekap Hari Ini
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main id="utama" className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-5">
        {/* Judul Resmi Aplikasi */}
        <div className="mb-4 sm:mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1C1917] text-balance">
              Sistem Pencatatan Penjualan dan Keuangan Warung Gultik Nusantara
            </h1>
            <p className="text-sm sm:text-base font-medium text-[#57534E] mt-0.5">
              Hari ini: {formatTanggalIndonesia(hariIni)} · Tombol besar &
              mudah dibaca
            </p>
          </div>
        </div>

        {pesanGlobal && (
          <div
            role="status"
            className="mb-5 p-4 rounded-2xl bg-[#ECFDF5] border-2 border-[#15803D] text-[#14532D] flex items-center justify-between gap-3 font-bold text-base sm:text-lg"
          >
            <span>{pesanGlobal}</span>
            <button
              type="button"
              onClick={() => setPesanGlobal(null)}
              className="min-h-[44px] px-3 rounded-xl bg-white border border-[#86EFAC] text-sm font-extrabold text-[#14532D] cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Layout 2 Kolom di Desktop, 1 Kolom Ergonomis di Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 xl:col-span-8">
            {tabAktif === 'penjualan' && (
              <CatatPenjualanPanel
                hargaPorsi={hargaPorsi}
                onUbahHargaPorsi={setHargaPorsi}
                onSimpanPenjualan={handleSimpanPenjualan}
              />
            )}

            {tabAktif === 'kas' && (
              <CatatKasPanel onSimpanKas={handleSimpanKas} />
            )}

            {tabAktif === 'rekap' && (
              <RekapDanKeuanganPanel
                periode={periode}
                tanggalDipilih={tanggalDipilih}
                onUbahPeriode={setPeriode}
                onUbahTanggal={setTanggalDipilih}
                rekap={rekapTerfilter}
                ringkasan={ringkasanTerfilter}
                daftarPemasukan={pemasukanTerfilter}
                daftarPengeluaran={pengeluaranTerfilter}
                onHapusPemasukan={(id) =>
                  setPemasukan((prev) => prev.filter((item) => item.id !== id))
                }
                onHapusPengeluaran={(id) =>
                  setPengeluaran((prev) =>
                    prev.filter((item) => item.id !== id)
                  )
                }
              />
            )}

            {tabAktif === 'riwayat' && (
              <RiwayatPenjualanPanel
                transaksiTampil={penjualanTerfilter}
                totalSemuaTransaksi={penjualan.length}
                periode={periode}
                tanggalDipilih={tanggalDipilih}
                onUbahPeriode={setPeriode}
                onHapusTransaksi={(id) =>
                  setPenjualan((prev) => prev.filter((item) => item.id !== id))
                }
              />
            )}
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <RingkasanSampingPanel
              rekapHariIni={rekapHariIni}
              ringkasanHariIni={ringkasanHariIni}
              jumlahDataPenjualan={penjualan.length}
              jumlahDataPemasukan={pemasukan.length}
              jumlahDataPengeluaran={pengeluaran.length}
              onIsiDataContoh={handleIsiDataContoh}
              onResetData={handleResetData}
              onBukaRekap={() => setTabAktif('rekap')}
            />
          </div>
        </div>
      </main>

      {/* Navigasi Bawah Mobile (Fixed Bottom Tab Bar, 64px <= 15% cap) */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t-2 border-[#D6D0C4]"
      >
        <div className="grid grid-cols-4 h-full">
          <button
            type="button"
            onClick={() => setTabAktif('penjualan')}
            aria-current={tabAktif === 'penjualan' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              tabAktif === 'penjualan'
                ? 'text-[#14532D] bg-[#ECFDF5]/70 font-extrabold'
                : 'text-[#57534E] font-bold'
            }`}
          >
            <PlusCircle className="w-6 h-6" aria-hidden="true" />
            <span className="text-xs whitespace-nowrap">Jualan</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif('kas')}
            aria-current={tabAktif === 'kas' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              tabAktif === 'kas'
                ? 'text-[#14532D] bg-[#ECFDF5]/70 font-extrabold'
                : 'text-[#57534E] font-bold'
            }`}
          >
            <Wallet className="w-6 h-6" aria-hidden="true" />
            <span className="text-xs whitespace-nowrap">Catat Kas</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif('rekap')}
            aria-current={tabAktif === 'rekap' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              tabAktif === 'rekap'
                ? 'text-[#14532D] bg-[#ECFDF5]/70 font-extrabold'
                : 'text-[#57534E] font-bold'
            }`}
          >
            <BarChart3 className="w-6 h-6" aria-hidden="true" />
            <span className="text-xs whitespace-nowrap">Rekap</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif('riwayat')}
            aria-current={tabAktif === 'riwayat' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              tabAktif === 'riwayat'
                ? 'text-[#14532D] bg-[#ECFDF5]/70 font-extrabold'
                : 'text-[#57534E] font-bold'
            }`}
          >
            <ClipboardList className="w-6 h-6" aria-hidden="true" />
            <span className="text-xs whitespace-nowrap">Riwayat</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

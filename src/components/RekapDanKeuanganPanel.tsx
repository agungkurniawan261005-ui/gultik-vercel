import { useState } from 'react';
import {
  Banknote,
  Calendar,
  QrCode,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type {
  CatatanPemasukan,
  CatatanPengeluaran,
  FilterPeriode,
  RekapPenjualan,
  RingkasanKeuangan,
} from '../types/warung';
import { formatRupiah, formatTanggalIndonesia } from '../utils/warungLogic';

interface RekapDanKeuanganPanelProps {
  periode: FilterPeriode;
  tanggalDipilih: string;
  onUbahPeriode: (periode: FilterPeriode) => void;
  onUbahTanggal: (tanggal: string) => void;
  rekap: RekapPenjualan;
  ringkasan: RingkasanKeuangan;
  daftarPemasukan: CatatanPemasukan[];
  daftarPengeluaran: CatatanPengeluaran[];
  onHapusPemasukan: (id: string) => void;
  onHapusPengeluaran: (id: string) => void;
}

export function RekapDanKeuanganPanel({
  periode,
  tanggalDipilih,
  onUbahPeriode,
  onUbahTanggal,
  rekap,
  ringkasan,
  daftarPemasukan,
  daftarPengeluaran,
  onHapusPemasukan,
  onHapusPengeluaran,
}: RekapDanKeuanganPanelProps) {
  const [konfirmasiHapusId, setKonfirmasiHapusId] = useState<string | null>(
    null
  );

  const labelPeriode =
    periode === 'HARI_INI'
      ? 'Hari Ini'
      : periode === 'SEMUA_WAKTU'
        ? 'Semua Waktu'
        : `Tanggal ${formatTanggalIndonesia(tanggalDipilih)}`;

  const persenTunai =
    rekap.totalPendapatan > 0
      ? Math.round((rekap.totalTunai / rekap.totalPendapatan) * 100)
      : 0;
  const persenQris = rekap.totalPendapatan > 0 ? 100 - persenTunai : 0;

  return (
    <div className="space-y-6">
      {/* Filter Periode */}
      <section
        aria-label="Filter Periode Laporan"
        className="bg-white border border-[#D6D0C4] rounded-2xl p-4 sm:p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-xl font-extrabold text-[#1C1917]">
            Pilih Periode Laporan
          </h2>
          <span className="text-base font-bold text-[#57534E]">
            Menampilkan: {labelPeriode}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onUbahPeriode('HARI_INI')}
            aria-pressed={periode === 'HARI_INI'}
            className={`min-h-[54px] px-3 py-2 rounded-xl border-2 text-base sm:text-lg font-bold transition-colors cursor-pointer ${
              periode === 'HARI_INI'
                ? 'bg-[#14532D] border-[#14532D] text-white'
                : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917] hover:border-[#14532D]'
            }`}
          >
            Hari Ini
          </button>

          <button
            type="button"
            onClick={() => onUbahPeriode('SEMUA_WAKTU')}
            aria-pressed={periode === 'SEMUA_WAKTU'}
            className={`min-h-[54px] px-3 py-2 rounded-xl border-2 text-base sm:text-lg font-bold transition-colors cursor-pointer ${
              periode === 'SEMUA_WAKTU'
                ? 'bg-[#14532D] border-[#14532D] text-white'
                : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917] hover:border-[#14532D]'
            }`}
          >
            Semua Waktu
          </button>

          <button
            type="button"
            onClick={() => onUbahPeriode('PILIH_TANGGAL')}
            aria-pressed={periode === 'PILIH_TANGGAL'}
            className={`min-h-[54px] px-3 py-2 rounded-xl border-2 text-base sm:text-lg font-bold transition-colors cursor-pointer ${
              periode === 'PILIH_TANGGAL'
                ? 'bg-[#14532D] border-[#14532D] text-white'
                : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917] hover:border-[#14532D]'
            }`}
          >
            Pilih Tanggal
          </button>
        </div>

        {periode === 'PILIH_TANGGAL' && (
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 pt-4 border-t border-[#E7E2D8]">
            <label
              htmlFor="filter-tanggal-laporan"
              className="inline-flex items-center gap-2 text-lg font-bold text-[#1C1917]"
            >
              <Calendar className="w-5 h-5 text-[#14532D]" aria-hidden="true" />
              <span>Tanggal Dipilih:</span>
            </label>
            <input
              id="filter-tanggal-laporan"
              type="date"
              value={tanggalDipilih}
              onChange={(e) => onUbahTanggal(e.target.value)}
              className="min-h-[52px] px-4 rounded-xl border-2 border-[#C9C2B4] bg-[#FAF8F4] text-lg font-bold text-[#1C1917] focus:outline-none focus:border-[#14532D]"
            />
          </div>
        )}
      </section>

      {/* UC-04: Rekap Penjualan */}
      <section
        aria-labelledby="judul-rekap-penjualan"
        className="bg-white border border-[#D6D0C4] rounded-2xl p-5 sm:p-6 shadow-sm"
      >
        <div className="pb-4 border-b border-[#E7E2D8]">
          <h2
            id="judul-rekap-penjualan"
            className="text-2xl font-extrabold text-[#1C1917]"
          >
            Rekap Penjualan ({labelPeriode})
          </h2>
        </div>

        {rekap.totalTransaksi === 0 ? (
          <div className="py-10 text-center">
            <p className="text-2xl font-extrabold text-[#57534E]">
              Data belum tersedia
            </p>
            <p className="text-base text-[#78716C] mt-2">
              Belum ada penjualan gultik tercatat untuk periode ini.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F4] border-2 border-[#D6D0C4]">
                <div className="text-base font-bold text-[#57534E]">
                  Total Mangkok / Porsi Terjual
                </div>
                <div
                  data-testid="rekap-total-porsi"
                  className="text-3xl sm:text-4xl font-extrabold font-mono-num text-[#1C1917] mt-1"
                >
                  {rekap.totalPorsi} Porsi
                </div>
                <div className="text-base font-semibold text-[#57534E] mt-1">
                  Dari {rekap.totalTransaksi} kali transaksi
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[#ECFDF5] border-2 border-[#86EFAC]">
                <div className="text-base font-bold text-[#14532D]">
                  Total Pendapatan Penjualan
                </div>
                <div
                  data-testid="rekap-total-pendapatan"
                  className="text-3xl sm:text-4xl font-extrabold font-mono-num text-[#14532D] mt-1"
                >
                  {formatRupiah(rekap.totalPendapatan)}
                </div>
                <div className="text-base font-semibold text-[#166534] mt-1">
                  Otomatis terhitung dari penjualan
                </div>
              </div>
            </div>

            {/* Pemisahan Tunai vs QRIS */}
            <div>
              <h3 className="text-lg font-extrabold text-[#1C1917] mb-3">
                Rincian Metode Pembayaran (Tunai vs QRIS)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#FAF8F4] border-2 border-[#D6D0C4]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-lg font-extrabold text-[#14532D]">
                      <Banknote className="w-6 h-6" aria-hidden="true" />
                      <span>TUNAI</span>
                    </span>
                    <span className="text-base font-bold text-[#57534E] font-mono-num">
                      {persenTunai}%
                    </span>
                  </div>
                  <div
                    data-testid="rekap-total-tunai"
                    className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1C1917] mt-2"
                  >
                    {formatRupiah(rekap.totalTunai)}
                  </div>
                  <div className="text-base font-medium text-[#57534E] mt-1">
                    {rekap.porsiTunai} porsi · {rekap.transaksiTunai} transaksi
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF8F4] border-2 border-[#D6D0C4]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-lg font-extrabold text-[#B45309]">
                      <QrCode className="w-6 h-6" aria-hidden="true" />
                      <span>QRIS</span>
                    </span>
                    <span className="text-base font-bold text-[#57534E] font-mono-num">
                      {persenQris}%
                    </span>
                  </div>
                  <div
                    data-testid="rekap-total-qris"
                    className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1C1917] mt-2"
                  >
                    {formatRupiah(rekap.totalQris)}
                  </div>
                  <div className="text-base font-medium text-[#57534E] mt-1">
                    {rekap.porsiQris} porsi · {rekap.transaksiQris} transaksi
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* UC-05: Informasi Pemasukan & Pengeluaran */}
      <section
        aria-labelledby="judul-ringkasan-keuangan"
        className="bg-white border border-[#D6D0C4] rounded-2xl p-5 sm:p-6 shadow-sm"
      >
        <div className="pb-4 border-b border-[#E7E2D8]">
          <h2
            id="judul-ringkasan-keuangan"
            className="text-2xl font-extrabold text-[#1C1917]"
          >
            Informasi Pemasukan & Pengeluaran
          </h2>
          <p className="text-base text-[#57534E] mt-1">
            Ringkasan gabungan penjualan, pemasukan tambahan, dan pengeluaran (
            {labelPeriode}).
          </p>
        </div>

        <div className="mt-5 divide-y divide-[#E7E2D8]">
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-lg font-bold text-[#1C1917]">
                Pendapatan Penjualan
              </div>
              <div className="text-sm text-[#57534E]">
                Otomatis dari transaksi jualan gultik
              </div>
            </div>
            <div
              data-testid="keuangan-penjualan"
              className="text-xl sm:text-2xl font-extrabold font-mono-num text-[#14532D]"
            >
              + {formatRupiah(ringkasan.pendapatanPenjualan)}
            </div>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-lg font-bold text-[#1C1917]">
                Pemasukan Lain (Non-Penjualan)
              </div>
              <div className="text-sm text-[#57534E]">
                {daftarPemasukan.length} catatan pemasukan tambahan
              </div>
            </div>
            <div
              data-testid="keuangan-pemasukan-lain"
              className="text-xl sm:text-2xl font-extrabold font-mono-num text-[#14532D]"
            >
              + {formatRupiah(ringkasan.pemasukanLain)}
            </div>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-lg font-bold text-[#1C1917]">
                Total Pengeluaran Operasional
              </div>
              <div className="text-sm text-[#57534E]">
                {daftarPengeluaran.length} catatan belanja & biaya
              </div>
            </div>
            <div
              data-testid="keuangan-pengeluaran"
              className="text-xl sm:text-2xl font-extrabold font-mono-num text-[#B91C1C]"
            >
              - {formatRupiah(ringkasan.totalPengeluaran)}
            </div>
          </div>
        </div>

        {/* Saldo Bersih Usaha */}
        <div
          className={`mt-4 p-5 rounded-2xl border-2 flex flex-wrap items-center justify-between gap-3 ${
            ringkasan.saldoBersihUsaha >= 0
              ? 'bg-[#14532D] border-[#14532D] text-white'
              : 'bg-[#991B1B] border-[#991B1B] text-white'
          }`}
        >
          <div>
            <div className="text-lg font-bold opacity-90">
              Saldo Bersih Usaha
            </div>
            <div className="text-sm font-medium opacity-85 mt-0.5">
              {ringkasan.saldoBersihUsaha >= 0
                ? 'Pemasukan lebih besar dari pengeluaran (Untung)'
                : 'Pengeluaran melebihi pemasukan (Defisit)'}
            </div>
          </div>
          <div
            data-testid="keuangan-saldo-bersih"
            className="text-3xl sm:text-4xl font-extrabold font-mono-num"
          >
            {formatRupiah(ringkasan.saldoBersihUsaha)}
          </div>
        </div>

        {/* Daftar Rincian Pemasukan Lain & Pengeluaran */}
        {(daftarPemasukan.length > 0 || daftarPengeluaran.length > 0) && (
          <div className="mt-7 pt-6 border-t border-[#E7E2D8] space-y-5">
            {daftarPengeluaran.length > 0 && (
              <div>
                <h3 className="text-lg font-extrabold text-[#1C1917] flex items-center gap-2 mb-3">
                  <TrendingDown
                    className="w-5 h-5 text-[#B91C1C]"
                    aria-hidden="true"
                  />
                  <span>Daftar Pengeluaran ({daftarPengeluaran.length})</span>
                </h3>
                <ul className="divide-y divide-[#E7E2D8]">
                  {daftarPengeluaran.map((item) => (
                    <li
                      key={item.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-lg font-bold text-[#1C1917]">
                          {item.keterangan}
                        </div>
                        <div className="text-sm font-medium text-[#57534E]">
                          {formatTanggalIndonesia(item.tanggal)} · Jam {item.jam}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg sm:text-xl font-extrabold font-mono-num text-[#B91C1C]">
                          - {formatRupiah(item.nominal)}
                        </span>
                        {konfirmasiHapusId === item.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onHapusPengeluaran(item.id);
                              setKonfirmasiHapusId(null);
                            }}
                            className="min-h-[44px] px-3 rounded-lg bg-[#B91C1C] text-white font-bold text-sm cursor-pointer"
                          >
                            Yakin Hapus?
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Hapus pengeluaran ${item.keterangan}`}
                            onClick={() => setKonfirmasiHapusId(item.id)}
                            className="min-h-[44px] min-w-[44px] rounded-lg border border-[#D6D0C4] bg-white hover:border-[#B91C1C] text-[#57534E] hover:text-[#B91C1C] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-5 h-5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {daftarPemasukan.length > 0 && (
              <div>
                <h3 className="text-lg font-extrabold text-[#1C1917] flex items-center gap-2 mb-3">
                  <TrendingUp
                    className="w-5 h-5 text-[#14532D]"
                    aria-hidden="true"
                  />
                  <span>Daftar Pemasukan Lain ({daftarPemasukan.length})</span>
                </h3>
                <ul className="divide-y divide-[#E7E2D8]">
                  {daftarPemasukan.map((item) => (
                    <li
                      key={item.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-lg font-bold text-[#1C1917]">
                          {item.keterangan}
                        </div>
                        <div className="text-sm font-medium text-[#57534E]">
                          {formatTanggalIndonesia(item.tanggal)} · Jam {item.jam}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg sm:text-xl font-extrabold font-mono-num text-[#14532D]">
                          + {formatRupiah(item.nominal)}
                        </span>
                        {konfirmasiHapusId === item.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onHapusPemasukan(item.id);
                              setKonfirmasiHapusId(null);
                            }}
                            className="min-h-[44px] px-3 rounded-lg bg-[#B91C1C] text-white font-bold text-sm cursor-pointer"
                          >
                            Yakin Hapus?
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Hapus pemasukan ${item.keterangan}`}
                            onClick={() => setKonfirmasiHapusId(item.id)}
                            className="min-h-[44px] min-w-[44px] rounded-lg border border-[#D6D0C4] bg-white hover:border-[#B91C1C] text-[#57534E] hover:text-[#B91C1C] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-5 h-5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

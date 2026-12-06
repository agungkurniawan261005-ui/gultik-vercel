import { useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Check,
  CheckCircle2,
  Minus,
  Plus,
  QrCode,
  Settings2,
} from 'lucide-react';
import type { MetodePembayaran } from '../types/warung';
import { formatRupiah, validasiPenjualan } from '../utils/warungLogic';

interface CatatPenjualanPanelProps {
  hargaPorsi: number;
  onUbahHargaPorsi: (hargaBaru: number) => void;
  onSimpanPenjualan: (porsi: number, metode: MetodePembayaran) => void;
}

const PILIHAN_PORSI_CEPAT = [1, 2, 3, 4, 5];
const PILIHAN_HARGA_CEPAT = [12000, 15000, 18000, 20000];

export function CatatPenjualanPanel({
  hargaPorsi,
  onUbahHargaPorsi,
  onSimpanPenjualan,
}: CatatPenjualanPanelProps) {
  const [porsi, setPorsi] = useState<number>(0);
  const [metode, setMetode] = useState<MetodePembayaran | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [notifikasiSukses, setNotifikasiSukses] = useState<string | null>(null);
  const [editHargaTerbuka, setEditHargaTerbuka] = useState<boolean>(false);
  const [inputHargaManual, setInputHargaManual] = useState<string>(
    String(hargaPorsi)
  );

  const totalTagihan = porsi * hargaPorsi;

  const pilihPorsi = (jumlah: number) => {
    const aman = Math.max(0, jumlah);
    setPorsi(aman);
    setPesanError(null);
    setNotifikasiSukses(null);
  };

  const pilihMetode = (metodeDipilih: MetodePembayaran) => {
    setMetode(metodeDipilih);
    setPesanError(null);
    setNotifikasiSukses(null);
  };

  const handleSimpan = () => {
    const error = validasiPenjualan(porsi, metode);
    if (error) {
      setPesanError(error);
      setNotifikasiSukses(null);
      return;
    }
    if (!metode) return;

    const porsiTersimpan = porsi;
    const totalTersimpan = porsi * hargaPorsi;
    const metodeTersimpan = metode;

    onSimpanPenjualan(porsiTersimpan, metodeTersimpan);
    setPorsi(0);
    setMetode(null);
    setPesanError(null);
    setNotifikasiSukses(
      `Transaksi berhasil — ${porsiTersimpan} porsi (${formatRupiah(
        totalTersimpan
      )} · ${metodeTersimpan}) sudah dicatat.`
    );
  };

  const handleTerapkanHargaManual = () => {
    const angka = Number.parseInt(inputHargaManual.replace(/[^\d]/g, ''), 10);
    if (Number.isFinite(angka) && angka >= 1000) {
      onUbahHargaPorsi(angka);
      setInputHargaManual(String(angka));
      setEditHargaTerbuka(false);
    }
  };

  return (
    <section
      aria-labelledby="judul-catat-penjualan"
      className="bg-white border border-[#D6D0C4] rounded-2xl p-4 sm:p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E7E2D8]">
        <div>
          <h2
            id="judul-catat-penjualan"
            className="text-2xl font-extrabold text-[#1C1917] tracking-tight"
          >
            Catat Penjualan
          </h2>
          <p className="text-base text-[#57534E] mt-0.5">
            Ketuk jumlah porsi lalu pilih cara bayar.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setInputHargaManual(String(hargaPorsi));
            setEditHargaTerbuka((prev) => !prev);
          }}
          aria-expanded={editHargaTerbuka}
          className="inline-flex items-center gap-2 min-h-[46px] px-4 py-2 rounded-xl border border-[#C9C2B4] bg-[#FAF8F4] hover:bg-[#EFECE4] text-[#1C1917] font-bold text-base transition-colors cursor-pointer"
        >
          <Settings2 className="w-5 h-5 text-[#14532D]" aria-hidden="true" />
          <span>Harga: {formatRupiah(hargaPorsi)}/porsi</span>
        </button>
      </div>

      {editHargaTerbuka && (
        <div
          aria-label="Pengaturan harga per porsi"
          className="mt-4 p-4 rounded-xl bg-[#FAF8F4] border border-[#D6D0C4]"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-lg font-bold text-[#1C1917]">
              Atur Harga Satuan per Porsi
            </h3>
            <button
              type="button"
              onClick={() => setEditHargaTerbuka(false)}
              className="min-h-[44px] px-3 text-base font-bold text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              Tutup
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
            {PILIHAN_HARGA_CEPAT.map((opsiHarga) => {
              const aktif = hargaPorsi === opsiHarga;
              return (
                <button
                  key={opsiHarga}
                  type="button"
                  onClick={() => {
                    onUbahHargaPorsi(opsiHarga);
                    setInputHargaManual(String(opsiHarga));
                    setEditHargaTerbuka(false);
                  }}
                  className={`min-h-[50px] px-3 py-2 rounded-xl border-2 font-mono-num font-bold text-base transition-colors cursor-pointer ${
                    aktif
                      ? 'bg-[#14532D] border-[#14532D] text-white'
                      : 'bg-white border-[#D6D0C4] text-[#1C1917] hover:border-[#14532D]'
                  }`}
                >
                  {formatRupiah(opsiHarga)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="input-harga-porsi" className="sr-only">
              Harga per porsi dalam Rupiah
            </label>
            <input
              id="input-harga-porsi"
              type="number"
              inputMode="numeric"
              min={1000}
              step={500}
              value={inputHargaManual}
              onChange={(e) => setInputHargaManual(e.target.value)}
              className="flex-1 min-h-[50px] px-4 rounded-xl border-2 border-[#D6D0C4] bg-white text-xl font-bold font-mono-num text-[#1C1917] focus:outline-none focus:border-[#14532D]"
              placeholder="Contoh: 15000"
            />
            <button
              type="button"
              onClick={handleTerapkanHargaManual}
              className="min-h-[50px] px-6 rounded-xl bg-[#1C1917] hover:bg-[#292524] text-white font-bold text-lg cursor-pointer"
            >
              Simpan Harga
            </button>
          </div>
        </div>
      )}

      {/* Bagian 1: Jumlah Porsi */}
      <div className="mt-5">
        <div className="text-lg font-bold text-[#1C1917] mb-2.5">
          1. Pilih Jumlah Porsi
        </div>

        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {PILIHAN_PORSI_CEPAT.map((jumlah) => {
            const terpilih = porsi === jumlah;
            return (
              <button
                key={jumlah}
                type="button"
                onClick={() => pilihPorsi(jumlah)}
                aria-pressed={terpilih}
                aria-label={`Pilih ${jumlah} porsi`}
                className={`min-h-[64px] sm:min-h-[68px] rounded-xl border-2 flex flex-col items-center justify-center transition-transform active:scale-[0.98] cursor-pointer ${
                  terpilih
                    ? 'bg-[#14532D] border-[#14532D] text-white shadow-sm'
                    : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917] hover:border-[#14532D] hover:bg-[#F0EFE9]'
                }`}
              >
                <span className="text-2xl sm:text-3xl font-extrabold font-mono-num leading-none">
                  {jumlah}
                </span>
                <span
                  className={`text-xs sm:text-sm font-bold mt-1 ${
                    terpilih ? 'text-emerald-100' : 'text-[#57534E]'
                  }`}
                >
                  Porsi
                </span>
              </button>
            );
          })}
        </div>

        {/* Tombol Kurang (-) & Tambah (+) Besar */}
        <div className="mt-3 flex items-center justify-between gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-[#FAF8F4]">
          <button
            type="button"
            onClick={() => pilihPorsi(porsi - 1)}
            aria-label="Kurangi jumlah porsi"
            className="min-h-[56px] min-w-[60px] sm:min-w-[84px] rounded-xl bg-white border-2 border-[#C9C2B4] hover:border-[#1C1917] active:scale-[0.97] flex items-center justify-center text-[#1C1917] transition-transform cursor-pointer"
          >
            <Minus className="w-7 h-7 stroke-[2.75]" aria-hidden="true" />
          </button>

          <div className="text-center px-2 min-w-0">
            <div className="text-xs sm:text-sm font-bold text-[#57534E]">
              Jumlah Dipilih
            </div>
            <div
              data-testid="jumlah-porsi-aktif"
              className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1C1917] whitespace-nowrap mt-0.5"
            >
              {porsi} Porsi
            </div>
          </div>

          <button
            type="button"
            onClick={() => pilihPorsi(porsi + 1)}
            aria-label="Tambah jumlah porsi"
            className="min-h-[56px] min-w-[60px] sm:min-w-[84px] rounded-xl bg-[#14532D] hover:bg-[#166534] active:scale-[0.97] flex items-center justify-center text-white transition-transform cursor-pointer"
          >
            <Plus className="w-7 h-7 stroke-[2.75]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bagian 2: Metode Pembayaran */}
      <div className="mt-5">
        <div className="text-lg font-bold text-[#1C1917] mb-2.5">
          2. Pilih Metode Pembayaran
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => pilihMetode('TUNAI')}
            aria-pressed={metode === 'TUNAI'}
            className={`min-h-[78px] sm:min-h-[84px] px-3 sm:px-4 py-2.5 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-transform active:scale-[0.98] cursor-pointer ${
              metode === 'TUNAI'
                ? 'bg-[#14532D] border-[#14532D] text-white shadow-sm'
                : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917] hover:border-[#14532D]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Banknote className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
              <span className="text-xl sm:text-2xl font-extrabold tracking-wide">
                TUNAI
              </span>
              {metode === 'TUNAI' && (
                <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />
              )}
            </div>
            <span
              className={`text-xs sm:text-sm font-semibold ${
                metode === 'TUNAI' ? 'text-emerald-100' : 'text-[#57534E]'
              }`}
            >
              Bayar Uang Cash
            </span>
          </button>

          <button
            type="button"
            onClick={() => pilihMetode('QRIS')}
            aria-pressed={metode === 'QRIS'}
            className={`min-h-[78px] sm:min-h-[84px] px-3 sm:px-4 py-2.5 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-transform active:scale-[0.98] cursor-pointer ${
              metode === 'QRIS'
                ? 'bg-[#B45309] border-[#B45309] text-white shadow-sm'
                : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917] hover:border-[#B45309]'
            }`}
          >
            <div className="flex items-center gap-2">
              <QrCode className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
              <span className="text-xl sm:text-2xl font-extrabold tracking-wide">
                QRIS
              </span>
              {metode === 'QRIS' && (
                <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />
              )}
            </div>
            <span
              className={`text-xs sm:text-sm font-semibold ${
                metode === 'QRIS' ? 'text-amber-100' : 'text-[#57534E]'
              }`}
            >
              Bayar Scan QRIS
            </span>
          </button>
        </div>
      </div>

      {/* Ringkasan Total Tagihan */}
      <div className="mt-5 p-3.5 sm:p-4 rounded-xl bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-base font-bold text-[#57534E]">
            Total Harga Penjualan
          </div>
          <div className="text-sm sm:text-base font-semibold text-[#57534E]">
            {porsi} porsi × {formatRupiah(hargaPorsi)}
            {metode ? ` · ${metode}` : ''}
          </div>
        </div>
        <div
          data-testid="total-tagihan-penjualan"
          className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1C1917]"
        >
          {formatRupiah(totalTagihan)}
        </div>
      </div>

      {/* Pesan Validasi / Sukses */}
      {pesanError && (
        <div
          role="alert"
          className="mt-4 p-3.5 rounded-xl bg-[#FEF2F2] border-2 border-[#B91C1C] text-[#991B1B] flex items-center gap-3 font-bold text-base sm:text-lg"
        >
          <AlertCircle className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>{pesanError}</span>
        </div>
      )}

      {notifikasiSukses && (
        <div
          role="status"
          className="mt-4 p-3.5 rounded-xl bg-[#ECFDF5] border-2 border-[#15803D] text-[#14532D] flex items-center gap-3 font-bold text-base sm:text-lg"
        >
          <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>{notifikasiSukses}</span>
        </div>
      )}

      {/* Tombol Simpan Utama */}
      <div className="mt-4">
        <button
          type="button"
          onClick={handleSimpan}
          className="w-full min-h-[60px] px-6 py-3.5 rounded-xl bg-[#14532D] hover:bg-[#166534] active:scale-[0.99] text-white text-xl font-extrabold tracking-tight flex items-center justify-center gap-2.5 shadow-sm transition-transform cursor-pointer"
        >
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          <span>Simpan Penjualan</span>
        </button>
      </div>
    </section>
  );
}

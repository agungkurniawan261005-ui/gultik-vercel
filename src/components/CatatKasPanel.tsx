import { useState } from 'react';
import {
  AlertCircle,
  ArrowDownCircle,
  ArrowUpCircle,
  Check,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import type { JenisKas } from '../types/warung';
import { formatRupiah, validasiNominalKas } from '../utils/warungLogic';

interface CatatKasPanelProps {
  onSimpanKas: (jenis: JenisKas, nominal: number, keterangan: string) => void;
}

const NOMINAL_CEPAT = [10000, 20000, 50000, 100000];

const KETERANGAN_PENGELUARAN = [
  'Beli daging & jeroan',
  'Gas elpiji 3 kg',
  'Beras & santan',
  'Bumbu & kerupuk',
  'Plastik & kemasan',
];

const KETERANGAN_PEMASUKAN = [
  'Titipan minuman',
  'Pesanan tambahan',
  'Uang kembalian / modal',
];

export function CatatKasPanel({ onSimpanKas }: CatatKasPanelProps) {
  const [jenis, setJenis] = useState<JenisKas>('PENGELUARAN');
  const [nominalText, setNominalText] = useState<string>('');
  const [keterangan, setKeterangan] = useState<string>('');
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [notifikasiSukses, setNotifikasiSukses] = useState<string | null>(null);

  const hasilNominal = validasiNominalKas(nominalText);
  const daftarKeteranganCepat =
    jenis === 'PENGELUARAN' ? KETERANGAN_PENGELUARAN : KETERANGAN_PEMASUKAN;

  const pilihJenis = (jenisBaru: JenisKas) => {
    setJenis(jenisBaru);
    setPesanError(null);
    setNotifikasiSukses(null);
  };

  const pilihNominalCepat = (nilai: number) => {
    setNominalText(String(nilai));
    setPesanError(null);
    setNotifikasiSukses(null);
  };

  const handleSimpan = () => {
    const validasi = validasiNominalKas(nominalText);
    if (!validasi.valid) {
      setPesanError(validasi.pesanError);
      setNotifikasiSukses(null);
      return;
    }

    const keteranganFinal =
      keterangan.trim() ||
      (jenis === 'PENGELUARAN'
        ? 'Pengeluaran operasional'
        : 'Pemasukan tambahan');

    onSimpanKas(jenis, validasi.nilai, keteranganFinal);

    setNominalText('');
    setKeterangan('');
    setPesanError(null);
    setNotifikasiSukses(
      `${
        jenis === 'PENGELUARAN' ? 'Pengeluaran' : 'Pemasukan tambahan'
      } sebesar ${formatRupiah(validasi.nilai)} berhasil disimpan.`
    );
  };

  return (
    <section
      aria-labelledby="judul-catat-kas"
      className="bg-white border border-[#D6D0C4] rounded-2xl p-4 sm:p-6 shadow-sm"
    >
      <div className="pb-4 border-b border-[#E7E2D8]">
        <h2
          id="judul-catat-kas"
          className="text-2xl font-extrabold text-[#1C1917] tracking-tight"
        >
          Catat Pemasukan Lain & Pengeluaran
        </h2>
        <p className="text-base text-[#57534E] mt-0.5">
          Catat belanja bahan, gas, atau pemasukan di luar jualan mangkok.
        </p>
      </div>

      {/* Bagian 1: Pilihan Jenis Transaksi */}
      <div className="mt-6">
        <div className="text-lg sm:text-xl font-bold text-[#1C1917] mb-3">
          1. Pilih Jenis Catatan
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => pilihJenis('PENGELUARAN')}
            aria-pressed={jenis === 'PENGELUARAN'}
            className={`min-h-[80px] px-4 py-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
              jenis === 'PENGELUARAN'
                ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917] hover:border-[#B91C1C]'
            }`}
          >
            <div className="flex items-center gap-3">
              <ArrowUpCircle className="w-8 h-8 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-lg sm:text-xl font-extrabold leading-snug">
                  Pengeluaran Operasional
                </div>
                <div
                  className={`text-sm font-medium ${
                    jenis === 'PENGELUARAN' ? 'text-red-100' : 'text-[#57534E]'
                  }`}
                >
                  Beli bahan, gas, bumbu, plastik
                </div>
              </div>
            </div>
            {jenis === 'PENGELUARAN' && (
              <Check className="w-6 h-6 shrink-0 stroke-[3]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => pilihJenis('PEMASUKAN')}
            aria-pressed={jenis === 'PEMASUKAN'}
            className={`min-h-[80px] px-4 py-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
              jenis === 'PEMASUKAN'
                ? 'bg-[#14532D] border-[#14532D] text-white'
                : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917] hover:border-[#14532D]'
            }`}
          >
            <div className="flex items-center gap-3">
              <ArrowDownCircle
                className="w-8 h-8 shrink-0"
                aria-hidden="true"
              />
              <div>
                <div className="text-lg sm:text-xl font-extrabold leading-snug">
                  Pemasukan Tambahan (Non-Penjualan)
                </div>
                <div
                  className={`text-sm font-medium ${
                    jenis === 'PEMASUKAN'
                      ? 'text-emerald-100'
                      : 'text-[#57534E]'
                  }`}
                >
                  Titipan minuman atau pemasukan lain
                </div>
              </div>
            </div>
            {jenis === 'PEMASUKAN' && (
              <Check className="w-6 h-6 shrink-0 stroke-[3]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Bagian 2: Nominal */}
      <div className="mt-7">
        <div className="flex items-center justify-between gap-2 mb-3">
          <label
            htmlFor="input-nominal-kas"
            className="text-lg sm:text-xl font-bold text-[#1C1917]"
          >
            2. Pilih atau Isi Nominal
          </label>
          {nominalText && (
            <button
              type="button"
              onClick={() => setNominalText('')}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-base font-bold text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF8F4] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Kosongkan</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {NOMINAL_CEPAT.map((nilai) => {
            const terpilih = hasilNominal.valid && hasilNominal.nilai === nilai;
            return (
              <button
                key={nilai}
                type="button"
                onClick={() => pilihNominalCepat(nilai)}
                aria-pressed={terpilih}
                className={`min-h-[60px] px-3 py-2.5 rounded-2xl border-2 font-mono-num text-lg sm:text-xl font-extrabold transition-colors cursor-pointer ${
                  terpilih
                    ? 'bg-[#1C1917] border-[#1C1917] text-white'
                    : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917] hover:border-[#1C1917]'
                }`}
              >
                {formatRupiah(nilai)}
              </button>
            );
          })}
        </div>

        <div className="mt-3.5 relative">
          <span
            aria-hidden="true"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-extrabold text-[#57534E]"
          >
            Rp
          </span>
          <input
            id="input-nominal-kas"
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            value={nominalText}
            onChange={(e) => {
              setNominalText(e.target.value);
              setPesanError(null);
              setNotifikasiSukses(null);
            }}
            placeholder="Ketik nominal jika berbeda, misal 35000"
            className="w-full min-h-[60px] pl-14 pr-4 rounded-2xl border-2 border-[#C9C2B4] bg-white text-2xl font-extrabold font-mono-num text-[#1C1917] placeholder:text-base placeholder:font-sans placeholder:font-normal placeholder:text-[#78716C] focus:outline-none focus:border-[#14532D]"
          />
        </div>
      </div>

      {/* Bagian 3: Keterangan Singkat Opsional */}
      <div className="mt-7">
        <label
          htmlFor="input-keterangan-kas"
          className="block text-lg sm:text-xl font-bold text-[#1C1917] mb-3"
        >
          3. Keterangan Singkat (Opsional)
        </label>

        <div className="flex flex-wrap gap-2 mb-3">
          {daftarKeteranganCepat.map((item) => {
            const aktif = keterangan === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setKeterangan(item)}
                className={`min-h-[46px] px-4 py-2 rounded-xl border-2 text-base font-bold transition-colors cursor-pointer ${
                  aktif
                    ? 'bg-[#1C1917] border-[#1C1917] text-white'
                    : 'bg-[#FAF8F4] border-[#D6D0C4] text-[#1C1917] hover:border-[#1C1917]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <input
          id="input-keterangan-kas"
          type="text"
          value={keterangan}
          onChange={(e) => setKeterangan(e.target.value)}
          placeholder="Atau tulis catatan singkat di sini (boleh dikosongkan)"
          className="w-full min-h-[56px] px-4 rounded-2xl border-2 border-[#C9C2B4] bg-white text-lg font-medium text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#14532D]"
        />
      </div>

      {pesanError && (
        <div
          role="alert"
          className="mt-5 p-4 rounded-xl bg-[#FEF2F2] border-2 border-[#B91C1C] text-[#991B1B] flex items-center gap-3 font-bold text-lg"
        >
          <AlertCircle className="w-7 h-7 shrink-0" aria-hidden="true" />
          <span>{pesanError}</span>
        </div>
      )}

      {notifikasiSukses && (
        <div
          role="status"
          className="mt-5 p-4 rounded-xl bg-[#ECFDF5] border-2 border-[#15803D] text-[#14532D] flex items-center gap-3 font-bold text-lg"
        >
          <CheckCircle2 className="w-7 h-7 shrink-0" aria-hidden="true" />
          <span>{notifikasiSukses}</span>
        </div>
      )}

      <div className="mt-6">
        <button
          type="button"
          onClick={handleSimpan}
          className={`w-full min-h-[68px] px-6 py-4 rounded-2xl text-white text-xl sm:text-2xl font-extrabold tracking-tight flex items-center justify-center gap-3 shadow-sm transition-transform active:scale-[0.99] cursor-pointer ${
            jenis === 'PENGELUARAN'
              ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
              : 'bg-[#14532D] hover:bg-[#166534]'
          }`}
        >
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          <span>
            {jenis === 'PENGELUARAN'
              ? 'Simpan Pengeluaran'
              : 'Simpan Pemasukan'}
          </span>
        </button>
      </div>
    </section>
  );
}

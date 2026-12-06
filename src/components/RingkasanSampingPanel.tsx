import { useState } from 'react';
import { Database, FilePlus2, RotateCcw } from 'lucide-react';
import type { RekapPenjualan, RingkasanKeuangan } from '../types/warung';
import { formatRupiah } from '../utils/warungLogic';

interface RingkasanSampingPanelProps {
  rekapHariIni: RekapPenjualan;
  ringkasanHariIni: RingkasanKeuangan;
  jumlahDataPenjualan: number;
  jumlahDataPemasukan: number;
  jumlahDataPengeluaran: number;
  onIsiDataContoh: () => void;
  onResetData: () => void;
  onBukaRekap: () => void;
}

export function RingkasanSampingPanel({
  rekapHariIni,
  ringkasanHariIni,
  jumlahDataPenjualan,
  jumlahDataPemasukan,
  jumlahDataPengeluaran,
  onIsiDataContoh,
  onResetData,
  onBukaRekap,
}: RingkasanSampingPanelProps) {
  const [konfirmasiReset, setKonfirmasiReset] = useState<boolean>(false);

  return (
    <aside
      aria-label="Ringkasan Hari Ini dan Pengelolaan Data"
      className="space-y-4"
    >
      {/* Ringkasan Cepat Hari Ini */}
      <div className="bg-white border border-[#D6D0C4] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E7E2D8]">
          <h2 className="text-xl font-extrabold text-[#1C1917]">
            Ringkasan Hari Ini
          </h2>
          <button
            type="button"
            onClick={onBukaRekap}
            className="min-h-[44px] px-3 rounded-xl text-base font-bold text-[#14532D] hover:bg-[#ECFDF5] cursor-pointer"
          >
            Lihat Detail
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-semibold text-[#57534E]">
              Porsi Terjual
            </span>
            <span className="text-2xl font-extrabold font-mono-num text-[#1C1917]">
              {rekapHariIni.totalPorsi} Porsi
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-semibold text-[#57534E]">
              Pendapatan Jualan
            </span>
            <span className="text-xl font-extrabold font-mono-num text-[#14532D]">
              {formatRupiah(ringkasanHariIni.pendapatanPenjualan)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-base">
            <span className="font-medium text-[#57534E]">
              Tunai / QRIS
            </span>
            <span className="font-bold font-mono-num text-[#1C1917]">
              {formatRupiah(rekapHariIni.totalTunai)} /{' '}
              {formatRupiah(rekapHariIni.totalQris)}
            </span>
          </div>

          <div className="pt-3 border-t border-[#E7E2D8] flex items-center justify-between gap-2">
            <span className="text-base font-bold text-[#1C1917]">
              Saldo Bersih Hari Ini
            </span>
            <span
              className={`text-2xl font-extrabold font-mono-num ${
                ringkasanHariIni.saldoBersihUsaha >= 0
                  ? 'text-[#14532D]'
                  : 'text-[#B91C1C]'
              }`}
            >
              {formatRupiah(ringkasanHariIni.saldoBersihUsaha)}
            </span>
          </div>
        </div>
      </div>

      {/* Pengelolaan Data Demo & Reset (3 Penyimpanan LocalStorage) */}
      <div className="bg-white border border-[#D6D0C4] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E7E2D8]">
          <Database className="w-5 h-5 text-[#1C1917]" aria-hidden="true" />
          <h2 className="text-xl font-extrabold text-[#1C1917]">
            Penyimpanan Data
          </h2>
        </div>

        <div className="mt-3 text-base text-[#57534E] space-y-1">
          <div className="flex justify-between">
            <span>Data Penjualan</span>
            <span className="font-bold font-mono-num text-[#1C1917]">
              {jumlahDataPenjualan} catatan
            </span>
          </div>
          <div className="flex justify-between">
            <span>Data Pemasukan</span>
            <span className="font-bold font-mono-num text-[#1C1917]">
              {jumlahDataPemasukan} catatan
            </span>
          </div>
          <div className="flex justify-between">
            <span>Data Pengeluaran</span>
            <span className="font-bold font-mono-num text-[#1C1917]">
              {jumlahDataPengeluaran} catatan
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onIsiDataContoh();
              setKonfirmasiReset(false);
            }}
            className="min-h-[52px] px-4 py-2.5 rounded-xl border-2 border-[#14532D] bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#14532D] text-lg font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <FilePlus2 className="w-5 h-5" aria-hidden="true" />
            <span>Isi Data Contoh</span>
          </button>

          {!konfirmasiReset ? (
            <button
              type="button"
              onClick={() => setKonfirmasiReset(true)}
              className="min-h-[54px] px-4 py-3 rounded-xl border-2 border-[#C9C2B4] bg-[#FAF8F4] hover:border-[#B91C1C] hover:text-[#B91C1C] text-[#1C1917] text-lg font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Reset Data</span>
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border-2 border-[#B91C1C] space-y-2.5">
              <div className="text-base font-bold text-[#991B1B] text-center">
                Hapus semua catatan penjualan, pemasukan, dan pengeluaran?
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setKonfirmasiReset(false)}
                  className="min-h-[48px] px-3 rounded-lg border-2 border-[#D6D0C4] bg-white text-[#1C1917] font-bold text-base cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetData();
                    setKonfirmasiReset(false);
                  }}
                  className="min-h-[48px] px-3 rounded-lg bg-[#B91C1C] text-white font-bold text-base cursor-pointer"
                >
                  Ya, Hapus Semua
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

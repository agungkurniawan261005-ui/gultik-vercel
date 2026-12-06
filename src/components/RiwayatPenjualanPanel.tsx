import { useState } from 'react';
import { Banknote, QrCode, Trash2 } from 'lucide-react';
import type { FilterPeriode, TransaksiPenjualan } from '../types/warung';
import { formatRupiah, formatTanggalIndonesia } from '../utils/warungLogic';

interface RiwayatPenjualanPanelProps {
  transaksiTampil: TransaksiPenjualan[];
  totalSemuaTransaksi: number;
  periode: FilterPeriode;
  tanggalDipilih: string;
  onUbahPeriode: (periode: FilterPeriode) => void;
  onHapusTransaksi: (id: string) => void;
}

export function RiwayatPenjualanPanel({
  transaksiTampil,
  totalSemuaTransaksi,
  periode,
  tanggalDipilih,
  onUbahPeriode,
  onHapusTransaksi,
}: RiwayatPenjualanPanelProps) {
  const [konfirmasiHapusId, setKonfirmasiHapusId] = useState<string | null>(
    null
  );

  const labelPeriode =
    periode === 'HARI_INI'
      ? 'Hari Ini'
      : periode === 'SEMUA_WAKTU'
        ? 'Semua Waktu'
        : formatTanggalIndonesia(tanggalDipilih);

  return (
    <section
      aria-labelledby="judul-riwayat-penjualan"
      className="bg-white border border-[#D6D0C4] rounded-2xl p-5 sm:p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E7E2D8]">
        <div>
          <h2
            id="judul-riwayat-penjualan"
            className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]"
          >
            Riwayat Penjualan
          </h2>
          <p className="text-base text-[#57534E] mt-1">
            Daftar transaksi tersimpan ({labelPeriode}).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUbahPeriode('HARI_INI')}
            aria-pressed={periode === 'HARI_INI'}
            className={`min-h-[46px] px-4 rounded-xl border-2 text-base font-bold cursor-pointer ${
              periode === 'HARI_INI'
                ? 'bg-[#14532D] border-[#14532D] text-white'
                : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917]'
            }`}
          >
            Hari Ini
          </button>
          <button
            type="button"
            onClick={() => onUbahPeriode('SEMUA_WAKTU')}
            aria-pressed={periode === 'SEMUA_WAKTU'}
            className={`min-h-[46px] px-4 rounded-xl border-2 text-base font-bold cursor-pointer ${
              periode === 'SEMUA_WAKTU'
                ? 'bg-[#14532D] border-[#14532D] text-white'
                : 'bg-[#FAF8F4] border-[#C9C2B4] text-[#1C1917]'
            }`}
          >
            Semua ({totalSemuaTransaksi})
          </button>
        </div>
      </div>

      {transaksiTampil.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-2xl font-extrabold text-[#57534E]">
            Tidak ada riwayat penjualan
          </p>
          <p className="text-base text-[#78716C] mt-2">
            {totalSemuaTransaksi > 0
              ? 'Belum ada transaksi pada periode ini. Ketuk tombol Semua untuk melihat hari lain.'
              : 'Transaksi penjualan yang disimpan akan muncul di daftar ini.'}
          </p>
        </div>
      ) : (
        <ul
          data-testid="daftar-riwayat-penjualan"
          className="mt-2 divide-y divide-[#E7E2D8]"
        >
          {transaksiTampil.map((item) => (
            <li
              key={item.id}
              className="py-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="min-w-[68px] text-center py-2 px-2.5 rounded-xl bg-[#FAF8F4] border border-[#D6D0C4]">
                  <div className="text-lg font-extrabold font-mono-num text-[#1C1917]">
                    {item.jam}
                  </div>
                  <div className="text-xs font-semibold text-[#57534E]">
                    {formatTanggalIndonesia(item.tanggal)}
                  </div>
                </div>

                <div>
                  <div className="text-xl font-extrabold text-[#1C1917]">
                    {item.porsi} Porsi
                  </div>
                  <div className="text-sm font-medium text-[#57534E]">
                    @{formatRupiah(item.hargaSatuan)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 ml-auto">
                <div className="text-right">
                  <div className="text-xl sm:text-2xl font-extrabold font-mono-num text-[#1C1917]">
                    {formatRupiah(item.totalHarga)}
                  </div>
                  <div className="mt-1 flex justify-end">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-extrabold border ${
                        item.metode === 'TUNAI'
                          ? 'bg-[#ECFDF5] border-[#86EFAC] text-[#14532D]'
                          : 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]'
                      }`}
                    >
                      {item.metode === 'TUNAI' ? (
                        <Banknote className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <QrCode className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{item.metode}</span>
                    </span>
                  </div>
                </div>

                {konfirmasiHapusId === item.id ? (
                  <button
                    type="button"
                    onClick={() => {
                      onHapusTransaksi(item.id);
                      setKonfirmasiHapusId(null);
                    }}
                    className="min-h-[46px] px-3 rounded-xl bg-[#B91C1C] text-white font-bold text-sm cursor-pointer"
                  >
                    Yakin Hapus?
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label={`Hapus transaksi ${item.porsi} porsi jam ${item.jam}`}
                    onClick={() => setKonfirmasiHapusId(item.id)}
                    className="min-h-[46px] min-w-[46px] rounded-xl border-2 border-[#E7E2D8] bg-[#FAF8F4] hover:border-[#B91C1C] text-[#57534E] hover:text-[#B91C1C] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

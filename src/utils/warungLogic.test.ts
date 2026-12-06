import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_KEYS,
  bacaDaftarDariStorage,
  buatDataContoh,
  buatTransaksiPenjualan,
  filterBerdasarkanPeriode,
  formatRupiah,
  hitungRekapPenjualan,
  hitungRingkasanKeuangan,
  simpanDaftarKeStorage,
  validasiNominalKas,
  validasiPenjualan,
  type StorageAdapter,
} from './warungLogic';

function createMemoryStorage(): StorageAdapter {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, val) => {
      map.set(key, val);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

test('formatRupiah formats Indonesian currency cleanly', () => {
  assert.equal(formatRupiah(15000), 'Rp 15.000');
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatRupiah(-25000), '-Rp 25.000');
});

test('validasiPenjualan enforces required porsi and payment method', () => {
  assert.equal(validasiPenjualan(0, 'TUNAI'), 'Jumlah porsi harus diisi');
  assert.equal(validasiPenjualan(-2, 'QRIS'), 'Jumlah porsi harus diisi');
  assert.equal(validasiPenjualan(2, null), 'Pilih metode pembayaran');
  assert.equal(validasiPenjualan(3, 'QRIS'), null);
});

test('validasiNominalKas rejects empty, zero, and negative amounts', () => {
  assert.deepEqual(validasiNominalKas(''), {
    valid: false,
    nilai: 0,
    pesanError: 'Nominal tidak valid',
  });
  assert.deepEqual(validasiNominalKas('0'), {
    valid: false,
    nilai: 0,
    pesanError: 'Nominal tidak valid',
  });
  assert.deepEqual(validasiNominalKas(-5000), {
    valid: false,
    nilai: 0,
    pesanError: 'Nominal tidak valid',
  });
  assert.deepEqual(validasiNominalKas('Rp 50.000'), {
    valid: true,
    nilai: 50000,
    pesanError: null,
  });
});

test('hitungRekapPenjualan separates Tunai and QRIS accurately', () => {
  const waktu = new Date(2026, 10, 24, 19, 30);
  const t1 = buatTransaksiPenjualan(2, 15000, 'TUNAI', waktu);
  const t2 = buatTransaksiPenjualan(3, 15000, 'QRIS', waktu);
  const t3 = buatTransaksiPenjualan(1, 15000, 'TUNAI', waktu);

  const rekap = hitungRekapPenjualan([t1, t2, t3]);
  assert.equal(rekap.totalTransaksi, 3);
  assert.equal(rekap.totalPorsi, 6);
  assert.equal(rekap.totalPendapatan, 90000);
  assert.equal(rekap.totalTunai, 45000);
  assert.equal(rekap.porsiTunai, 3);
  assert.equal(rekap.totalQris, 45000);
  assert.equal(rekap.porsiQris, 3);
});

test('hitungRingkasanKeuangan computes Pendapatan Penjualan + Pemasukan Lain - Pengeluaran', () => {
  const demo = buatDataContoh(new Date(2026, 10, 24, 20, 0));
  const hariIni = '2026-11-24';

  const jualHariIni = filterBerdasarkanPeriode(
    demo.penjualan,
    'HARI_INI',
    hariIni,
    hariIni
  );
  const masukHariIni = filterBerdasarkanPeriode(
    demo.pemasukan,
    'HARI_INI',
    hariIni,
    hariIni
  );
  const keluarHariIni = filterBerdasarkanPeriode(
    demo.pengeluaran,
    'HARI_INI',
    hariIni,
    hariIni
  );

  const ringkasan = hitungRingkasanKeuangan(
    jualHariIni,
    masukHariIni,
    keluarHariIni
  );
  // Penjualan hari ini: 30k + 45k + 15k + 60k = 150.000
  // Pemasukan lain hari ini: 40.000
  // Pengeluaran hari ini: 50.000 + 22.000 = 72.000
  // Saldo bersih = 150.000 + 40.000 - 72.000 = 118.000
  assert.equal(ringkasan.pendapatanPenjualan, 150000);
  assert.equal(ringkasan.pemasukanLain, 40000);
  assert.equal(ringkasan.totalPengeluaran, 72000);
  assert.equal(ringkasan.saldoBersihUsaha, 118000);

  const ringkasanSemua = hitungRingkasanKeuangan(
    demo.penjualan,
    demo.pemasukan,
    demo.pengeluaran
  );
  assert.equal(ringkasanSemua.pendapatanPenjualan, 225000);
  assert.equal(ringkasanSemua.pemasukanLain, 90000);
  assert.equal(ringkasanSemua.totalPengeluaran, 102000);
  assert.equal(ringkasanSemua.saldoBersihUsaha, 213000);
});

test('3 separate LocalStorage stores persist independently', () => {
  const storage = createMemoryStorage();
  const demo = buatDataContoh(new Date(2026, 10, 24, 20, 0));

  simpanDaftarKeStorage(storage, STORAGE_KEYS.PENJUALAN, demo.penjualan);
  simpanDaftarKeStorage(storage, STORAGE_KEYS.PEMASUKAN, demo.pemasukan);
  simpanDaftarKeStorage(storage, STORAGE_KEYS.PENGELUARAN, demo.pengeluaran);

  assert.equal(
    bacaDaftarDariStorage(storage, STORAGE_KEYS.PENJUALAN).length,
    demo.penjualan.length
  );
  assert.equal(
    bacaDaftarDariStorage(storage, STORAGE_KEYS.PEMASUKAN).length,
    demo.pemasukan.length
  );
  assert.equal(
    bacaDaftarDariStorage(storage, STORAGE_KEYS.PENGELUARAN).length,
    demo.pengeluaran.length
  );
});

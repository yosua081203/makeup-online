import { prisma } from "@/lib/prisma";

async function getStats() {
  const totalOrders = await prisma.booking.count();
  const allBookings = await prisma.booking.findMany({ include: { product: true } });
  const totalRevenue = allBookings.reduce((sum, item) => sum + item.product.harga, 0);
  const outOfStock = await prisma.product.count({ where: { stok: 0 } });
  
  return { totalOrders, totalRevenue, outOfStock };
}

export default async function AdminDashboard() {
  const stats = await getStats();
  const bookings = await prisma.booking.findMany({
    include: { product: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">ADMIN <span className="text-pink-600">DASHBOARD</span></h1>
          <div className="flex gap-4">
            <a href="/" className="px-6 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 transition">Lihat Toko</a>
            <a href="/admin/tambah-produk" className="px-6 py-2 bg-pink-600 text-white rounded-xl text-sm font-bold hover:bg-pink-700 shadow-lg shadow-pink-200 transition">+ Tambah Produk</a>
          </div>
        </div>

        {/* KOTAK LAPORAN (STATISTIK) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <p className="text-slate-400 text-sm font-bold uppercase tracking-wider">Total Pendapatan</p>
            <h3 className="text-3xl font-black text-slate-800 mt-2">Rp {stats.totalRevenue.toLocaleString("id-ID")}</h3>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <p className="text-slate-400 text-sm font-bold uppercase tracking-wider">Total Pesanan</p>
            <h3 className="text-3xl font-black text-slate-800 mt-2">{stats.totalOrders} <span className="text-sm font-medium text-slate-400 italic">Booking</span></h3>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <p className="text-slate-400 text-sm font-bold uppercase tracking-wider">Kehabisan Stok</p>
            <h3 className={`text-3xl font-black mt-2 ${stats.outOfStock > 0 ? 'text-red-500' : 'text-green-500'}`}>
              {stats.outOfStock} <span className="text-sm font-medium text-slate-400 italic">Produk</span>
            </h3>
          </div>
        </div>

        {/* TABEL PESANAN TERBARU */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50">
            <h4 className="font-bold text-slate-800 italic uppercase">Log Pesanan Terkini</h4>
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-400 text-xs uppercase font-bold">
              <tr>
                <th className="p-5">No. Pesanan</th>
                <th className="p-5">Pelanggan</th>
                <th className="p-5">Produk</th>
                <th className="p-5">Tanggal Sesi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {bookings.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-5 font-mono text-pink-600 font-bold">{item.nomorPesanan}</td>
                  <td className="p-5">
                    <div className="font-bold text-slate-800">{item.namaPelanggan}</div>
                    <div className="text-xs text-slate-400">{item.email}</div>
                  </td>
                  <td className="p-5">
                    <span className="px-3 py-1 bg-pink-50 text-pink-600 rounded-full text-xs font-bold uppercase tracking-tighter">
                      {item.product.nama}
                    </span>
                  </td>
                  <td className="p-5 text-slate-500 text-sm font-medium">
                    {new Date(item.tanggalBooking).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
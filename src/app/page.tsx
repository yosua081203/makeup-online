"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Product {
  id: number;
  nama: string;
  harga: number;
  stok: number;
  deskripsi: string;
  gambar: string;
}

interface Booking {
  id: number;
  nomorPesanan: string;
  namaPelanggan: string;
  email: string;
  tanggalBooking: string;
  product: { nama: string; harga: number };
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [view, setView] = useState<"katalog" | "laporan">("katalog");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchProducts();
    const status = localStorage.getItem("isAdmin");
    if (status === "true") {
      setIsAdmin(true);
      fetchAdminData();
    }
  }, []);

  const fetchProducts = async () => {
    const res = await fetch("/api/products");
    const data = await res.json();
    setProducts(data);
  };

  const fetchAdminData = async () => {
    const res = await fetch("/api/bookings");
    const data = await res.json();
    setBookings(data);
  };

  const handleLogout = () => {
    localStorage.removeItem("isAdmin");
    setIsAdmin(false);
    window.location.reload();
  };

  // FUNGSI HAPUS PRODUK
  const handleDeleteProduct = async (id: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus produk ini secara permanen?")) {
      await fetch(`/api/products?id=${id}`, { method: "DELETE" });
      fetchProducts(); // Segarkan daftar produk setelah dihapus
    }
  };

  const handleSelesaikan = async (id: number) => {
    if(confirm("Selesaikan pesanan ini?")) {
        await fetch(`/api/bookings?id=${id}`, { method: "DELETE" });
        fetchAdminData();
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const body = {
        id: editProduct?.id,
        nama: formData.get("nama"),
        harga: formData.get("harga"),
        stok: formData.get("stok"),
        deskripsi: formData.get("deskripsi"),
    };

    const res = await fetch("/api/products/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    if (res.ok) {
        setEditProduct(null);
        fetchProducts();
    }
    setIsLoading(false);
  };

  const handleBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const body = {
      namaPelanggan: formData.get("namaPelanggan"),
      email: formData.get("email"),
      tanggalBooking: formData.get("tanggal"),
      pesan: formData.get("pesan"),
      productId: selectedProduct?.id,
    };

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const result = await res.json();
    if (res.ok) {
      setOrderId(result.nomorPesanan);
      setSelectedProduct(null);
      fetchProducts();
    }
    setIsLoading(false);
  };

  const totalRevenue = bookings.reduce((sum, item) => sum + item.product.harga, 0);

  return (
    <main className="min-h-screen bg-slate-50 pb-20">
      {/* NAVBAR */}
      <nav className="bg-white shadow-md sticky top-0 z-50 border-b border-pink-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-black text-pink-600 cursor-pointer" onClick={() => setView("katalog")}>
            GLOW<span className="text-slate-800">MAKEUP</span>
          </h1>
          <div className="flex items-center gap-2">
            {isAdmin ? (
              <>
                <button onClick={() => setView("katalog")} className={`text-sm font-bold px-4 py-2 rounded-xl ${view === "katalog" ? "bg-pink-500 text-white" : "text-slate-600"}`}>Produk</button>
                <button onClick={() => setView("laporan")} className={`text-sm font-bold px-4 py-2 rounded-xl ${view === "laporan" ? "bg-pink-500 text-white" : "text-slate-600"}`}>Laporan</button>
                <button onClick={handleLogout} className="text-sm font-bold text-red-500 bg-red-50 px-4 py-2 rounded-xl">Logout</button>
              </>
            ) : (
              <a href="/login" className="px-5 py-2 text-sm font-bold text-slate-600 border rounded-xl">Login Admin</a>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 mt-10">
        {/* VIEW LAPORAN */}
        {isAdmin && view === "laporan" && (
          <div className="animate-in fade-in zoom-in duration-300">
             <div className="flex justify-between items-end mb-8">
                <h2 className="text-3xl font-black text-slate-800 uppercase italic">Laporan Pesanan</h2>
                <div className="text-right">
                    <p className="text-xs font-bold text-slate-400 uppercase">Total Omzet</p>
                    <p className="text-2xl font-black text-pink-600">Rp {totalRevenue.toLocaleString("id-ID")}</p>
                </div>
             </div>
             <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-xl">
                <table className="w-full text-left">
                    <thead className="bg-slate-900 text-white text-xs font-bold uppercase tracking-widest">
                        <tr><th className="py-6 px-6">ID Pesanan</th><th className="py-6 px-6">Detail Pelanggan</th><th className="py-6 px-6">Produk Dipilih</th><th className="py-6 px-6 text-right">Tindakan</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {bookings.map(book => (
                            <tr key={book.id} className="hover:bg-slate-50 transition-colors">
                                <td className="py-6 px-6 font-mono font-black text-pink-600">{book.nomorPesanan}</td>
                                <td className="py-6 px-6">
                                    <div className="font-bold text-slate-800">{book.namaPelanggan}</div>
                                    <div className="text-xs text-slate-400">{book.email}</div>
                                </td>
                                <td className="py-6 px-6">{book.product.nama}</td>
                                <td className="py-6 px-6 text-right">
                                    <button onClick={() => handleSelesaikan(book.id)} className="bg-green-500 text-white px-6 py-2 rounded-full text-xs font-bold hover:bg-green-600 shadow-md shadow-green-100">Selesaikan</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
          </div>
        )}

        {/* VIEW KATALOG */}
        {view === "katalog" && (
          <div className="animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-black text-slate-800 uppercase italic">
                    {isAdmin ? "Manajemen Stok & Produk" : "Katalog Makeup Kami"}
                </h2>
                {isAdmin && (
                    <a href="/admin/tambah-produk" className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-pink-600 transition shadow-lg">+ Tambah Produk</a>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {products.map((product) => (
                <div key={product.id} className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm hover:shadow-2xl transition-all">
                  <div className="h-64 overflow-hidden relative">
                    <img src={product.gambar} alt={product.nama} className="w-full h-full object-cover" />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-4 py-1 rounded-full font-black text-pink-600 shadow-sm">
                        Rp {product.harga.toLocaleString("id-ID")}
                    </div>
                  </div>
                  <div className="p-8">
                    <h4 className="text-xl font-bold text-slate-800 mb-2">{product.nama}</h4>
                    <p className="text-slate-400 text-sm line-clamp-2 mb-6">{product.deskripsi}</p>
                    <div className="pt-6 border-t flex justify-between items-center">
                        <span className="text-xs font-black text-slate-300 uppercase tracking-widest">Stok: {product.stok}</span>
                        {isAdmin ? (
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setEditProduct(product)} 
                                    className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-200 transition"
                                >
                                    Edit
                                </button>
                                <button 
                                    onClick={() => handleDeleteProduct(product.id)} 
                                    className="bg-red-50 text-red-500 px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-500 hover:text-white transition"
                                >
                                    Hapus
                                </button>
                            </div>
                        ) : (
                            <button 
                                onClick={() => setSelectedProduct(product)} 
                                disabled={product.stok <= 0}
                                className={`px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest text-white shadow-lg transition-all ${product.stok > 0 ? 'bg-pink-500 hover:bg-pink-600 shadow-pink-100' : 'bg-slate-300'}`}
                            >
                                {product.stok > 0 ? "Booking" : "Habis"}
                            </button>
                        )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODAL EDIT (SAMA) */}
      {editProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl">
            <h3 className="text-2xl font-black text-slate-800 mb-6 uppercase">Edit <span className="text-pink-600">Produk</span></h3>
            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <input name="nama" type="text" defaultValue={editProduct.nama} required className="w-full p-4 bg-slate-50 border rounded-2xl outline-none" />
              <div className="grid grid-cols-2 gap-4">
                <input name="harga" type="number" defaultValue={editProduct.harga} required className="w-full p-4 bg-slate-50 border rounded-2xl outline-none" placeholder="Harga" />
                <input name="stok" type="number" defaultValue={editProduct.stok} required className="w-full p-4 bg-slate-50 border rounded-2xl outline-none" placeholder="Stok" />
              </div>
              <textarea name="deskripsi" defaultValue={editProduct.deskripsi} required rows={3} className="w-full p-4 bg-slate-50 border rounded-2xl outline-none"></textarea>
              <div className="flex gap-2 pt-4">
                <button type="button" onClick={() => setEditProduct(null)} className="flex-1 font-bold text-slate-400">Batal</button>
                <button type="submit" disabled={isLoading} className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold uppercase tracking-widest">
                    {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FORM BOOKING (SAMA) */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl p-10 animate-in zoom-in duration-300">
            <h3 className="text-2xl font-black text-slate-800 mb-6 uppercase tracking-widest text-center">Form Booking</h3>
            <form onSubmit={handleBooking} className="space-y-4">
              <input name="namaPelanggan" type="text" placeholder="Nama Lengkap" required className="w-full p-4 bg-slate-50 border rounded-2xl outline-none" />
              <input name="email" type="email" placeholder="Alamat Email" required className="w-full p-4 bg-slate-50 border rounded-2xl outline-none" />
              <input name="tanggal" type="datetime-local" required className="w-full p-4 bg-slate-50 border rounded-2xl outline-none" />
              <textarea name="pesan" placeholder="Pesan khusus (opsional)" className="w-full p-4 bg-slate-50 border rounded-2xl outline-none" rows={2}></textarea>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setSelectedProduct(null)} className="flex-1 font-bold text-slate-400">Batal</button>
                <button type="submit" disabled={isLoading} className="flex-[2] py-4 bg-pink-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-pink-100 hover:bg-pink-600 transition-all">
                    {isLoading ? "Memproses..." : "Konfirmasi Pesanan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NOMOR PESANAN (SAMA) */}
      {orderId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[110] flex items-center justify-center p-4">
            <div className="bg-white p-12 rounded-[4rem] text-center max-w-sm w-full shadow-2xl">
                <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 text-5xl font-black">✓</div>
                <h3 className="text-3xl font-black text-slate-800 mb-2">Sukses!</h3>
                <p className="text-slate-400 text-sm mb-8">Simpan ID Pesanan Anda:</p>
                <div className="bg-pink-50 p-8 rounded-[2rem] font-mono text-4xl font-black text-pink-600 mb-10 border-2 border-dashed border-pink-200">
                    {orderId}
                </div>
                <button onClick={() => setOrderId(null)} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800">Tutup</button>
            </div>
        </div>
      )}
    </main>
  );
}
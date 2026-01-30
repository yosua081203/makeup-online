"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TambahProduk() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      nama: formData.get("nama"),
      harga: formData.get("harga"),
      stok: formData.get("stok"),
      deskripsi: formData.get("deskripsi"),
      gambar: formData.get("gambar"), // Sekarang kita ambil link URL
    };

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        alert("Produk Berhasil Ditambahkan!");
        router.push("/");
        router.refresh();
      } else {
        alert("Gagal menambahkan produk");
      }
    } catch (error) {
      alert("Terjadi kesalahan koneksi");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-xl mx-auto bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100">
        <h1 className="text-3xl font-black text-slate-800 mb-8 uppercase italic">Tambah <span className="text-pink-600">Layanan</span></h1>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <input name="nama" type="text" placeholder="Nama Produk/Layanan" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-pink-500" />
          
          <div className="grid grid-cols-2 gap-4">
            <input name="harga" type="number" placeholder="Harga (Rp)" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" />
            <input name="stok" type="number" placeholder="Jumlah Stok" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" />
          </div>

          <textarea name="deskripsi" placeholder="Deskripsi Singkat" required rows={3} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none"></textarea>
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase ml-2">Link URL Gambar</label>
            <input name="gambar" type="text" placeholder="https://contoh.com/gambar-makeup.jpg" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-pink-500" />
            <p className="text-[10px] text-slate-400 ml-2">*Cari gambar di Google, Klik Kanan, pilih "Copy Image Address"</p>
          </div>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={() => router.back()} className="flex-1 font-bold text-slate-400">Batal</button>
            <button type="submit" disabled={isLoading} className="flex-[2] py-4 bg-pink-500 text-white font-black rounded-2xl shadow-lg shadow-pink-100 uppercase tracking-widest hover:bg-pink-600 transition-all">
              {isLoading ? "Menyimpan..." : "Simpan Produk"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
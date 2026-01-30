import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import fs from "fs/promises";
import path from "path";

export default function TambahProdukPage() {
  async function handleCreateProduct(formData: FormData) {
    "use server";

    const nama = formData.get("nama") as string;
    const harga = parseFloat(formData.get("harga") as string);
    const stok = parseInt(formData.get("stok") as string);
    const deskripsi = formData.get("deskripsi") as string;
    const file = formData.get("gambar") as File;

    if (!file || file.size === 0) {
      throw new Error("Gambar harus diunggah");
    }

    // Proses Simpan Gambar ke folder public/uploads
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${Date.now()}-${file.name}`;
    const filePath = path.join(process.cwd(), "public/uploads", fileName);
    
    await fs.writeFile(filePath, buffer);
    const gambarUrl = `/uploads/${fileName}`;

    // Simpan ke Database
    await prisma.product.create({
      data: {
        nama,
        harga,
        stok,
        deskripsi,
        gambar: gambarUrl,
      },
    });

    revalidatePath("/");
    redirect("/admin"); // Setelah sukses, kembali ke halaman utama admin
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-10">
        <h1 className="text-3xl font-bold text-slate-800 mb-8 text-center">Tambah Produk Makeup</h1>
        
        <form action={handleCreateProduct} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Produk</label>
            <input name="nama" type="text" required className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" placeholder="Contoh: Bridal Glam Makeup" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Harga (Rp)</label>
              <input name="harga" type="number" required className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" placeholder="500000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Stok Barang</label>
              <input name="stok" type="number" required className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" placeholder="10" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Deskripsi Singkat</label>
            <textarea name="deskripsi" required rows={4} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" placeholder="Jelaskan keunggulan produk ini..."></textarea>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Gambar Produk</label>
            <input name="gambar" type="file" accept="image/*" required className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100" />
          </div>

          <div className="pt-4 flex gap-3">
            <button type="submit" className="flex-1 bg-pink-500 text-white py-3 rounded-lg font-bold hover:bg-pink-600 transition shadow-lg">
              Simpan Produk
            </button>
            <a href="/admin" className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg font-bold hover:bg-slate-300 transition text-center">
              Batal
            </a>
          </div>
        </form>
      </div>
    </main>
  );
}
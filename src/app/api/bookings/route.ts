import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// 1. FUNGSI GET: Mengambil semua data pesanan untuk Laporan Admin
export async function GET() {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        product: true, // Mengambil info nama produk dari tabel Product
      },
      orderBy: {
        createdAt: 'desc', // Urutkan dari yang terbaru
      },
    });
    return NextResponse.json(bookings);
  } catch (error: any) {
    console.error("EROR GET API:", error.message);
    return NextResponse.json({ message: "Gagal mengambil data laporan" }, { status: 500 });
  }
}

// 2. FUNGSI POST: Menerima pesanan baru dari pengunjung (Checkout)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validasi data minimal agar tidak error saat simpan
    if (!body.productId || !body.namaPelanggan || !body.tanggalBooking) {
      return NextResponse.json({ message: "Data tidak lengkap" }, { status: 400 });
    }

    // Membuat Nomor Pesanan unik (Timestamp)
    const noPesanan = `GLW-${Date.now()}`;

    // Jalankan Transaksi: Simpan Pesanan DAN Kurangi Stok secara otomatis
    const result = await prisma.$transaction(async (tx) => {
      // Cek stok produk terbaru
      const product = await tx.product.findUnique({
        where: { id: Number(body.productId) },
      });

      if (!product) throw new Error("Produk tidak ditemukan");
      if (product.stok <= 0) throw new Error("Maaf, stok produk ini sudah habis");

      // Kurangi stok produk sebanyak 1
      await tx.product.update({
        where: { id: Number(body.productId) },
        data: { stok: product.stok - 1 },
      });

      // Simpan data booking ke database
      return await tx.booking.create({
        data: {
          nomorPesanan: noPesanan,
          namaPelanggan: String(body.namaPelanggan),
          email: String(body.email),
          tanggalBooking: new Date(body.tanggalBooking),
          pesan: String(body.pesan || ""),
          productId: Number(body.productId),
        },
      });
    });

    // Mengembalikan hasil sukses ke tampilan (Frontend)
    return NextResponse.json(result);

  } catch (error: any) {
    console.error("EROR POST API:", error.message);
    return NextResponse.json({ message: error.message || "Gagal memproses pesanan" }, { status: 500 });
  }
}

// 3. FUNGSI DELETE: Menyelesaikan pesanan (Menghapus dari daftar aktif)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "ID tidak ditemukan" }, { status: 400 });
    }

    await prisma.booking.delete({
      where: { 
        id: parseInt(id) 
      },
    });

    return NextResponse.json({ message: "Pesanan berhasil diselesaikan" });
  } catch (error: any) {
    console.error("EROR DELETE API:", error.message);
    return NextResponse.json({ message: "Gagal menghapus pesanan" }, { status: 500 });
  }
}
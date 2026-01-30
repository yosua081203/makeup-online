import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// 1. FUNGSI GET: Mengambil daftar produk untuk Katalog
export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

// 2. FUNGSI POST: Menambahkan produk baru (URL Gambar)
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const newProduct = await prisma.product.create({
      data: {
        nama: String(body.nama),
        harga: Number(body.harga),
        stok: Number(body.stok),
        deskripsi: String(body.deskripsi),
        gambar: String(body.gambar),
      },
    });

    return NextResponse.json(newProduct);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

// 3. FUNGSI DELETE: Menghapus produk secara permanen
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "ID Produk tidak ditemukan" }, { status: 400 });
    }

    // Pastikan Anda sudah menjalankan 'npx prisma db push' 
    // setelah menambahkan 'onDelete: Cascade' di schema.prisma
    await prisma.product.delete({
      where: { 
        id: parseInt(id) 
      },
    });

    return NextResponse.json({ message: "Produk berhasil dihapus" });
  } catch (error: any) {
    console.error("EROR HAPUS PRODUK:", error.message);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
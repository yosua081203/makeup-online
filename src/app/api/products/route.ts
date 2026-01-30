import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

// FUNGSI DELETE PRODUK YANG SUDAH DIPERBAIKI
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      // Dengan onDelete: Cascade di schema, ini akan menghapus produk 
      // sekaligus semua booking terkait secara otomatis
      await prisma.product.delete({
        where: { id: parseInt(id) },
      });
      return NextResponse.json({ message: "Produk berhasil dihapus" });
    }
    return NextResponse.json({ message: "ID tidak ditemukan" }, { status: 400 });
  } catch (error: any) {
    console.error("EROR HAPUS PRODUK:", error.message);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
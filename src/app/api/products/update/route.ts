import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, nama, harga, stok, deskripsi } = body;

    const updatedProduct = await prisma.product.update({
      where: { id: Number(id) },
      data: {
        nama: nama,
        harga: Number(harga),
        stok: Number(stok),
        deskripsi: deskripsi,
      },
    });

    return NextResponse.json(updatedProduct);
  } catch (error: any) {
    console.error("EROR UPDATE:", error.message);
    return NextResponse.json({ message: "Gagal memperbarui produk" }, { status: 500 });
  }
}
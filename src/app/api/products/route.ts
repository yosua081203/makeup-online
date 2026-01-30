import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const newProduct = await prisma.product.create({
      data: {
        nama: String(body.nama),
        harga: Number(body.harga),
        stok: Number(body.stok),
        deskripsi: String(body.deskripsi),
        gambar: String(body.gambar), // Simpan link URL langsung
      },
    });

    return NextResponse.json(newProduct);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
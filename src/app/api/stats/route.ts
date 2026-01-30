import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // 1. Hitung total pesanan
    const totalOrders = await prisma.booking.count();

    // 2. Ambil semua data booking untuk hitung total pendapatan
    const allBookings = await prisma.booking.findMany({
      include: { product: true }
    });
    const totalRevenue = allBookings.reduce((sum, item) => sum + item.product.harga, 0);

    // 3. Ambil produk dengan stok rendah (kurang dari 3)
    const lowStockProducts = await prisma.product.findMany({
      where: { stok: { lt: 3 } }
    });

    return NextResponse.json({
      totalOrders,
      totalRevenue,
      lowStockCount: lowStockProducts.length
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
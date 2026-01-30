"use client"; // Kita gunakan client karena ada tombol interaksi

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Kita set username & password admin secara manual dulu agar stabil
    // Kamu bisa mengganti "admin" dan "12345" sesuai keinginanmu
    if (username === "admin" && password === "admin123") {
      // Jika berhasil, kita simpan status login di browser (localStorage)
      localStorage.setItem("isAdmin", "true");
      router.push("/"); // Kembali ke dashboard
      router.refresh();
    } else {
      setError("Username atau Password salah!");
    }
  };

  return (
    <main className="min-h-screen bg-pink-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 border border-pink-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-800">Admin <span className="text-pink-600">Login</span></h1>
          <p className="text-slate-500 mt-2">Silakan masuk untuk mengelola toko</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded-lg text-sm text-center font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition" 
              placeholder="Masukkan username"
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition" 
              placeholder="••••••••"
              required 
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-pink-600 text-white py-4 rounded-xl font-bold hover:bg-pink-700 shadow-lg shadow-pink-200 transition-all transform active:scale-95"
          >
            Masuk Sekarang
          </button>
        </form>
        
        <div className="mt-8 text-center">
          <a href="/" className="text-sm text-slate-400 hover:text-pink-600 transition">← Kembali ke Beranda</a>
        </div>
      </div>
    </main>
  );
}
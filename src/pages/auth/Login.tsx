import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Landmark,
  ShieldCheck,
  Lock,
  User,
  LogIn,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

export const Login: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [backing, setBacking] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/admin/dashboard");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!username || !password) {
      toast.error("Silakan isi nama pengguna dan kata sandi.");
      return;
    }

    setBacking(true);
    try {
      await login(username, password);
      setBacking(false);
      toast.success("Selamat datang kembali, Admin!");
      navigate("/admin/dashboard");
    } catch (err: any) {
      setBacking(false);
      setErrorMsg(err.message || "Kredensial salah, coba lagi.");
      toast.error(err.message || "Gagal masuk akun");
    }
  };

  return (
    <div
      id="admin-login-page"
      className="bg-slate-50/55 min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
    >
      {/* Subtle background decoration */}
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#003da5_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none"></div>

      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden animate-fadeIn relative z-10 p-2">
        {/* Core Header Banner */}
        <div className="text-center pt-8 pb-4 space-y-3 px-6">
          <div className="bg-slate-50 p-3 rounded-full w-fit mx-auto border border-slate-100 flex items-center justify-center">
            <ShieldCheck className="h-7 w-7 text-[#003da5]" />
          </div>
          <div className="space-y-1">
            <h1 className="font-heading text-xl sm:text-2xl font-black tracking-tight text-slate-900 uppercase">
              Portal Pengurus
            </h1>
            <p className="text-gold-deep font-mono text-[9px] uppercase font-bold tracking-widest block">
              Sentra Halal UMP Purwokerto
            </p>
          </div>
        </div>

        {/* Form Body block */}
        <form onSubmit={handleSubmit} className="px-8 pb-8 pt-2 space-y-6">
          {errorMsg && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-full text-xs leading-relaxed text-center font-bold">
              {errorMsg}
            </div>
          )}

          <div className="space-y-4">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-800 ml-1">
                Nama Pengguna
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4.5 flex items-center text-slate-400 pointer-events-none">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Masukkan nama pengguna"
                  className="w-full text-xs pl-11 pr-5 py-3 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003da5]/20 focus:border-[#003da5] bg-slate-50/50 text-slate-700"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center ml-1">
                <label className="block text-xs font-bold text-slate-800">
                  Kata Sandi
                </label>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4.5 flex items-center text-slate-400 pointer-events-none">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="Masukkan kata sandi"
                  className="w-full text-xs pl-11 pr-5 py-3 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003da5]/20 focus:border-[#003da5] bg-slate-50/50 text-slate-700"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={backing}
            className="w-full flex items-center justify-center gap-2 bg-gold hover:bg-gold-light hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gold/40 text-slate-950 font-black px-5 py-3.5 rounded-full text-xs tracking-wider uppercase transition-all shadow-xs cursor-pointer disabled:opacity-40"
          >
            {backing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                <span>Memvalidasi...</span>
              </>
            ) : (
              <>
                <LogIn className="h-4.5 w-4.5" />
                <span>Masuk Sistem</span>
              </>
            )}
          </button>

          <div className="pt-4 text-center text-[10px] text-slate-400 border-t border-slate-100 flex items-center justify-between font-mono">
            <Link
              to="/"
              className="hover:text-[#003da5] transition-colors leading-none font-bold"
            >
              Web Utama
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.ok) {
      router.push("/gallery");
    } else {
      setError("Invalid credentials. Try any email and password for demo.");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — art image */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1541367777708-7905fe3296c0?w=900&q=90"
          alt="Art"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: "brightness(0.5) contrast(1.2)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0a0a0a]" />
        <div className="absolute bottom-16 left-12">
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-3">Elena Vasquez</p>
          <h2 className="font-serif text-3xl text-[#e8e0d4] mb-2">Crimson Dissolution</h2>
          <p className="text-[#6b6355] text-sm">Oil and gold leaf on linen · 2023</p>
        </div>
      </div>

      {/* Right — form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-12">
        <div className="w-full max-w-md">
          <Link href="/" className="block mb-12">
            <span className="font-serif text-3xl tracking-[0.3em] text-[#c9a96e]">ARTYX</span>
          </Link>

          <h1 className="font-serif text-4xl text-[#e8e0d4] mb-2">Welcome back</h1>
          <p className="text-[#6b6355] text-sm font-light mb-10">
            Sign in to your collector account
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#6b6355] mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="collector@example.com"
                className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#6b6355] mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors"
                required
              />
            </div>

            {error && (
              <p className="text-[#c0392b] text-xs">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full py-4 text-[#0a0a0a] font-semibold text-xs tracking-[0.25em] uppercase disabled:opacity-50"
            >
              {loading ? "Authenticating..." : "Enter Collection"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[#4a4540] text-xs">Demo: use any email and any password</p>
          </div>

          <div className="mt-8 pt-8 border-t border-[#1a1a1a]">
            <button
              onClick={() => signIn("google", { callbackUrl: "/gallery" })}
              className="w-full py-3 border border-[#1e1e1e] text-[#8a7a6a] text-xs tracking-widest uppercase hover:border-[#3a3530] hover:text-[#c9a96e] transition-all flex items-center justify-center gap-3"
            >
              <svg width="14" height="14" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Continue with Google
            </button>
          </div>

          <p className="text-center mt-8 text-[#3a3530] text-xs">
            Don't have an account?{" "}
            <Link href="/" className="text-[#c9a96e] hover:text-[#e8c97a] transition-colors">
              Browse as Guest
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

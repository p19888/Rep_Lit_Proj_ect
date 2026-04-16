import { useState } from "react";
import { useLogin } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Eye, EyeOff, Shield, HeartPulse } from "lucide-react";
import { Link } from "wouter";
import aviationBg from "@assets/image_1771854952322.png";

const RUNWAY_LIGHTS = Array.from({ length: 22 });

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ username, password });
  };

  return (
    <div className="min-h-screen flex bg-[#020d1a] overflow-hidden">

      {/* ── LEFT PANEL — Aviation Hero ── */}
      <div className="hidden lg:flex lg:w-[58%] relative overflow-hidden flex-col">

        {/* Background image */}
        <img
          src={aviationBg}
          alt="Aviation"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'brightness(0.22) saturate(0.8)' }}
        />

        {/* Colour overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#020d1a]/80 via-[#020d1a]/30 to-[#020d1a]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020d1a] via-transparent to-[#020d1a]/60" />

        {/* Animated scan line */}
        <div className="scan-line-el" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(rgba(10,180,230,1) 1px, transparent 1px), linear-gradient(90deg, rgba(10,180,230,1) 1px, transparent 1px)`,
            backgroundSize: '80px 80px',
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between h-full p-14">

          {/* Top — Status badge */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold tracking-[0.2em] uppercase"
              style={{ background: 'rgba(10,180,230,0.1)', border: '1px solid rgba(10,180,230,0.25)', color: '#0ab4e6' }}>
              <span className="w-2 h-2 rounded-full bg-[#0ab4e6]" style={{ animation: 'status-blink 1.8s ease-in-out infinite' }} />
              System Active
            </span>
            <span className="text-white/20 text-xs tracking-widest uppercase font-mono">FNA · SECURE</span>
          </div>

          {/* Centre — Main branding */}
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-px flex-1 max-w-[40px]" style={{ background: 'linear-gradient(90deg, transparent, rgba(10,180,230,0.6))' }} />
                <p className="text-[11px] font-black tracking-[0.45em] uppercase" style={{ color: '#0ab4e6' }}>Sierra Leone</p>
              </div>
              <h1 className="text-[56px] font-black text-white leading-[1] tracking-[-1px]">
                SECURIPORT
              </h1>
              <p className="text-[22px] font-light tracking-wide" style={{ color: 'rgba(255,255,255,0.7)' }}>
                Medical Expense Management
              </p>
            </div>

            <p className="text-sm leading-relaxed max-w-[360px]" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Comprehensive employee medical expense tracking and threshold management, ensuring transparent healthcare benefit administration across Securiport (SL) Limited.
            </p>

            {/* Metrics strip */}
            <div className="flex gap-0 pt-2">
              <div className="pr-8">
                <div className="text-3xl font-black" style={{ color: '#0ab4e6' }}>24/7</div>
                <div className="text-[10px] tracking-[0.2em] uppercase mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>Live Tracking</div>
              </div>
              <div className="border-l px-8" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                <div className="text-3xl font-black text-white">100%</div>
                <div className="text-[10px] tracking-[0.2em] uppercase mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>Secure Data</div>
              </div>
              <div className="border-l pl-8" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                <div className="text-3xl font-black text-white flex items-center gap-2">
                  <HeartPulse className="w-7 h-7" style={{ color: '#0ab4e6' }} />
                </div>
                <div className="text-[10px] tracking-[0.2em] uppercase mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>Medical Grade</div>
              </div>
            </div>
          </div>

          {/* Bottom — Runway lights */}
          <div className="space-y-3">
            <div className="flex items-center gap-[6px]">
              {RUNWAY_LIGHTS.map((_, i) => (
                <div
                  key={i}
                  className="runway-light rounded-full"
                  style={{
                    width: i % 5 === 0 ? '10px' : '5px',
                    height: '3px',
                    background: i % 5 === 0 ? '#f59e0b' : 'rgba(245,158,11,0.5)',
                    animationDelay: `${i * 0.07}s`,
                    animationDuration: `${1.2 + (i % 3) * 0.3}s`,
                  }}
                />
              ))}
            </div>
            <div className="flex items-center justify-between">
              <p className="text-[10px] tracking-[0.25em] uppercase font-mono" style={{ color: 'rgba(255,255,255,0.18)' }}>
                RWY 05/23 · FNA · GFLL
              </p>
              <p className="text-[10px] tracking-[0.2em] uppercase font-mono" style={{ color: 'rgba(255,255,255,0.18)' }}>
                Lungi International Airport
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL — Login Form ── */}
      <div className="flex-1 flex items-center justify-center relative p-6 lg:p-12">

        {/* Subtle bg texture */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `linear-gradient(rgba(10,180,230,1) 1px, transparent 1px), linear-gradient(90deg, rgba(10,180,230,1) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div className="absolute top-0 left-0 w-[300px] h-[300px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(10,180,230,0.06) 0%, transparent 70%)' }} />

        {/* Mobile-only scan line */}
        <div className="lg:hidden absolute inset-0 overflow-hidden pointer-events-none">
          <div className="scan-line-el" />
        </div>

        <div className="relative z-10 w-full max-w-[380px] animate-in-slide">

          {/* Logo */}
          <div className="flex flex-col items-center mb-10">
            <div className="relative mb-6 group">
              <div className="absolute inset-0 rounded-2xl blur-xl scale-110 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                style={{ background: 'rgba(10,180,230,0.15)' }} />
              <div
                className="relative rounded-2xl overflow-hidden flex items-center justify-center px-7 py-5 transition-transform duration-500 group-hover:scale-[1.03]"
                style={{
                  background: 'linear-gradient(135deg, #0c1929 0%, #0e2240 100%)',
                  border: '1px solid rgba(10,180,230,0.2)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(10,180,230,0.1)',
                }}
              >
                <img
                  src="/logo.png"
                  alt="Securiport"
                  className="h-16 w-auto object-contain"
                  style={{ filter: 'drop-shadow(0 0 14px rgba(10,180,230,0.3))' }}
                />
              </div>
            </div>

            <div className="text-center space-y-1.5">
              <div className="flex items-center justify-center gap-3">
                <div className="h-px w-10" style={{ background: 'linear-gradient(90deg, transparent, rgba(10,180,230,0.5))' }} />
                <p className="text-[10px] font-black tracking-[0.4em] uppercase" style={{ color: '#0ab4e6' }}>
                  Sierra Leone
                </p>
                <div className="h-px w-10" style={{ background: 'linear-gradient(90deg, rgba(10,180,230,0.5), transparent)' }} />
              </div>
              <h2 className="text-xl font-black text-white tracking-tight">
                Employees Medical Portal
              </h2>
              <div className="flex items-center justify-center gap-2 mt-1">
                <Shield className="w-3 h-3" style={{ color: 'rgba(10,180,230,0.6)' }} />
                <p className="text-[10px] tracking-[0.2em] uppercase" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  Secure Access Required
                </p>
                <Shield className="w-3 h-3" style={{ color: 'rgba(10,180,230,0.6)' }} />
              </div>
            </div>
          </div>

          {/* Form card */}
          <div
            className="rounded-2xl p-8 space-y-5"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              backdropFilter: 'blur(24px)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
            }}
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="username" className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: 'rgba(255,255,255,0.45)' }}>
                  Username
                </Label>
                <Input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12 rounded-xl text-white placeholder:text-white/20 transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.09)',
                  }}
                  placeholder="Enter your username"
                  data-testid="input-username"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: 'rgba(255,255,255,0.45)' }}>
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 rounded-xl text-white placeholder:text-white/20 transition-all pr-12"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.09)',
                    }}
                    placeholder="••••••••"
                    data-testid="input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: 'rgba(255,255,255,0.3)' }}
                    data-testid="button-toggle-password"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-[15px] font-bold rounded-xl mt-1 text-white transition-all"
                style={{
                  background: 'linear-gradient(135deg, #0ab4e6 0%, #006fa0 100%)',
                  boxShadow: '0 4px 24px rgba(10,180,230,0.25)',
                }}
                disabled={login.isPending}
                data-testid="button-sign-in"
              >
                {login.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Sign In to Portal"
                )}
              </Button>

              <div className="text-center pt-1">
                <Link
                  href="/forgot-password"
                  className="text-[11px] font-semibold tracking-[0.15em] uppercase transition-colors"
                  style={{ color: 'rgba(255,255,255,0.3)' }}
                  data-testid="link-forgot-password"
                >
                  Forgot your password?
                </Link>
              </div>
            </form>
          </div>

          {/* Footer */}
          <p className="text-center text-[10px] tracking-[0.25em] uppercase mt-6" style={{ color: 'rgba(255,255,255,0.15)' }}>
            © {new Date().getFullYear()} Securiport (SL) Limited · All rights reserved
          </p>
        </div>
      </div>
    </div>
  );
}

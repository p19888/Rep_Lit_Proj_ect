import { useState } from "react";
import { useLogin } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { Link } from "wouter";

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
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">

      {/* Full-bleed dark background */}
      <div className="absolute inset-0 bg-[#03080f] z-0" />

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 z-[1] opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(#0ab4e6 1px, transparent 1px), linear-gradient(90deg, #0ab4e6 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Ambient glow — top left */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-[#0ab4e6]/10 blur-[140px] rounded-full z-[2] pointer-events-none" />
      {/* Ambient glow — bottom right */}
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-blue-900/20 blur-[140px] rounded-full z-[2] pointer-events-none" />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-[420px] mx-4 animate-in-slide">

        {/* Logo Block */}
        <div className="flex flex-col items-center mb-8">
          {/* Logo container with precise dark background matching the logo image */}
          <div className="relative mb-5 group">
            <div className="absolute inset-0 rounded-2xl bg-[#0ab4e6]/10 blur-xl scale-110 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div
              className="relative rounded-2xl overflow-hidden flex items-center justify-center px-6 py-4 transition-transform duration-500 group-hover:scale-[1.03]"
              style={{ background: 'linear-gradient(135deg, #0c1929 0%, #0e2240 100%)', border: '1px solid rgba(10,180,230,0.15)' }}
            >
              <img
                src="/logo.png"
                alt="Securiport"
                className="h-20 w-auto object-contain"
                style={{ filter: 'drop-shadow(0 0 12px rgba(10,180,230,0.25))' }}
              />
            </div>
          </div>

          {/* Portal Name */}
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-3">
              <div className="h-px w-8 bg-gradient-to-r from-transparent to-primary/60" />
              <p className="text-[10px] font-black tracking-[0.35em] text-primary uppercase">
                Sierra Leone
              </p>
              <div className="h-px w-8 bg-gradient-to-l from-transparent to-primary/60" />
            </div>
            <h1 className="text-[22px] font-display font-black text-white tracking-tight leading-none">
              Employees Medical Portal
            </h1>
          </div>
        </div>

        {/* Form Card */}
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
              <Label htmlFor="username" className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Username</Label>
              <Input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-white/[0.04] border-white/10 h-12 text-white placeholder:text-gray-600 focus:border-primary/60 focus:ring-primary/10 transition-all rounded-xl"
                placeholder="Enter your username"
                data-testid="input-username"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/[0.04] border-white/10 h-12 text-white placeholder:text-gray-600 focus:border-primary/60 focus:ring-primary/10 transition-all rounded-xl pr-12"
                  placeholder="••••••••"
                  data-testid="input-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  data-testid="button-toggle-password"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base font-bold rounded-xl mt-2"
              style={{
                background: 'linear-gradient(135deg, #0ab4e6 0%, #0082b5 100%)',
                boxShadow: '0 4px 24px rgba(10,180,230,0.3)',
              }}
              disabled={login.isPending}
              data-testid="button-sign-in"
            >
              {login.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "Sign In"
              )}
            </Button>

            <div className="text-center pt-1">
              <Link
                href="/forgot-password"
                className="text-xs text-muted-foreground hover:text-primary transition-colors font-semibold tracking-wide uppercase"
                data-testid="link-forgot-password"
              >
                Forgot your password?
              </Link>
            </div>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-[10px] text-white/20 mt-6 tracking-widest uppercase">
          © {new Date().getFullYear()} Securiport (SL) Limited
        </p>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useLogin } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { Link } from "wouter";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ username, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background Image Overlay */}
      <div 
        className="absolute inset-0 z-0 opacity-40 grayscale-0"
        style={{
          backgroundImage: 'url("https://mir-s3-cdn-cf.behance.net/project_modules/1400/29e314243499385.679124483a991.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      {/* Abstract Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md p-8 glass-panel rounded-[2rem] relative z-10 animate-in-slide shadow-[0_0_50px_rgba(0,0,0,0.5)] border-white/10">
        <div className="flex flex-col items-center mb-10">
          <div className="mb-8 transition-all duration-700 hover:scale-105">
            <img src="/logo.png" alt="Securiport Logo" className="h-28 w-auto object-contain drop-shadow-[0_0_30px_rgba(255,255,255,0.15)]" />
          </div>
          <h1 className="text-3xl font-display font-black text-white tracking-tighter text-center uppercase">
            Securiport
          </h1>
          <p className="text-primary mt-2 font-black tracking-[0.2em] text-[11px] uppercase text-center leading-relaxed">
            Sierra Leone Employee Medical Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-gray-300">Username</Label>
            <Input
              id="username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-black/20 border-white/10 h-12 text-white placeholder:text-gray-600 focus:border-primary focus:ring-primary/20 transition-all"
              placeholder="Enter your username"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-300">Password</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-black/20 border-white/10 h-12 text-white placeholder:text-gray-600 focus:border-primary focus:ring-primary/20 transition-all"
              placeholder="••••••••"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30"
            disabled={login.isPending}
            data-testid="button-sign-in"
          >
            {login.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Sign In"
            )}
          </Button>

          <div className="text-center pt-2">
            <Link href="/forgot-password" className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium" data-testid="link-forgot-password">
              Forgot your password?
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

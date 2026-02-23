import { ReactNode } from "react";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Shield, LogOut, User as UserIcon, Activity } from "lucide-react";
import { useLocation } from "wouter";

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function AppLayout({ children, title, subtitle }: AppLayoutProps) {
  const { user } = useAuth();
  const logout = useLogout();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-4 cursor-pointer group"
            onClick={() => setLocation(user?.role === 'admin' ? '/admin' : '/employee')}
          >
            <div className="flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:drop-shadow-[0_0_20px_rgba(201,255,255,0.4)]">
              <img src="/src/assets/logo.png" alt="Securiport Logo" className="h-14 w-auto object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]" />
            </div>
            <div className="hidden sm:block border-l border-white/10 pl-4">
              <h1 className="font-display font-extrabold text-xl leading-tight tracking-tighter text-white">SECURIPORT</h1>
              <p className="text-[10px] text-primary uppercase tracking-[0.2em] font-black">Sierra Leone Employee Medical Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {user && (
              <div className="hidden sm:flex items-center gap-3 mr-4 px-4 py-1.5 rounded-full bg-white/5 border border-white/5">
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                  <UserIcon className="w-3.5 h-3.5 text-primary-foreground" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium leading-none">{user.name}</span>
                  <span className="text-xs text-muted-foreground capitalize leading-none mt-1">{user.role}</span>
                </div>
              </div>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="border-white/10 hover:bg-white/5 hover:text-white"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in-fade">
        {(title || subtitle) && (
          <div className="mb-8">
            {title && <h2 className="text-3xl font-display font-bold text-white tracking-tight">{title}</h2>}
            {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

import { ReactNode } from "react";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon, Settings } from "lucide-react";
import { useLocation, Link } from "wouter";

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
            <div
              className="flex items-center justify-center rounded-xl overflow-hidden px-2.5 py-1 transition-all duration-500 group-hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #0c1929 0%, #0e2240 100%)', border: '1px solid rgba(10,180,230,0.2)' }}
            >
              <img
                src="/logo.png"
                alt="Securiport"
                className="h-9 w-auto object-contain"
                style={{ filter: 'drop-shadow(0 0 8px rgba(10,180,230,0.3))' }}
              />
            </div>
            <div className="hidden sm:block border-l border-white/10 pl-4">
              <h1 className="font-display font-extrabold text-[15px] leading-tight tracking-tight text-white">SECURIPORT</h1>
              <p className="text-[9px] text-primary uppercase tracking-[0.25em] font-black">Sierra Leone Employees Medical Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {user && (
              <div className="hidden sm:flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/5 border border-white/5">
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                  <UserIcon className="w-3.5 h-3.5 text-primary-foreground" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium leading-none">{user.name}</span>
                  <span className="text-xs text-muted-foreground capitalize leading-none mt-1">{user.role}</span>
                </div>
              </div>
            )}
            {user && (
              <Link href={user.role === 'admin' ? '/admin/settings' : '/employee/settings'}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`border hover:bg-white/5 hover:text-white transition-colors ${
                    user.role === 'admin'
                      ? 'border-primary/30 text-primary hover:border-primary/60'
                      : 'border-white/10 text-muted-foreground'
                  }`}
                  data-testid="link-settings"
                >
                  <Settings className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">{user.role === 'admin' ? 'Account & Password' : 'Settings'}</span>
                </Button>
              </Link>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="border-white/10 hover:bg-white/5 hover:text-white"
              data-testid="button-sign-out"
            >
              <LogOut className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Sign Out</span>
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

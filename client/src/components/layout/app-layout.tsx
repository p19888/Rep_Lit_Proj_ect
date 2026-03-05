import { ReactNode } from "react";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon, Settings, Plane, FileBarChart } from "lucide-react";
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
      <header className="sticky top-0 z-50 w-full bg-background/90 backdrop-blur-md" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>

        {/* Thin scanning accent line at very top */}
        <div className="relative h-[2px] w-full overflow-hidden" style={{ background: 'rgba(10,180,230,0.08)' }}>
          <div
            className="absolute inset-y-0"
            style={{
              width: '30%',
              background: 'linear-gradient(90deg, transparent, rgba(10,180,230,0.8), transparent)',
              animation: 'scan-line-h 4s linear infinite',
            }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[60px] flex items-center justify-between">

          {/* Logo + Branding */}
          <div
            className="flex items-center gap-4 cursor-pointer group"
            onClick={() => setLocation(user?.role === 'admin' ? '/admin' : '/employee')}
          >
            <div
              className="flex items-center justify-center rounded-xl overflow-hidden px-2.5 py-1 transition-all duration-500 group-hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #0c1929 0%, #0e2240 100%)',
                border: '1px solid rgba(10,180,230,0.2)',
                boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
              }}
            >
              <img
                src="/logo.png"
                alt="Securiport"
                className="h-8 w-auto object-contain"
                style={{ filter: 'drop-shadow(0 0 8px rgba(10,180,230,0.3))' }}
              />
            </div>
            <div className="hidden sm:flex flex-col border-l pl-4" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              <div className="flex items-center gap-2">
                <span className="font-black text-[14px] tracking-tight text-white leading-none">SECURIPORT</span>
                <Plane className="w-3 h-3 opacity-40" style={{ color: '#0ab4e6' }} />
              </div>
              <p className="text-[9px] font-bold tracking-[0.22em] uppercase mt-0.5" style={{ color: 'rgba(10,180,230,0.7)' }}>
                SL · Employees Medical Portal
              </p>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* User chip */}
            {user && (
              <div
                className="hidden sm:flex items-center gap-3 px-4 py-1.5 rounded-full"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #0ab4e6, #006fa0)' }}
                >
                  <UserIcon className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[13px] font-semibold leading-none text-white">{user.name}</span>
                  <span className="text-[10px] leading-none mt-0.5 capitalize tracking-wide" style={{ color: 'rgba(255,255,255,0.4)' }}>{user.role}</span>
                </div>
              </div>
            )}

            {user?.role === 'admin' && (
              <Link href="/admin/report">
                <Button
                  variant="ghost"
                  size="sm"
                  className="transition-colors hover:text-white"
                  style={{ border: '1px solid rgba(245,158,11,0.25)', color: 'rgba(245,158,11,0.8)' }}
                  data-testid="link-report"
                >
                  <FileBarChart className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline text-[13px]">Report</span>
                </Button>
              </Link>
            )}

            {user?.role === 'employee' && (
              <Link href="/employee/report">
                <Button
                  variant="ghost"
                  size="sm"
                  className="transition-colors hover:text-white"
                  style={{ border: '1px solid rgba(245,158,11,0.25)', color: 'rgba(245,158,11,0.8)' }}
                  data-testid="link-my-report"
                >
                  <FileBarChart className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline text-[13px]">My Report</span>
                </Button>
              </Link>
            )}

            {user && (
              <Link href={user.role === 'admin' ? '/admin/settings' : '/employee/settings'}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="transition-colors hover:text-white"
                  style={user.role === 'admin'
                    ? { border: '1px solid rgba(10,180,230,0.25)', color: '#0ab4e6' }
                    : { border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)' }
                  }
                  data-testid="link-settings"
                >
                  <Settings className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline text-[13px]">{user.role === 'admin' ? 'Account & Password' : 'Settings'}</span>
                </Button>
              </Link>
            )}

            {/* Sign out */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="transition-colors hover:text-white text-[13px]"
              style={{ border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)' }}
              data-testid="button-sign-out"
            >
              <LogOut className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in-fade">
        {(title || subtitle) && (
          <div className="mb-8">
            {title && (
              <div className="flex items-center gap-3 mb-1">
                <div className="w-1 h-7 rounded-full" style={{ background: 'linear-gradient(180deg, #0ab4e6, #006fa0)' }} />
                <h2 className="text-3xl font-black text-white tracking-tight">{title}</h2>
              </div>
            )}
            {subtitle && <p className="text-sm mt-2 ml-4" style={{ color: 'rgba(255,255,255,0.45)' }}>{subtitle}</p>}
          </div>
        )}
        {children}
      </main>

      {/* Thin footer line */}
      <div className="h-[1px] w-full" style={{ background: 'linear-gradient(90deg, transparent, rgba(10,180,230,0.15), transparent)' }} />
    </div>
  );
}

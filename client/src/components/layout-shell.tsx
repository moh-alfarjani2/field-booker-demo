import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  LayoutDashboard,
  CalendarDays,
  MapPin,
  LogOut,
  User,
  Settings,
  Menu,
  X,
  Trophy,
  Ticket,
  ShieldCheck,
  Users
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import NotificationCenter from "./NotificationCenter";

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getNavItems = () => {
    switch (user?.role) {
      case "admin":
        return [
          { href: "/admin", label: "Overview", icon: LayoutDashboard },
          { href: "/admin/fields", label: "Manage Pitches", icon: MapPin },
          { href: "/admin/bookings", label: "All Bookings", icon: CalendarDays },
          { href: "/admin/promotions", label: "Promotions", icon: Ticket },
        ];
      case "manager":
        return [
          { href: "/manager", label: "Manager Overview", icon: LayoutDashboard },
          { href: "/manager/fields", label: "My Pitches", icon: MapPin },
          { href: "/staff", label: "Check-in Tools", icon: ShieldCheck },
        ];
      case "staff":
        return [
          { href: "/staff", label: "Check-in Tools", icon: ShieldCheck },
          { href: "/dashboard/profile", label: "Profile", icon: User },
        ];
      default:
        return [
          { href: "/dashboard", label: "Find a Pitch", icon: MapPin },
          { href: "/dashboard/bookings", label: "My Bookings", icon: CalendarDays },
          { href: "/dashboard/matches", label: "Open Matches", icon: Trophy },
          { href: "/dashboard/profile", label: "Profile", icon: User },
        ];
    }
  };

  const navItems = getNavItems();

  const isActive = (path: string) => location === path;

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Navbar */}
      <nav className="relative z-50 w-full border-b bg-background/80 backdrop-blur-xl shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href={user?.role === "admin" ? "/admin" : user?.role === "manager" ? "/manager" : user?.role === "staff" ? "/staff" : "/dashboard"} className="flex items-center gap-2 font-display text-xl font-bold">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <MapPin className="h-5 w-5" />
              </div>
              <span className="section-header text-xl">Fieldify</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:text-primary hover:bg-primary/5 ${isActive(item.href)
                  ? "text-primary bg-primary/8 font-semibold shadow-[0_0_12px_hsl(150_70%_42%/0.15)]"
                  : "text-muted-foreground"
                  }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-3">
              <NotificationCenter />
              <div className="text-right hidden lg:block">
                <p className="text-sm font-medium leading-none">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <Avatar>
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {user?.name?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
            </div>
            <Button variant="ghost" size="icon" onClick={() => logout.mutate()}>
              <LogOut className="h-5 w-5 text-muted-foreground hover:text-destructive transition-colors" />
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t p-4 bg-background">
            <div className="space-y-4">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${isActive(item.href)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted"
                    }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              ))}
              <div className="border-t pt-4 mt-4">
                <div className="flex items-center gap-3 px-4 mb-4">
                  <Avatar>
                    <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                </div>
                <Button
                  variant="destructive"
                  className="w-full justify-start"
                  onClick={() => logout.mutate()}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 pt-8 pb-8">
        {children}
      </main>
    </div>
  );
}

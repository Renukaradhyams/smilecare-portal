import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CalendarDays, Users, ClipboardList,
  LogOut, Menu, X, ChevronRight, FileText, Search, Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SEOHead } from "@/components/SEOHead";
import { mockDoctors } from "@/data/mockData";

interface DoctorLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

const sidebarLinks = [
  { label: "Dashboard", href: "/doctor/dashboard", icon: LayoutDashboard },
  { label: "My Patients", href: "/doctor/patients", icon: Users },
  { label: "Treatment Notes", href: "/doctor/notes", icon: ClipboardList },
  { label: "Dental Chart", href: "/doctor/chart", icon: FileText },
  { label: "Schedule", href: "/doctor/schedule", icon: CalendarDays },
];

export function DoctorLayout({ children, title, subtitle }: DoctorLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"name":"Dr. Priya Sharma","doctorId":"d1"}');
  const doctor = mockDoctors.find((d) => d.id === auth.doctorId) || mockDoctors[0];

  const handleLogout = () => {
    localStorage.removeItem("doctorAuth");
    navigate("/doctor/login");
  };

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex flex-col h-full">
      <div className="flex-1 space-y-1">
        {sidebarLinks.map((link) => {
          const isActive = location.pathname === link.href;
          return (
            <Link key={link.href} to={link.href}
              onClick={mobile ? () => setSidebarOpen(false) : undefined}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                isActive
                  ? "bg-primary/10 text-primary border-l-4 border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}>
              <link.icon className="h-5 w-5" />
              {link.label}
              {isActive && !mobile && <ChevronRight className="h-4 w-4 ml-auto" />}
            </Link>
          );
        })}
      </div>
      <button onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all mt-4">
        <LogOut className="h-5 w-5" />
        Logout
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/30 flex">
      <SEOHead title={`${title} — Doctor Portal`} description="Doctor portal - Gouravi Dental Clinic" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] flex-col border-r bg-card min-h-screen sticky top-0">
        <div className="p-5 border-b">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground text-lg shadow-md">
              🦷
            </div>
            <div>
              <span className="font-bold text-foreground text-sm">DentalCare</span>
              <p className="text-xs text-muted-foreground">Doctor</p>
            </div>
          </Link>
        </div>
        <div className="flex-1 p-4">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-[260px] bg-card border-r z-50 lg:hidden">
              <div className="p-5 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground text-lg shadow-md">🦷</div>
                  <div>
                    <span className="font-bold text-foreground text-sm">DentalCare</span>
                    <p className="text-xs text-muted-foreground">Doctor</p>
                  </div>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              <div className="p-4"><SidebarContent mobile /></div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b h-16 flex items-center px-4 lg:px-8 gap-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-xl hover:bg-muted">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search..." className="pl-10 rounded-full bg-muted/50 border-0 h-10" />
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button className="relative p-2 rounded-xl hover:bg-muted transition-colors">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">2</span>
            </button>
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-muted/50">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-lg">
                👩‍⚕️
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-foreground leading-tight">{doctor.name.replace("Dr. ", "")}</p>
                <p className="text-xs text-muted-foreground leading-tight">Doctor</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">{title}</h1>
            {subtitle && <p className="text-muted-foreground mt-1">{subtitle}</p>}
          </motion.div>
          {children}
        </main>
      </div>
    </div>
  );
}

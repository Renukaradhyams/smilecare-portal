import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CalendarDays, Users, Clock, UserPlus,
  LogOut, Menu, X, ChevronRight, UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SEOHead } from "@/components/SEOHead";

interface StaffLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

const sidebarLinks = [
  { label: "Dashboard", href: "/staff/dashboard", icon: LayoutDashboard },
  { label: "Scheduler", href: "/staff/appointments", icon: CalendarDays },
  { label: "Visit Status", href: "/staff/status", icon: Clock },
  { label: "Patients", href: "/staff/patients", icon: Users },
  { label: "Add Patient", href: "/staff/add-patient", icon: UserPlus },
];

export function StaffLayout({ children, title, subtitle }: StaffLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("staffAuth");
    navigate("/staff/login");
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <SEOHead title={`${title} — Staff`} description="Staff portal - Gouravi Dental Clinic" />

      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b h-16 flex items-center px-4 lg:px-6">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-xl hover:bg-muted mr-2">
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold shadow">G</div>
          <span className="font-bold text-foreground hidden sm:inline">Staff Portal</span>
        </Link>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <UserCheck className="h-4 w-4 text-primary" />
            <span className="text-foreground font-medium">Receptionist</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
            <LogOut className="h-4 w-4 mr-1" /> Logout
          </Button>
        </div>
      </header>

      <div className="flex">
        <aside className="hidden lg:flex w-64 flex-col border-r bg-card min-h-[calc(100vh-4rem)] sticky top-16 p-4 gap-1">
          {sidebarLinks.map((link) => {
            const isActive = location.pathname === link.href;
            return (
              <Link key={link.href} to={link.href}
                className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                  isActive ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}>
                <link.icon className="h-4 w-4" />
                {link.label}
                {isActive && <ChevronRight className="h-4 w-4 ml-auto" />}
              </Link>
            );
          })}
        </aside>

        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
              <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="fixed left-0 top-16 bottom-0 w-64 bg-card border-r z-50 p-4 space-y-1 lg:hidden">
                {sidebarLinks.map((link) => {
                  const isActive = location.pathname === link.href;
                  return (
                    <Link key={link.href} to={link.href} onClick={() => setSidebarOpen(false)}
                      className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                        isActive ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}>
                      <link.icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  );
                })}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl">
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

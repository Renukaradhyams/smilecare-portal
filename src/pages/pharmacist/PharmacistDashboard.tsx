import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, ClipboardList, AlertTriangle, CheckCircle, ArrowRight, Activity, Search, Bell, Settings, ChevronRight } from "lucide-react";
import { PharmacistLayout } from "@/components/pharmacist/PharmacistLayout";
import { Badge } from "@/components/ui/badge";
import { mockMedicines, mockPrescriptions } from "@/data/mockData";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";

export default function PharmacistDashboard() {
  const navigate = useNavigate();
  useEffect(() => { if (!localStorage.getItem("pharmacistAuth")) navigate("/pharmacist/login"); }, [navigate]);

  const lowStock = mockMedicines.filter((m) => m.stock < 200).length;
  const pendingRx = mockPrescriptions.filter((r) => r.status === "Pending").length;
  const preparedRx = mockPrescriptions.filter((r) => r.status === "Prepared").length;

  const stats = [
    { title: "Medicines", value: mockMedicines.length, icon: Package, color: "text-blue-500", bg: "bg-blue-500/15" },
    { title: "Pending Rx", value: pendingRx, icon: ClipboardList, color: "text-warning", bg: "bg-warning/15" },
    { title: "Prepared", value: preparedRx, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/15" },
    { title: "Low Stock", value: lowStock, icon: AlertTriangle, color: "text-rose-500", bg: "bg-rose-500/15" },
  ];

  return (
    <PharmacistLayout title="Pharmacy Operations" subtitle="Inventory and prescription fulfillment control">
      <div className="space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <GlassCard key={stat.title} delay={index * 0.1} className="hover-lift">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div className={`p-1.5 rounded-lg text-[10px] font-bold ${stat.title === 'Low Stock' ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                  {stat.title === 'Low Stock' ? 'Action Required' : 'Optimized'}
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl font-extrabold text-foreground tracking-tight">{stat.value}</h3>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8">
          {/* Recent Prescriptions */}
          <GlassCard delay={0.4} className="min-h-[460px]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">Recent Prescriptions</h3>
                <p className="text-sm text-muted-foreground">Digital orders from medical staff</p>
              </div>
              <Link to="/pharmacist/prescriptions">
                <Button variant="outline" size="sm" className="rounded-xl hover:bg-primary/5 border-primary/20 group">
                  Queue Management
                  <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              {mockPrescriptions.map((rx, index) => (
                <motion.div 
                  key={rx.id} 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ delay: 0.5 + index * 0.05 }}
                  className="p-4 rounded-2xl border border-border/50 hover:bg-muted/40 transition-all group flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-black shadow-lg">
                      {rx.patientName.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{rx.patientName}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <Activity className="w-3 h-3" /> Dr. {rx.doctorName} • {rx.date}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className={`rounded-full text-[9px] font-black uppercase tracking-widest px-3 py-1 ${
                      rx.status === "Pending" ? "bg-warning/10 text-warning border-warning/20" : rx.status === "Prepared" ? "bg-primary/10 text-primary border-primary/20" : "bg-success/10 text-success border-success/20"
                    }`}>{rx.status}</Badge>
                    <div className="flex items-center justify-end gap-2 mt-2">
                       <span className="text-[10px] font-medium text-muted-foreground">{rx.medicines.length} Items</span>
                       <span className="text-xs font-black text-foreground">₹{rx.totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>

          {/* Low Stock Alerts */}
          <GlassCard delay={0.5} className="bg-gradient-to-br from-rose-500/5 via-background to-warning/5 border-rose-500/10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">Critical Inventory</h3>
                <p className="text-sm text-muted-foreground">Threshold alerts (under 200 units)</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 animate-pulse">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

            <div className="space-y-3">
              {mockMedicines.filter((m) => m.stock < 200).map((med, index) => (
                <motion.div 
                  key={med.id} 
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  transition={{ delay: 0.6 + index * 0.05 }}
                  className="flex items-center justify-between p-4 rounded-2xl border border-rose-500/20 bg-white/40 dark:bg-black/20 hover:bg-white/60 transition-all group"
                >
                  <div>
                    <p className="text-sm font-bold text-foreground group-hover:text-rose-500 transition-colors uppercase tracking-tight">{med.name}</p>
                    <p className="text-[11px] text-muted-foreground font-medium">{med.type} • Cabinet {med.id.replace('m', 'C-')}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest ${
                      med.stock < 150 ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30" : "bg-warning/20 text-warning"
                    }`}>{med.stock} UNITS</span>
                  </div>
                </motion.div>
              ))}
            </div>

            <Link to="/pharmacist/stock" className="block mt-6">
              <Button className="w-full h-12 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black uppercase tracking-widest shadow-lg shadow-rose-500/20">
                Replenish Inventory
              </Button>
            </Link>
          </GlassCard>
        </div>
      </div>
    </PharmacistLayout>
  );
}

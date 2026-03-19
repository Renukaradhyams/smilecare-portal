import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, ClipboardList, AlertTriangle, CheckCircle } from "lucide-react";
import { PharmacistLayout } from "@/components/pharmacist/PharmacistLayout";
import { Badge } from "@/components/ui/badge";
import { mockMedicines, mockPrescriptions } from "@/data/mockData";

export default function PharmacistDashboard() {
  const navigate = useNavigate();
  useEffect(() => { if (!localStorage.getItem("pharmacistAuth")) navigate("/pharmacist/login"); }, [navigate]);

  const lowStock = mockMedicines.filter((m) => m.stock < 200).length;
  const pendingRx = mockPrescriptions.filter((r) => r.status === "Pending").length;
  const preparedRx = mockPrescriptions.filter((r) => r.status === "Prepared").length;

  const stats = [
    { title: "Total Medicines", value: mockMedicines.length, icon: Package, gradient: "from-primary to-primary/70" },
    { title: "Pending Prescriptions", value: pendingRx, icon: ClipboardList, gradient: "from-warning to-warning/70" },
    { title: "Prepared", value: preparedRx, icon: CheckCircle, gradient: "from-success to-success/70" },
    { title: "Low Stock Items", value: lowStock, icon: AlertTriangle, gradient: "from-destructive to-destructive/70" },
  ];

  return (
    <PharmacistLayout title="Pharmacy Dashboard" subtitle="Overview of pharmacy operations">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, i) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl p-4 border shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-3 shadow-sm`}>
              <stat.icon className="w-5 h-5 text-primary-foreground" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Prescriptions */}
        <div className="bg-card rounded-2xl border p-5">
          <h3 className="text-base font-bold text-foreground mb-4">Recent Prescriptions</h3>
          <div className="space-y-3">
            {mockPrescriptions.map((rx, i) => (
              <motion.div key={rx.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                className="p-4 rounded-xl border hover:shadow-sm transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm font-medium text-foreground">{rx.patientName}</p>
                    <p className="text-xs text-muted-foreground">{rx.doctorName} • {rx.date}</p>
                  </div>
                  <Badge variant="outline" className={`rounded-lg text-xs ${
                    rx.status === "Pending" ? "bg-warning/10 text-warning" : rx.status === "Prepared" ? "bg-primary/10 text-primary" : "bg-success/10 text-success"
                  }`}>{rx.status}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{rx.medicines.length} medicines</span>
                  <span className="font-medium text-foreground">₹{rx.totalAmount.toLocaleString()}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-card rounded-2xl border p-5">
          <h3 className="text-base font-bold text-foreground mb-4">Low Stock Alerts</h3>
          <div className="space-y-2">
            {mockMedicines.filter((m) => m.stock < 200).map((med, i) => (
              <motion.div key={med.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-3 rounded-xl border hover:bg-muted/50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-foreground">{med.name}</p>
                  <p className="text-xs text-muted-foreground">{med.type} • ₹{med.price}</p>
                </div>
                <Badge variant="outline" className={`rounded-lg text-xs ${
                  med.stock < 150 ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"
                }`}>{med.stock} left</Badge>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </PharmacistLayout>
  );
}

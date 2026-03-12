import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Calendar } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { mockDoctors, mockPatients } from "@/data/mockData";

export default function AdminDoctors() {
  const navigate = useNavigate();
  useEffect(() => { if (!localStorage.getItem("adminAuth")) navigate("/admin/login"); }, [navigate]);

  return (
    <AdminLayout title="Doctors" subtitle="Manage doctor profiles and assignments">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mockDoctors.map((doctor, index) => {
          const assignedPatients = mockPatients.filter((p) => p.assignedDoctor === doctor.id);
          return (
            <motion.div
              key={doctor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card rounded-2xl border p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl">
                  {doctor.avatar}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-foreground">{doctor.name}</h3>
                  <p className="text-sm text-primary">{doctor.specialization}</p>
                  <p className="text-xs text-muted-foreground mt-1">{doctor.experience} experience</p>

                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-primary" />
                      <span className="text-foreground">{assignedPatients.length} patients</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-success" />
                      <span className="text-foreground">{doctor.availability.join(", ")}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </AdminLayout>
  );
}

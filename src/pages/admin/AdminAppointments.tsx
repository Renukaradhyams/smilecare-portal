import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mockAppointments } from "@/data/mockData";
import { Edit, Trash2 } from "lucide-react";

const statusColors: Record<string, string> = {
  scheduled: "bg-primary/10 text-primary",
  Scheduled: "bg-primary/10 text-primary",
  completed: "bg-success/10 text-success",
  Completed: "bg-success/10 text-success",
  cancelled: "bg-destructive/10 text-destructive",
  rescheduled: "bg-warning/10 text-warning",
  "In Progress": "bg-secondary/10 text-secondary",
  Waiting: "bg-warning/10 text-warning",
};

export default function AdminAppointments() {
  const navigate = useNavigate();
  useEffect(() => { if (!localStorage.getItem("adminAuth")) navigate("/admin/login"); }, [navigate]);

  return (
    <AdminLayout title="Appointments" subtitle="View and manage all scheduled appointments">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Patient</TableHead>
                <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Doctor</TableHead>
                <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Date</TableHead>
                <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Time</TableHead>
                <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Treatment</TableHead>
                <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Status</TableHead>
                <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockAppointments.map((apt, index) => (
                <motion.tr key={apt.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.03 }}
                  className="hover:bg-muted/30 transition-colors border-b">
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground text-[10px] font-bold">
                        {apt.patientName.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <span className="font-medium text-sm">{apt.patientName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{apt.doctorName}</TableCell>
                  <TableCell className="text-sm">{apt.date}</TableCell>
                  <TableCell className="text-sm font-medium">{apt.timeSlot}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{apt.treatmentType}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`${statusColors[apt.status] || ""} rounded-full text-[10px] px-2.5 py-0.5 font-medium border-0`}>
                      {apt.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary">
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>
      </motion.div>
    </AdminLayout>
  );
}

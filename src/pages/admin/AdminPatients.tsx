import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Eye, Edit2, Trash2, UserPlus } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { mockPatients, mockDoctors } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

export default function AdminPatients() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterDoctor, setFilterDoctor] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [patients, setPatients] = useState(mockPatients);

  useEffect(() => { if (!localStorage.getItem("adminAuth")) navigate("/admin/login"); }, [navigate]);

  const filtered = patients.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase());
    const matchDoc = !filterDoctor || p.assignedDoctor === filterDoctor;
    const matchStatus = !filterStatus || p.status === filterStatus;
    return matchSearch && matchDoc && matchStatus;
  });

  const handleDelete = () => {
    if (deleteId) {
      const p = patients.find((x) => x.id === deleteId);
      setPatients((prev) => prev.filter((x) => x.id !== deleteId));
      toast({ title: "Patient Removed", description: `${p?.name} has been removed.` });
      setDeleteId(null);
    }
  };

  return (
    <AdminLayout title="Patient Management" subtitle="View and manage all patient records">
      {/* Filters */}
      <div className="bg-card rounded-2xl border p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name or ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 rounded-xl" />
          </div>
          <select value={filterDoctor} onChange={(e) => setFilterDoctor(e.target.value)} className="border rounded-xl px-3 py-2 text-sm bg-background text-foreground">
            <option value="">All Doctors</option>
            {mockDoctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border rounded-xl px-3 py-2 text-sm bg-background text-foreground">
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Pending">Pending</option>
          </select>
          <Button className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
            <UserPlus className="h-4 w-4 mr-1" /> Add Patient
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Assigned Doctor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((patient, index) => {
                const doctor = mockDoctors.find((d) => d.id === patient.assignedDoctor);
                return (
                  <motion.tr
                    key={patient.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.03 }}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <TableCell><span className="font-mono text-xs text-muted-foreground">{patient.id}</span></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-medium">
                          {patient.name.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{patient.name}</p>
                          <p className="text-xs text-muted-foreground">{patient.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{patient.age}</TableCell>
                    <TableCell>{patient.phone}</TableCell>
                    <TableCell>{doctor?.name || "Unassigned"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`rounded-lg text-xs ${
                        patient.status === "Active" ? "bg-success/10 text-success border-success/20"
                        : patient.status === "Pending" ? "bg-warning/10 text-warning border-warning/20"
                        : "bg-muted text-muted-foreground"
                      }`}>{patient.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/admin/patients/${patient.id}`}>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Eye className="h-3.5 w-3.5" /></Button>
                        </Link>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Edit2 className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive" onClick={() => setDeleteId(patient.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                );
              })}
            </TableBody>
          </Table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12"><p className="text-muted-foreground">No patients found matching your criteria</p></div>
        )}
      </div>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Patient</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <span className="font-medium text-foreground">{patients.find((p) => p.id === deleteId)?.name}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete Patient</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

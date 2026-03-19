import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Calendar, Plus, Edit2, Trash2, Save } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { mockDoctors, mockPatients, Doctor } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

export default function AdminDoctors() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [doctors, setDoctors] = useState<Doctor[]>(mockDoctors);
  const [showModal, setShowModal] = useState(false);
  const [editDoc, setEditDoc] = useState<Doctor | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", specialization: "", qualification: "", experience: "", avatar: "👨‍⚕️" });

  useEffect(() => { if (!localStorage.getItem("adminAuth")) navigate("/admin/login"); }, [navigate]);

  const openAdd = () => { setEditDoc(null); setForm({ name: "", specialization: "", qualification: "", experience: "", avatar: "👨‍⚕️" }); setShowModal(true); };
  const openEdit = (doc: Doctor) => { setEditDoc(doc); setForm({ name: doc.name, specialization: doc.specialization, qualification: doc.qualification, experience: doc.experience, avatar: doc.avatar }); setShowModal(true); };

  const handleSave = () => {
    if (!form.name || !form.specialization) { toast({ title: "Error", description: "Fill required fields", variant: "destructive" }); return; }
    if (editDoc) {
      setDoctors((prev) => prev.map((d) => d.id === editDoc.id ? { ...d, name: form.name, specialization: form.specialization, qualification: form.qualification, experience: form.experience, avatar: form.avatar } : d));
      toast({ title: "Updated", description: `${form.name} profile updated` });
    } else {
      const newDoc: Doctor = {
        id: `d${Date.now()}`, name: form.name, specialization: form.specialization,
        qualification: form.qualification, experience: form.experience, avatar: form.avatar,
        availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
        workingHours: { start: "09:00", end: "17:00" }, breakTime: { start: "13:00", end: "14:00" },
        slotDuration: 30, blockedDays: [],
      };
      setDoctors((prev) => [...prev, newDoc]);
      toast({ title: "Doctor Added", description: `${form.name} added successfully` });
    }
    setShowModal(false);
  };

  const handleDelete = () => {
    if (deleteId) {
      const doc = doctors.find((d) => d.id === deleteId);
      setDoctors((prev) => prev.filter((d) => d.id !== deleteId));
      toast({ title: "Deleted", description: `${doc?.name} removed` });
      setDeleteId(null);
    }
  };

  return (
    <AdminLayout title="Doctor Management" subtitle="Add, edit, and manage doctor profiles">
      <div className="flex justify-end mb-6">
        <Button onClick={openAdd} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
          <Plus className="h-4 w-4 mr-1" /> Add Doctor
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {doctors.map((doctor, index) => {
          const assignedPatients = mockPatients.filter((p) => p.assignedDoctor === doctor.id);
          return (
            <motion.div key={doctor.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
              className="bg-card rounded-2xl border p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl">
                  {doctor.avatar}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-foreground">{doctor.name}</h3>
                      <p className="text-sm text-primary">{doctor.specialization}</p>
                      <p className="text-xs text-muted-foreground mt-1">{doctor.qualification} • {doctor.experience}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => openEdit(doctor)}><Edit2 className="h-3.5 w-3.5" /></Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive" onClick={() => setDeleteId(doctor.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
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

      {/* Add/Edit Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>{editDoc ? "Edit Doctor" : "Add Doctor"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Full Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 rounded-xl" placeholder="Dr. Name" /></div>
            <div><Label>Specialization</Label><Input value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="mt-1 rounded-xl" placeholder="e.g., Orthodontist" /></div>
            <div><Label>Qualification</Label><Input value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="mt-1 rounded-xl" placeholder="e.g., BDS, MDS" /></div>
            <div><Label>Experience</Label><Input value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="mt-1 rounded-xl" placeholder="e.g., 10+ Years" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleSave} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
              <Save className="w-4 h-4 mr-1" /> {editDoc ? "Update" : "Add"} Doctor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Doctor</DialogTitle>
            <DialogDescription>Are you sure you want to remove <span className="font-medium text-foreground">{doctors.find((d) => d.id === deleteId)?.name}</span>?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

import { useCallback, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowUp, ArrowDown, Pill } from "lucide-react";
import { PharmacistLayout } from "@/components/pharmacist/PharmacistLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function PharmacistStock() {
  const { toast } = useToast();
  const [medicines, setMedicines] = useState<any[]>([]);
  const [updateMed, setUpdateMed] = useState<any | null>(null);
  const [stockChange, setStockChange] = useState("");


  const load = useCallback(() => api.getMedicines().then(setMedicines)
    .catch((err) => toast({ title: "Could not load stock", description: err.message, variant: "destructive" })), [toast]);
  useEffect(() => { load(); }, [load]);

  const handleUpdateStock = async (type: "add" | "remove") => {
    const change = Number(stockChange);
    if (!updateMed || !(change > 0)) return;
    try {
      const { data } = await api.adjustStock(updateMed.id, type === "add" ? change : -change);
      toast({ title: "Stock updated", description: `${data.name}: ${data.stock} units` });
      setUpdateMed(null); setStockChange("");
      load();
    } catch (err: any) {
      toast({ title: "Not updated", description: err.message, variant: "destructive" });
    }
  };

  const sorted = [...medicines].sort((a, b) => a.stock - b.stock);

  return (
    <PharmacistLayout title="Stock Management" subtitle="Monitor and update medicine inventory">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map((med, i) => {
          const isLow = med.stock < 20;
          const isMedium = med.stock < 100 && !isLow;
          return (
            <motion.div key={med.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={`bg-card rounded-2xl border p-5 hover:shadow-md transition-all cursor-pointer ${isLow ? "border-destructive/30" : ""}`}
              onClick={() => { setUpdateMed(med); setStockChange(""); }}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Pill className="w-5 h-5 text-primary" />
                </div>
                {isLow && <AlertTriangle className="w-5 h-5 text-destructive" />}
              </div>
              <h4 className="font-medium text-foreground text-sm mb-1">{med.name}</h4>
              <p className="text-xs text-muted-foreground mb-3">{med.type} • ₹{med.price}</p>
              <div className="flex items-center justify-between">
                <Badge variant="outline" className={`rounded-lg text-xs ${
                  isLow ? "bg-destructive/10 text-destructive" : isMedium ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
                }`}>{med.stock} units</Badge>
                <span className="text-xs text-muted-foreground">Exp: {med.expiry || "not set"}</span>
                {med.expired && <Badge variant="destructive">Expired</Badge>}
              </div>
            </motion.div>
          );
        })}
      </div>

      <Dialog open={!!updateMed} onOpenChange={() => setUpdateMed(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>Update Stock — {updateMed?.name}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-muted/50 text-center">
              <p className="text-xs text-muted-foreground">Current Stock</p>
              <p className="text-3xl font-bold text-foreground">{updateMed?.stock}</p>
            </div>
            <Input type="number" min="1" aria-label="Quantity" placeholder="Quantity" value={stockChange} onChange={(e) => setStockChange(e.target.value)} className="rounded-xl" />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => handleUpdateStock("remove")} className="rounded-xl flex-1" disabled={!stockChange}>
              <ArrowDown className="w-4 h-4 mr-1" /> Remove
            </Button>
            <Button onClick={() => handleUpdateStock("add")} className="rounded-xl flex-1 bg-gradient-to-r from-primary to-secondary border-0" disabled={!stockChange}>
              <ArrowUp className="w-4 h-4 mr-1" /> Add Stock
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PharmacistLayout>
  );
}

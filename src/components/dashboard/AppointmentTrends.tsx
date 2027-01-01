import { useState, useEffect } from "react";
import { TrendingUp, Calendar, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { GlassCard } from "@/components/ui/GlassCard";

export function AppointmentTrends() {
  const [trends, setTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const days = await api.getAppointmentTrends();
        setTrends(days.map((d) => ({ label: new Date(`${d.day}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short" }), value: d.count })));
      } catch (err) {
        console.error("Failed to fetch appointment trends:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrends();
  }, []);

  const maxValue = Math.max(...(Array.isArray(trends) ? trends : []).map(t => t.value), 1);

  return (
    <GlassCard className="min-h-[300px]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Appointments
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">7-day appointment trend</p>
        </div>
        <div className="px-3 py-1 bg-muted rounded-full text-xs font-bold   text-muted-foreground border border-border/50">
          Last 7 Days
        </div>
      </div>

      <div className="flex items-end justify-between h-40 gap-2 mb-6">
        {loading ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground/30 font-bold   text-xs">
            Updating analytics...
          </div>
        ) : (
          (Array.isArray(trends) ? trends : []).map((item, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-3 h-full justify-end group">
              <div className="relative w-full flex-1 flex items-end justify-center group">
                 <AnimatePresence>
                   <motion.div 
                     initial={{ opacity: 0, scale: 0.5, y: 10 }}
                     whileHover={{ opacity: 1, scale: 1, y: -5 }}
                     className="absolute -top-10 bg-foreground text-background text-xs font-bold px-2 py-1 rounded-md pointer-events-none z-10"
                   >
                     {item.value} Appts
                   </motion.div>
                 </AnimatePresence>
                 <motion.div
                   initial={{ height: 0 }}
                   animate={{ height: `${(item.value / (maxValue * 1.2)) * 100}%` }}
                   transition={{ delay: i * 0.1, type: "spring", stiffness: 100, damping: 20 }}
                   className={`w-full max-w-[40px] rounded-xl transition-all duration-300 relative group-hover:bg-primary ${
                     item.value === maxValue ? "bg-primary shadow-[0_0_20px_rgba(59,130,246,0.3)]" : "bg-primary/20"
                   }`}
                 >
                   {item.value === maxValue && (
                     <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-primary rounded-full animate-ping" />
                   )}
                 </motion.div>
              </div>
              <span className="text-xs font-bold text-muted-foreground  opacity-60">{item.label}</span>
            </div>
          ))
        )}
      </div>

      <div className="pt-6 border-t border-border/40 flex items-center justify-between">
        <div className="flex items-center gap-4">
           <div>
             <p className="text-xs font-bold   text-muted-foreground opacity-60">Avg / Day</p>
             <p className="text-sm font-bold text-foreground">
               {(Array.isArray(trends) ? trends : []).length > 0 ? ((Array.isArray(trends) ? trends : []).reduce((a, b) => a + b.value, 0) / 7).toFixed(1) : "0.0"}
             </p>
           </div>
           <div className="w-px h-8 bg-border/40" />
           <div>
             <p className="text-xs font-bold   text-muted-foreground opacity-60">Peak Day</p>
             <p className="text-sm font-bold text-foreground">
               {(Array.isArray(trends) ? trends : []).find(t => t.value === maxValue)?.label || "-"}
             </p>
           </div>
        </div>
      </div>
    </GlassCard>
  );
}

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Users, Clock, Award, Smile, TrendingUp } from "lucide-react";

const stats = [
  { icon: Smile, value: 50000, suffix: "+", label: "Happy Patients", color: "from-primary to-accent" },
  { icon: Clock, value: 25, suffix: "+", label: "Years Experience", color: "from-accent to-success" },
  { icon: Users, value: 20, suffix: "+", label: "Expert Specialists", color: "from-success to-primary" },
  { icon: Award, value: 99, suffix: "%", label: "Success Rate", color: "from-warning to-destructive" },
];

function CountUpNumber({ end, suffix, inView }: { end: number; suffix: string; inView: boolean }) {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (inView && !hasAnimated.current) {
      hasAnimated.current = true;
      const duration = 2000;
      const startTime = Date.now();
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        setCount(Math.floor(end * easeProgress));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }
  }, [inView, end]);

  return <span>{count.toLocaleString()}{suffix}</span>;
}

export function StatisticsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-24 relative overflow-hidden" ref={ref}>
      {/* Clean gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground to-foreground/95" />
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--background)) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="container-custom relative z-10">
        <motion.div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-5 py-2 bg-primary/20 text-primary-foreground rounded-full text-sm font-semibold mb-6 backdrop-blur-sm border border-primary/30"
          >
            <TrendingUp className="h-4 w-4" />
            Our Impact in Numbers
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-background mb-4"
          >
            Numbers That <span className="gradient-text">Inspire Trust</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-background/60 max-w-2xl mx-auto text-lg"
          >
            Over two decades of transforming smiles and building lasting relationships with our patients.
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.3 + index * 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="relative group"
            >
              <div className="relative bg-background/5 backdrop-blur-sm border border-background/10 rounded-3xl p-8 text-center hover:bg-background/10 transition-all duration-500 hover:border-primary/30">
                {/* Icon */}
                <motion.div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.color} text-primary-foreground mx-auto mb-6 shadow-lg`}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <stat.icon className="h-8 w-8" />
                </motion.div>
                {/* Number */}
                <p className="text-5xl md:text-6xl font-extrabold text-background mb-2 tracking-tight">
                  <CountUpNumber end={stat.value} suffix={stat.suffix} inView={inView} />
                </p>
                <p className="text-base font-semibold text-background/80">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

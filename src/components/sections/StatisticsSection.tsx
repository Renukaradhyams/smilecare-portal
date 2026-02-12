import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Users, Clock, Award, Smile } from "lucide-react";

const stats = [
  { icon: Smile, value: 50000, suffix: "+", label: "Happy Patients", description: "Trusted smiles" },
  { icon: Clock, value: 25, suffix: "+", label: "Years Experience", description: "Of excellence" },
  { icon: Users, value: 20, suffix: "+", label: "Expert Specialists", description: "Qualified doctors" },
  { icon: Award, value: 99, suffix: "%", label: "Success Rate", description: "Patient satisfaction" },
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
    <section className="py-20 relative overflow-hidden">
      {/* 3D gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIxLjUiIGZpbGw9IndoaXRlIiBvcGFjaXR5PSIwLjA1Ii8+PC9zdmc+')] opacity-50" />
      
      {/* Floating blobs */}
      <div className="absolute top-0 left-1/4 w-72 h-72 rounded-full bg-primary-foreground/5 blur-[60px] animate-blob" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-primary-foreground/5 blur-[80px] animate-blob-delay-2" />

      <div className="container-custom relative z-10">
        <motion.div
          ref={ref}
          className="text-center mb-12"
        >
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="inline-block px-5 py-2 bg-primary-foreground/10 text-primary-foreground rounded-full text-sm font-semibold mb-4 backdrop-blur-sm border border-primary-foreground/10"
          >
            Our Impact
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4"
          >
            Numbers That Speak
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-primary-foreground/80 max-w-2xl mx-auto"
          >
            Over two decades of transforming smiles and building trust with our patients
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
              className="text-center group"
            >
              <motion.div
                className="flex h-18 w-18 items-center justify-center rounded-2xl bg-primary-foreground/10 text-primary-foreground mx-auto mb-4 backdrop-blur-md border border-primary-foreground/10 shadow-lg"
                style={{ width: "4.5rem", height: "4.5rem" }}
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <stat.icon className="h-8 w-8" />
              </motion.div>
              <p className="text-4xl md:text-5xl font-bold text-primary-foreground mb-2">
                <CountUpNumber end={stat.value} suffix={stat.suffix} inView={inView} />
              </p>
              <p className="text-lg font-medium text-primary-foreground">{stat.label}</p>
              <p className="text-sm text-primary-foreground/70">{stat.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

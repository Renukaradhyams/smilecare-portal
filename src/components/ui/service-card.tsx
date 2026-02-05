import { Link } from "react-router-dom";
import { ArrowRight, LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CSSProperties } from "react";

interface ServiceCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  href?: string;
  className?: string;
  variant?: "default" | "featured";
  style?: CSSProperties;
}

export function ServiceCard({
  icon: Icon,
  title,
  description,
  href = "/services",
  className,
  variant = "default",
  style,
}: ServiceCardProps) {
  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      style={style}
      className={className}
    >
      <Link
        to={href}
        className={cn(
          "group block p-6 md:p-8 rounded-2xl transition-all duration-300 h-full relative overflow-hidden",
          variant === "default" && "bg-card border hover:border-primary/30 hover:shadow-card",
          variant === "featured" && "bg-primary text-primary-foreground hover:shadow-glow"
        )}
      >
        {/* Glow effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
        </div>

        <motion.div
          className={cn(
            "flex h-14 w-14 items-center justify-center rounded-xl mb-6 transition-all duration-300",
            variant === "default" && "bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground",
            variant === "featured" && "bg-primary-foreground/20 text-primary-foreground"
          )}
          whileHover={{ rotate: 5, scale: 1.1 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <Icon className="h-7 w-7" />
        </motion.div>
        <h3
          className={cn(
            "text-xl font-semibold mb-3",
            variant === "default" && "text-foreground group-hover:text-primary transition-colors",
            variant === "featured" && "text-primary-foreground"
          )}
        >
          {title}
        </h3>
        <p
          className={cn(
            "text-sm leading-relaxed mb-4",
            variant === "default" && "text-muted-foreground",
            variant === "featured" && "text-primary-foreground/80"
          )}
        >
          {description}
        </p>
        <div
          className={cn(
            "flex items-center gap-2 text-sm font-medium transition-all duration-300 group-hover:gap-3",
            variant === "default" && "text-primary",
            variant === "featured" && "text-primary-foreground"
          )}
        >
          Learn More
          <ArrowRight className="h-4 w-4" />
        </div>

        {/* Bottom glow border on hover */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </Link>
    </motion.div>
  );
}

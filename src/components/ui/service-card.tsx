import { Link } from "react-router-dom";
import { ArrowRight, LucideIcon } from "lucide-react";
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
    <Link
      to={href}
      style={style}
      className={cn(
        "group block p-6 md:p-8 rounded-2xl transition-all duration-300",
        variant === "default" && "bg-card border hover:border-primary/30 hover:shadow-card",
        variant === "featured" && "bg-primary text-primary-foreground hover:shadow-glow",
        className
      )}
    >
      <div
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-xl mb-6 transition-transform duration-300 group-hover:scale-110",
          variant === "default" && "bg-secondary text-primary",
          variant === "featured" && "bg-primary-foreground/20 text-primary-foreground"
        )}
      >
        <Icon className="h-7 w-7" />
      </div>
      <h3
        className={cn(
          "text-xl font-semibold mb-3",
          variant === "default" && "text-foreground",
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
    </Link>
  );
}

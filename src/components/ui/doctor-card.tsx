import { Clock, Award, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CSSProperties } from "react";

interface DoctorCardProps {
  name: string;
  specialization: string;
  qualification: string;
  experience: string;
  availability: string;
  image: string;
  className?: string;
  style?: CSSProperties;
  onViewProfile?: () => void;
}

export function DoctorCard({
  name,
  specialization,
  qualification,
  experience,
  availability,
  image,
  className,
  style,
  onViewProfile,
}: DoctorCardProps) {
  return (
    <motion.div
      whileHover={{ y: -12, rotateX: 2, rotateY: -2 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      style={{ ...style, perspective: "1000px" }}
      className={cn(
        "group glass-card-strong rounded-2xl overflow-hidden cursor-pointer relative",
        "transition-all duration-500 hover:shadow-3d",
        className
      )}
      onClick={onViewProfile}
    >
      {/* Image */}
      <div className="relative h-64 md:h-72 overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent" />
        
        {/* Glow overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <span className="inline-block px-4 py-1.5 bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-semibold rounded-full shadow-lg backdrop-blur-sm">
            {specialization}
          </span>
          {onViewProfile && (
            <div className="flex items-center gap-2 px-3 py-1.5 glass-card rounded-full text-xs font-medium text-foreground opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
              <Eye className="h-3 w-3" />
              View
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-xl font-semibold text-foreground mb-1 group-hover:text-primary transition-colors duration-300">{name}</h3>
        <p className="text-sm text-muted-foreground mb-4">{qualification}</p>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
              <Award className="h-3.5 w-3.5 text-primary" />
            </div>
            <span>{experience}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
              <Clock className="h-3.5 w-3.5 text-primary" />
            </div>
            <span>{availability}</span>
          </div>
        </div>
      </div>

      {/* Bottom glow */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </motion.div>
  );
}

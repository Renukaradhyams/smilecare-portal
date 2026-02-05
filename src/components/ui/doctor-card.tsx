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
      whileHover={{ y: -8 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      style={style}
      className={cn(
        "group bg-card rounded-2xl overflow-hidden border transition-all duration-300 hover:shadow-card hover:border-primary/30 cursor-pointer relative",
        className
      )}
      onClick={onViewProfile}
    >
      <div className="relative h-64 md:h-72 overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <span className="inline-block px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
            {specialization}
          </span>
          {onViewProfile && (
            <motion.div
              initial={{ opacity: 0 }}
              className="flex items-center gap-2 px-3 py-1.5 bg-background/90 backdrop-blur-sm rounded-full text-xs font-medium text-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <Eye className="h-3 w-3" />
              View
            </motion.div>
          )}
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">{name}</h3>
        <p className="text-sm text-muted-foreground mb-4">{qualification}</p>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Award className="h-4 w-4 text-primary" />
            <span>{experience}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="h-4 w-4 text-primary" />
            <span>{availability}</span>
          </div>
        </div>
      </div>
      {/* Bottom glow border on hover */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </motion.div>
  );
}

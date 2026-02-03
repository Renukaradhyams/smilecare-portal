import { Clock, Award } from "lucide-react";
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
}: DoctorCardProps) {
  return (
    <div
      style={style}
      className={cn(
        "group bg-card rounded-2xl overflow-hidden border transition-all duration-300 hover:shadow-card hover:border-primary/30",
        className
      )}
    >
      <div className="relative h-64 md:h-72 overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <span className="inline-block px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
            {specialization}
          </span>
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-semibold text-foreground mb-1">{name}</h3>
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
    </div>
  );
}

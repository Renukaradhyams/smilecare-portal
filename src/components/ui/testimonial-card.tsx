import { Star, Quote } from "lucide-react";
import { cn } from "@/lib/utils";
import { CSSProperties } from "react";

interface TestimonialCardProps {
  name: string;
  location: string;
  rating: number;
  text: string;
  image?: string;
  className?: string;
  style?: CSSProperties;
}

export function TestimonialCard({
  name,
  location,
  rating,
  text,
  image,
  className,
  style,
}: TestimonialCardProps) {
  return (
    <div
      style={style}
      className={cn(
        "bg-card p-6 md:p-8 rounded-2xl border transition-all duration-300 hover:shadow-card hover:border-primary/30",
        className
      )}
    >
      <Quote className="h-10 w-10 text-primary/20 mb-4" />
      <div className="flex items-center gap-1 mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={cn(
              "h-5 w-5",
              i < rating ? "text-warning fill-warning" : "text-muted"
            )}
          />
        ))}
      </div>
      <p className="text-foreground leading-relaxed mb-6">"{text}"</p>
      <div className="flex items-center gap-3">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-12 w-12 rounded-full object-cover"
          />
        ) : (
          <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
            <span className="text-lg font-semibold text-primary">
              {name.charAt(0)}
            </span>
          </div>
        )}
        <div>
          <p className="font-semibold text-foreground">{name}</p>
          <p className="text-sm text-muted-foreground">{location}</p>
        </div>
      </div>
    </div>
  );
}

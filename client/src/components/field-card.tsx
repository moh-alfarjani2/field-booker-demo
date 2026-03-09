import { Field } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Users, Star } from "lucide-react";

interface FieldCardProps {
  field: Field;
  onBook?: (field: Field) => void;
  isAdmin?: boolean;
}

export function FieldCard({ field, onBook, isAdmin = false }: FieldCardProps) {
  // Using generic placeholder if no images
  const imageUrl = field.images?.[0] || `https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800&auto=format&fit=crop&q=60`;

  return (
    <Card className="overflow-hidden group hover:shadow-xl transition-all duration-300 border-border/50">
      {/* Image Header */}
      <div className="relative h-48 overflow-hidden">
        {/* Descriptive alt for Unsplash fallback */}
        <img
          src={imageUrl}
          alt={`${field.name} soccer field`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-3 right-3">
          <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm text-primary font-bold shadow-sm">
            ${field.pricePerHour}/hr
          </Badge>
        </div>
        {field.isMaintenance && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
            <Badge variant="destructive" className="text-sm px-4 py-1">Maintenance</Badge>
          </div>
        )}
      </div>

      <CardHeader className="p-5 pb-2">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-display font-bold text-lg leading-tight mb-1 group-hover:text-primary transition-colors">
              {field.name}
            </h3>
            <div className="flex items-center text-muted-foreground text-sm">
              <MapPin className="w-3.5 h-3.5 mr-1" />
              {field.location}
            </div>
          </div>
          <div className="flex items-center text-amber-500 text-sm font-bold bg-amber-50 px-2 py-0.5 rounded-full">
            <Star className="w-3.5 h-3.5 mr-1 fill-current" />
            4.8
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5 pt-3">
        <div className="flex gap-2 mb-4">
          <Badge variant="outline" className="text-xs font-normal bg-muted/50">
            <Users className="w-3 h-3 mr-1" />
            {field.type}
          </Badge>
          {!!field.features && Object.keys(field.features as Record<string, any>).slice(0, 2).map((feature, i) => (
            <Badge key={i} variant="outline" className="text-xs font-normal bg-muted/50 capitalize">
              {feature}
            </Badge>
          ))}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {field.description || "Premium quality turf field suitable for competitive matches and training sessions."}
        </p>
      </CardContent>

      <CardFooter className="p-5 pt-0">
        <Button
          className="w-full font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30"
          onClick={() => onBook?.(field)}
          disabled={field.isMaintenance === true}
        >
          {isAdmin ? "Manage Field" : "Book Now"}
        </Button>
      </CardFooter>
    </Card>
  );
}

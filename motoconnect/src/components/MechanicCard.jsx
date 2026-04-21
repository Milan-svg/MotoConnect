import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MapPin, ChevronRight } from "lucide-react";

const MAX_VISIBLE_SERVICES = 3;

export function MechanicCard({ mechanic }) {
  // initials for now, will add avatar uploads later
  const initials = mechanic.name
    ? mechanic.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "MC";

  const services = mechanic.servicesOffered || [];
  const visibleServices = services.slice(0, MAX_VISIBLE_SERVICES);
  const extraCount = services.length - MAX_VISIBLE_SERVICES;

  return (
    <Link to={`/mechanic/${mechanic.id}`} className="group block">
      <Card className="h-full transition-all duration-200 hover:border-primary/40 hover:shadow-[0_4px_24px_oklch(0.67_0.12_38/0.14)] group-hover:-translate-y-0.5">
        <CardContent className="p-5 flex flex-col gap-4 h-full">
          {/* top row: avatar, name,location */}
          <div className="flex items-start gap-3">
            <Avatar className="h-11 w-11 rounded-lg border border-border shrink-0">
              <AvatarFallback className="rounded-lg bg-primary/15 text-primary font-semibold text-sm">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-base leading-tight truncate">
                {mechanic.name}
              </h2>
              <div className="flex items-center gap-1 mt-0.5 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="text-sm truncate">
                  {mechanic.location || "Location not set"}
                </span>
              </div>
            </div>
          </div>

          {/* services badges */}
          {services.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {visibleServices.map((service) => (
                <Badge
                  key={service}
                  variant="secondary"
                  className="text-xs font-normal"
                >
                  {service}
                </Badge>
              ))}
              {extraCount > 0 && (
                <Badge
                  variant="outline"
                  className="text-xs font-normal text-muted-foreground"
                >
                  +{extraCount} more
                </Badge>
              )}
            </div>
          )}

          {/* availability dot and view profile link */}
          <div className="flex items-center justify-between mt-auto pt-1 border-t border-border/50">
            <div className="flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  mechanic.available ? "bg-green-500" : "bg-red-500/60"
                }`}
              />
              <span
                className={`text-xs font-medium ${
                  mechanic.available
                    ? "text-green-500"
                    : "text-muted-foreground"
                }`}
              >
                {mechanic.available ? "Available" : "Unavailable"}
              </span>
            </div>
            <div className="flex items-center gap-0.5 text-xs text-muted-foreground group-hover:text-primary transition-colors duration-150">
              View profile
              <ChevronRight className="h-3.5 w-3.5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

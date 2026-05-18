import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MapPin } from "lucide-react";

const MAX_VISIBLE = 3;

export function PendingMechCard({ mechanic, onView }) {
  const initials = mechanic.name
    ? mechanic.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "MC";

  const services = mechanic.servicesOffered || [];
  const visible = services.slice(0, MAX_VISIBLE);
  const extra = services.length - MAX_VISIBLE;

  return (
    <Card>
      <CardContent className="p-5 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-10 w-10 rounded-lg border border-border shrink-0">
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
                {mechanic.location || "No location"}
              </span>
            </div>
          </div>
          <Badge
            variant="outline"
            className="shrink-0 text-xs border-primary/40 bg-primary/10 text-primary"
          >
            Pending
          </Badge>
        </div>

        {/* services */}
        {services.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visible.map((s) => (
              <Badge
                key={s}
                variant="secondary"
                className="text-xs font-normal"
              >
                {s}
              </Badge>
            ))}
            {extra > 0 && (
              <Badge
                variant="outline"
                className="text-xs font-normal text-muted-foreground"
              >
                +{extra} more
              </Badge>
            )}
          </div>
        )}

        <Button
          size="sm"
          variant="outline"
          className="w-full mt-auto"
          onClick={onView}
        >
          Review Submission
        </Button>
      </CardContent>
    </Card>
  );
}

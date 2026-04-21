import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

export function ReviewCard({ userName, review, ratingNum, date }) {
  const initials = userName
    ? userName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  const formattedDate = date?.toDate
    ? date
        .toDate()
        .toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
    : null;

  return (
    <Card>
      <CardContent className="p-4 flex flex-col gap-3">
        {/* header: avatar,name, date */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Avatar className="h-8 w-8 rounded-lg">
              <AvatarFallback className="rounded-lg bg-muted text-muted-foreground text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="font-semibold text-sm">{userName}</span>
          </div>
          {formattedDate && (
            <span className="text-xs text-muted-foreground shrink-0">
              {formattedDate}
            </span>
          )}
        </div>

        {/* rating */}
        <div className="flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={`text-base leading-none ${i < ratingNum ? "text-primary" : "text-muted"}`}
            >
              ★
            </span>
          ))}
        </div>

        {/* review */}
        <p className="text-sm text-muted-foreground leading-relaxed">
          {review}
        </p>
      </CardContent>
    </Card>
  );
}

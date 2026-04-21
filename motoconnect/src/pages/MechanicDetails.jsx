import { useEffect, useMemo, useState } from "react";
import {
  addMechanicRating,
  getAllMechanics,
  getMechanicRatings,
} from "../services/mechanicServices";
import { useParams, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { MechanicGallery } from "../components/MechanicGallery";
import { ReviewCard } from "../components/ReviewCard";
import { MechanicMap } from "../components/MechanicMap";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, MapPin, Phone, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
function StarInput({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;
  return (
    <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
      {Array.from({ length: 5 }).map((_, i) => {
        const idx = i + 1;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onChange(idx)}
            onMouseEnter={() => setHovered(idx)}
            className="focus:outline-none"
          >
            <Star
              className={`h-7 w-7 transition-colors ${
                idx <= active
                  ? "fill-primary text-primary"
                  : "fill-none text-muted-foreground"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background">
      <div className="border-b border-border bg-card h-12" />
      <div className="bg-card border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col sm:flex-row gap-5">
          <div className="h-20 w-20 rounded-2xl bg-muted animate-pulse shrink-0" />
          <div className="flex-1 flex flex-col gap-3 pt-1">
            <div className="h-8 w-52 bg-muted animate-pulse rounded" />
            <div className="h-4 w-36 bg-muted animate-pulse rounded" />
            <div className="flex gap-2 mt-1">
              {[20, 24, 16].map((w) => (
                <div
                  key={w}
                  className={`h-5 w-${w} bg-muted animate-pulse rounded-full`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="h-48 w-full bg-muted animate-pulse rounded-xl" />
        <div className="h-32 w-full bg-muted animate-pulse rounded-xl" />
        <div className="h-80 w-full bg-muted animate-pulse rounded-xl" />
      </div>
    </div>
  );
}

function MechanicDetails() {
  const { id } = useParams();
  const user = useSelector((state) => state.auth.user);

  const [mechanic, setMechanic] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [ratings, setRatings] = useState([]);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  useEffect(() => {
    async function load() {
      try {
        const list = await getAllMechanics();
        setMechanic(list.find((m) => m.id === id) ?? null);
      } catch {
        toast({
          title: "Couldn't load mechanic details",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [id]);

  useEffect(() => {
    getMechanicRatings(id)
      .then(setRatings)
      .catch(() => {});
  }, [id]);

  const avgRating = useMemo(() => {
    if (!ratings.length) return null;
    return (ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(
      1,
    );
  }, [ratings]);

  const initials = mechanic?.name
    ? mechanic.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "MC";

  const hasReviewed = ratings.some((r) => r.userId === user?.id);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!mechanic || !user?.id || !user?.userName) {
      toast({
        title: "User or mechanic details not loaded yet",
        variant: "destructive",
      });
      return;
    }
    if (!rating || !review.trim()) {
      toast({
        title: "Please provide both a rating and a review",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await addMechanicRating(
        mechanic.id,
        user.id,
        user.userName,
        rating,
        review,
      );
      toast({
        title: "Review submitted!",
      });
      setRating(0);
      setReview("");
      setRatings(await getMechanicRatings(id));
    } catch {
      toast({
        title: "Couldn't submit review",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <DetailSkeleton />;

  if (!mechanic) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-3.5rem)] gap-3">
        <p className="text-xl font-semibold">Mechanic not found</p>
        <Button variant="outline" size="sm" asChild>
          <Link to="/mechanicslist">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to list
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background">
      {/* back button */}
      <div className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-4 h-12 flex items-center">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="gap-1 -ml-2 text-muted-foreground hover:text-foreground"
          >
            <Link to="/mechanicslist">
              <ChevronLeft className="h-4 w-4" />
              Back to mechanics
            </Link>
          </Button>
        </div>
      </div>

      {/*  profile header*/}
      <div className="bg-card border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {/* avtar */}
            <Avatar className="h-20 w-20 rounded-2xl border border-border shrink-0">
              <AvatarFallback className="rounded-2xl bg-primary/15 text-primary font-bold text-2xl">
                {initials}
              </AvatarFallback>
            </Avatar>

            {/* info */}
            <div className="flex-1 min-w-0">
              {/* name and availibility */}
              <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight">
                  {mechanic.name}
                </h1>
                <Badge
                  variant="outline"
                  className={
                    mechanic.available
                      ? "border-green-500/30 bg-green-500/10 text-green-500 hover:bg-green-500/10"
                      : "border-border bg-muted/50 text-muted-foreground"
                  }
                >
                  <span
                    className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${
                      mechanic.available
                        ? "bg-green-500"
                        : "bg-muted-foreground"
                    }`}
                  />
                  {mechanic.available ? "Available" : "Unavailable"}
                </Badge>
              </div>

              {/* location and contact */}
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                {mechanic.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {mechanic.location}
                  </span>
                )}
                {mechanic.contact && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    {mechanic.contact}
                  </span>
                )}
              </div>

              {/* average rating */}
              {avgRating && (
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.round(avgRating)
                            ? "fill-primary text-primary"
                            : "fill-none text-muted-foreground"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-semibold">{avgRating}</span>
                  <span className="text-xs text-muted-foreground">
                    ({ratings.length} review{ratings.length !== 1 ? "s" : ""})
                  </span>
                </div>
              )}

              {/* services */}
              {mechanic.servicesOffered?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {mechanic.servicesOffered.map((s) => (
                    <Badge
                      key={s}
                      variant="secondary"
                      className="text-xs font-normal"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* scrollable content */}
      <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col gap-12">
        {/* gallery */}
        <section>
          <h2 className="text-base font-semibold text-muted-foreground uppercase tracking-wider mb-5">
            Workshop Images
          </h2>
          <MechanicGallery />
        </section>

        <Separator />

        {/* reviews */}
        <section>
          <div className="flex items-baseline gap-2 mb-6">
            <h2 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
              Reviews
            </h2>
            {ratings.length > 0 && (
              <span className="text-sm text-muted-foreground">
                — {ratings.length}
              </span>
            )}
          </div>

          {ratings.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              {ratings.map((r) => (
                <ReviewCard
                  key={r.id}
                  userName={r.userName}
                  review={r.review}
                  date={r.timestamp}
                  ratingNum={r.rating}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground mb-8">
              No reviews yet.
            </p>
          )}

          {/* write a review */}
          {!user ? (
            <p className="text-sm text-muted-foreground">
              <Link
                to="/login"
                className="text-primary hover:underline font-medium"
              >
                Sign in
              </Link>{" "}
              to leave a review.
            </p>
          ) : hasReviewed ? (
            <p className="text-sm text-green-500">
              You've already reviewed this mechanic. thanks for your feedback!
            </p>
          ) : (
            <Card className="max-w-xl">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-5">Write a Review</h3>
                <form
                  onSubmit={handleReviewSubmit}
                  className="flex flex-col gap-5"
                >
                  <div className="flex flex-col gap-2">
                    <span className="text-sm text-muted-foreground">
                      Your rating
                    </span>
                    <StarInput value={rating} onChange={setRating} />
                  </div>
                  <Textarea
                    placeholder="Share your experience with this mechanic…"
                    className="resize-none min-h-28"
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                  />
                  <Button
                    type="submit"
                    className="self-start"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting…" : "Submit review"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </section>

        <Separator />

        {/* map */}
        <section>
          <h2 className="text-base font-semibold text-muted-foreground uppercase tracking-wider mb-5">
            Location
          </h2>
          <MechanicMap
            lat={mechanic.lat || 28.6139}
            lng={mechanic.lng || 77.209}
            name={mechanic.name}
          />
        </section>
      </div>
    </div>
  );
}

export default MechanicDetails;

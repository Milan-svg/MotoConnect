import { useEffect, useMemo, useState } from "react";
import { getAllMechanics } from "../services/mechanicServices";
import Fuse from "fuse.js";
import { useToast } from "@/hooks/use-toast";
import { MechanicCard } from "../components/MechanicCard";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Wrench, X } from "lucide-react";

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-border bg-card p-5 flex flex-col gap-4 h-44 animate-pulse"
        >
          <div className="flex items-start gap-3">
            <div className="h-11 w-11 rounded-lg bg-muted shrink-0" />
            <div className="flex-1 flex flex-col gap-2 pt-1">
              <div className="h-4 w-3/4 bg-muted rounded" />
              <div className="h-3 w-1/2 bg-muted rounded" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="h-5 w-16 bg-muted rounded-full" />
            <div className="h-5 w-20 bg-muted rounded-full" />
            <div className="h-5 w-12 bg-muted rounded-full" />
          </div>
          <div className="mt-auto pt-1 border-t border-border/50 flex justify-between">
            <div className="h-3 w-16 bg-muted rounded" />
            <div className="h-3 w-20 bg-muted rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function MechanicsList() {
  const { toast } = useToast();
  const [mechanics, setMechanics] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [availability, setAvailability] = useState("all");

  useEffect(() => {
    async function fetchMechanics() {
      try {
        const list = await getAllMechanics();
        setMechanics(list);
      } catch {
        toast({ title: "Couldn't fetch mechanics", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    }
    fetchMechanics();
  }, []);

  const fuse = useMemo(
    () =>
      new Fuse(mechanics, {
        keys: ["name", "location", "servicesOffered"],
        threshold: 0.3,
      }),
    [mechanics],
  );

  const filtered = useMemo(() => {
    let results = searchTerm
      ? fuse.search(searchTerm).map((r) => r.item)
      : mechanics;
    if (availability === "available")
      results = results.filter((m) => m.available);
    if (availability === "unavailable")
      results = results.filter((m) => !m.available);
    return results;
  }, [searchTerm, availability, mechanics, fuse]);

  const isFiltered = searchTerm || availability !== "all";
  const clearFilters = () => {
    setSearchTerm("");
    setAvailability("all");
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background">
      {/* header */}
      <div className="bg-card border-b border-border">
        <div className="mx-auto max-w-6xl px-4 pt-7 pb-5 flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Find Mechanics
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                {isLoading
                  ? "Loading…"
                  : `${mechanics.length} mechanic${mechanics.length !== 1 ? "s" : ""} in the directory`}
              </p>
            </div>
            {isFiltered && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="shrink-0 gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </Button>
            )}
          </div>

          {/* search bar */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                className="pl-9"
                type="text"
                placeholder="Name, location, or service…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={availability} onValueChange={setAvailability}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All mechanics</SelectItem>
                <SelectItem value="available">Available now</SelectItem>
                <SelectItem value="unavailable">Unavailable</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* conent */}
      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* active filter  */}
        {isFiltered && !isLoading && (
          <div className="flex items-center gap-2 mb-5">
            <span className="text-xs text-muted-foreground">
              {filtered.length} result{filtered.length !== 1 ? "s" : ""}
            </span>
            {searchTerm && (
              <Badge variant="secondary" className="text-xs font-normal">
                "{searchTerm}"
              </Badge>
            )}
            {availability !== "all" && (
              <Badge
                variant="secondary"
                className="text-xs font-normal capitalize"
              >
                {availability}
              </Badge>
            )}
          </div>
        )}

        {isLoading ? (
          <SkeletonGrid />
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((mechanic) => (
              <MechanicCard mechanic={mechanic} key={mechanic.id} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted mb-4">
              <Wrench className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-1">No mechanics found</h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              {searchTerm
                ? `No results for "${searchTerm}". Try a different name, location, or service.`
                : "No mechanics match the current filter."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MechanicsList;

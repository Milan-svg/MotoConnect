import { useEffect, useState } from "react";
import {
  approveMechanic,
  deleteMechanic,
  getPendingMechanics,
} from "../services/mechanicServices";
import { useToast } from "@/hooks/use-toast";
import { PendingMechCard } from "../components/PendingMechCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CheckCircle, MapPin, Phone, ShieldAlert, Wrench } from "lucide-react";

function AdminSkeleton() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background">
      <div className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="h-7 w-44 bg-muted animate-pulse rounded mb-2" />
          <div className="h-4 w-32 bg-muted animate-pulse rounded" />
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-xl border border-border bg-card animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { toast } = useToast();
  const [mechanics, setMechanics] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isActing, setIsActing] = useState(false);

  async function fetchPending() {
    try {
      setMechanics(await getPendingMechanics());
    } catch (err) {
      toast({
        title: "Couldn't fetch pending mechanics",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchPending();
  }, []);

  function handleSheetClose() {
    setSelected(null);
    setConfirmDelete(false);
  }

  async function handleApprove(mechanic) {
    setIsActing(true);
    const ok = await approveMechanic(mechanic);
    if (ok) {
      toast({ title: "Mechanic approved!" });
      handleSheetClose();
      fetchPending();
    } else {
      toast({ title: "Couldn't approve — try again", variant: "destructive" });
    }
    setIsActing(false);
  }

  async function handleDelete(id) {
    setIsActing(true);
    const ok = await deleteMechanic(id);
    if (ok) {
      toast({ title: "Submission deleted" });
      handleSheetClose();
      fetchPending();
    } else {
      toast({ title: "Couldn't delete — try again", variant: "destructive" });
    }
    setIsActing(false);
  }

  if (isLoading) return <AdminSkeleton />;

  const initials = selected?.name
    ? selected.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "MC";

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background">
      {/* header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {mechanics.length > 0
                ? `${mechanics.length} submission${mechanics.length !== 1 ? "s" : ""} pending review`
                : "No pending submissions"}
            </p>
          </div>
          {mechanics.length > 0 && (
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary text-sm px-3 py-1 shrink-0"
            >
              <ShieldAlert className="h-3.5 w-3.5 mr-1.5" />
              {mechanics.length} pending
            </Badge>
          )}
        </div>
      </div>

      {/* grid */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {mechanics.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mechanics.map((m) => (
              <PendingMechCard
                key={m.id}
                mechanic={m}
                onView={() => {
                  setSelected(m);
                  setConfirmDelete(false);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
              <CheckCircle className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">All caught up</h3>
            <p className="text-muted-foreground text-sm">
              No pending mechanic submissions.
            </p>
          </div>
        )}
      </div>

      {/* detail sidebar*/}
      <Sheet
        open={!!selected}
        onOpenChange={(open) => !open && handleSheetClose()}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-md flex flex-col gap-0 p-0"
        >
          {selected && (
            <>
              {/* sheet header */}
              <SheetHeader className="px-6 py-5 border-b border-border">
                <div className="flex items-center gap-3">
                  <Avatar className="h-11 w-11 rounded-xl border border-border shrink-0">
                    <AvatarFallback className="rounded-xl bg-primary/15 text-primary font-bold text-base">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <SheetTitle className="text-base leading-tight truncate">
                      {selected.name}
                    </SheetTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Submitted by{" "}
                      {selected.submittedBy?.userName || "Anonymous"}
                    </p>
                  </div>
                </div>
              </SheetHeader>

              {/* sheet body */}
              <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
                {/* details */}
                <div className="flex flex-col gap-4">
                  {selected.location && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                          Location
                        </p>
                        <p className="text-sm font-medium">
                          {selected.location}
                        </p>
                      </div>
                    </div>
                  )}
                  {selected.contact && (
                    <div className="flex items-start gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                          Contact
                        </p>
                        <p className="text-sm font-medium">
                          {selected.contact}
                        </p>
                      </div>
                    </div>
                  )}
                  {selected.servicesOffered?.length > 0 && (
                    <div className="flex items-start gap-3">
                      <Wrench className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">
                          Services
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {selected.servicesOffered.map((s) => (
                            <Badge
                              key={s}
                              variant="secondary"
                              className="text-xs font-normal"
                            >
                              {s}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                {/* actions */}
                {confirmDelete ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-sm text-muted-foreground">
                      Permanently delete this submission? This cannot be undone.
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleDelete(selected.id)}
                        disabled={isActing}
                      >
                        {isActing ? "Deleting…" : "Yes, delete"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setConfirmDelete(false)}
                        disabled={isActing}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Button
                      className="w-full"
                      onClick={() => handleApprove(selected)}
                      disabled={isActing}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {isActing ? "Approving…" : "Approve mechanic"}
                    </Button>
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={() => setConfirmDelete(true)}
                      disabled={isActing}
                    >
                      Delete submission
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default AdminDashboard;

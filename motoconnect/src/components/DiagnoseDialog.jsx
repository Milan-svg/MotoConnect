import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, AlertTriangle, ArrowRight, Wrench } from "lucide-react";
import { closeDiagnose } from "../redux/uiSlice";
import { diagnoseSymptoms } from "../services/diagnoseService";

const SEVERITY_STYLES = {
  low: "border-border bg-muted/50 text-muted-foreground",
  medium: "border-primary/40 bg-primary/10 text-primary",
  high: "border-destructive/40 bg-destructive/15 text-destructive",
};

const SEVERITY_LABEL = {
  low: "Low — can wait",
  medium: "Medium — book soon",
  high: "High — don't drive",
};

export function DiagnoseDialog() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const open = useSelector((s) => s.ui.diagnoseOpen);

  const [result, setResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const handleClose = () => {
    dispatch(closeDiagnose());
    setResult(null);
    setIsSubmitting(false);
    reset();
  };

  const onSubmit = async ({ vehicleType, symptoms }) => {
    setIsSubmitting(true);
    try {
      const data = await diagnoseSymptoms({ vehicleType, symptoms });
      setResult(data);
    } catch (err) {
      console.error("Diagnose error:", err);
      toast({
        title: "Couldn't get a diagnosis, try again",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFindMechanics = () => {
    if (!result?.suggestedServices?.length) return;
    const services = result.suggestedServices.join(",");
    handleClose();
    navigate(`/mechanicslist?services=${encodeURIComponent(services)}`);
  };

  const handleTryAgain = () => {
    setResult(null);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-lg bg-card/95 backdrop-blur-2xl ring-0 border border-white/10">
        <DialogHeader>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-[0_0_18px_oklch(0.67_0.12_38/0.4)]">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <DialogTitle className="text-lg">AI Diagnosis</DialogTitle>
          </div>
          <DialogDescription>
            {result
              ? "Here's what might be going on. Get matched with a mechanic who can help."
              : "Describe what your vehicle is doing and we'll suggest what to look at."}
          </DialogDescription>
        </DialogHeader>

        {/* loading view */}
        {isSubmitting && !result && (
          <div className="flex flex-col items-center justify-center gap-4 py-10">
            <div className="h-9 w-9 rounded-full border-2 border-border border-t-primary animate-spin" />
            <p className="text-sm text-muted-foreground animate-pulse">
              Analyzing symptoms…
            </p>
          </div>
        )}

        {/* form view */}
        {!isSubmitting && !result && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="vehicleType">
                Vehicle{" "}
                <span className="text-muted-foreground font-normal text-xs">
                  (optional)
                </span>
              </Label>
              <Input
                id="vehicleType"
                placeholder="e.g. 2018 Honda City"
                {...register("vehicleType")}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="symptoms">What's it doing?</Label>
              <Textarea
                id="symptoms"
                placeholder="e.g. Knocking sound when accelerating, oil light flashing on cold start…"
                className="resize-none min-h-28"
                {...register("symptoms", {
                  required: "Please describe the symptoms",
                  minLength: {
                    value: 10,
                    message: "Add a little more detail (at least 10 characters)",
                  },
                })}
              />
              {errors.symptoms && (
                <p className="text-destructive text-xs">
                  {errors.symptoms.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full h-10 gap-2">
              <Sparkles className="h-4 w-4" />
              Diagnose
            </Button>
          </form>
        )}

        {/* result view */}
        {result && !isSubmitting && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground uppercase tracking-wider">
                Severity
              </span>
              <Badge
                variant="outline"
                className={SEVERITY_STYLES[result.severity] ?? SEVERITY_STYLES.low}
              >
                {SEVERITY_LABEL[result.severity] ?? result.severity}
              </Badge>
            </div>

            <div>
              <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                Likely issue
              </h3>
              <p className="text-sm leading-relaxed">{result.diagnosis}</p>
            </div>

            {result.severity === "high" && result.urgentNote && (
              <div className="flex gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3">
                <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                <p className="text-xs text-destructive leading-relaxed">
                  {result.urgentNote}
                </p>
              </div>
            )}

            {result.suggestedServices?.length > 0 && (
              <div>
                <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Wrench className="h-3 w-3" />
                  Look for a mechanic offering
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {result.suggestedServices.map((s) => (
                    <Badge key={s} variant="secondary" className="text-xs font-normal">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
              <Button
                variant="outline"
                onClick={handleTryAgain}
                className="sm:flex-1"
              >
                Try again
              </Button>
              <Button
                onClick={handleFindMechanics}
                className="sm:flex-1 gap-2"
                disabled={!result.suggestedServices?.length}
              >
                Find Mechanics
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

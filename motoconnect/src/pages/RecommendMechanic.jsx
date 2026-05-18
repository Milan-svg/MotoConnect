import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { addMechanic } from "../services/mechanicServices";
import { useForm } from "react-hook-form";
import { Autocomplete } from "@react-google-maps/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wrench, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
const autocompleteInputClass =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function RecommendMechanic() {
  const { user } = useSelector((state) => state.auth);
  const [coords, setCoords] = useState({ lat: null, lng: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [services, setServices] = useState([]);
  const [serviceInput, setServiceInput] = useState("");
  const autoCompleteRef = useRef(null);
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
  } = useForm();

  const handlePlaceSelect = () => {
    const place = autoCompleteRef.current.getPlace();
    if (!place.geometry?.location) {
      toast({
        title: "Couldn't get coordinates for that location",
        variant: "destructive",
      });
      return;
    }
    setCoords({
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    });
  };

  const handleAddMechanic = async (data) => {
    if (!user?.id) {
      toast({
        title: "You must be logged in to submit a recommendation",
        variant: "destructive",
      });
      return;
    }
    setIsSubmitting(true);
    const mechanicData = {
      ...data,
      contact: `+91 ${data.contact}`,
      ...coords,
      servicesOffered: data.servicesOffered,
      submittedBy: { id: user.id, userName: user.userName || "Anonymous" },
    };
    const ok = await addMechanic(mechanicData);
    if (ok) {
      toast({
        title: "Recommendation submitted for review!",
      });
      setServices([]);
      setServiceInput("");
      reset();
      setCoords({ lat: null, lng: null });
    } else {
      toast({
        title: "Submission failed. Please try again",
        variant: "destructive",
      });
    }
    setIsSubmitting(false);
  };

  const addService = () => {
    //take service input, sanitise it
    // check if the input already exists in the services array or not
    //if not then add it in the array, and then sync services state
    //then use useValue to sync form with the services filed state

    const trimmed = serviceInput.replace(/,+$/, "").toLowerCase();

    if (trimmed && !services.some((s) => s === trimmed)) {
      const updated = [...services, trimmed];
      setServices(updated);
      setValue("servicesOffered", updated, { shouldValidate: true });
    }
    setServiceInput("");
  };

  const removeService = (index) => {
    const updated = services.filter((_, i) => i !== index);
    setServices(updated);
    setValue("servicesOffered", updated, { shouldValidate: true });
  };
  const handleServiceKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addService();
    }
    if (e.key === "Backspace" && serviceInput === "" && services.length > 0) {
      removeService(services.length - 1);
    }
  };
  return (
    <main className="relative min-h-[calc(100vh-3.5rem)] w-full overflow-hidden">
      {/* background */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{ backgroundImage: `url('/stock-image.jpg')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-black/65 to-black/85" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,oklch(0.67_0.12_38/0.14),transparent_55%)]" />

      {/* card */}
      <section className="relative z-10 flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-card/75 backdrop-blur-2xl p-8 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)]">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-[0_0_20px_oklch(0.67_0.12_38/0.45)]">
              <Wrench className="h-4.5 w-4.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-base tracking-tight">
              MotoConnect
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight mb-1">
            Recommend a Mechanic
          </h1>
          <p className="text-muted-foreground text-sm mb-7">
            Know a great mechanic? Submit their details and our admins will
            verify and list them.
          </p>

          <form
            onSubmit={handleSubmit(handleAddMechanic)}
            className="flex flex-col gap-5"
          >
            {/* name */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Mechanic Name</Label>
              <Input
                id="name"
                placeholder="e.g. Ramesh Auto Works"
                {...register("name", { required: "Name is required" })}
              />
              {errors.name && (
                <p className="text-destructive text-xs">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* contact */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="contact">Contact Number</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground border border-input rounded-md px-3 h-9 flex items-center bg-muted/40 shrink-0">
                  +91
                </span>
                <Input
                  id="contact"
                  placeholder="10-digit mobile number"
                  inputMode="numeric"
                  maxLength={10}
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/[^0-9]/g, "");
                  }}
                  {...register("contact", {
                    required: "Contact number is required",
                    pattern: {
                      value: /^[0-9]{10}$/,
                      message: "Enter a valid 10-digit number",
                    },
                  })}
                />
              </div>
              {errors.contact && (
                <p className="text-destructive text-xs">
                  {errors.contact.message}
                </p>
              )}
            </div>

            {/* Location with google autocomplete  */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="location">Location</Label>
              <Autocomplete
                onLoad={(ref) => (autoCompleteRef.current = ref)}
                onPlaceChanged={handlePlaceSelect}
              >
                <input
                  id="location"
                  type="text"
                  placeholder="e.g. Andheri West, Mumbai"
                  className={autocompleteInputClass}
                  {...register("location", {
                    required: "Location is required",
                  })}
                />
              </Autocomplete>
              {errors.location && (
                <p className="text-destructive text-xs">
                  {errors.location.message}
                </p>
              )}
            </div>

            {/* services */}
            <div className="flex flex-col gap-2">
              <Label>Services Offered</Label>

              <div className="min-h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-within:ring-1 focus-within:ring-primary flex flex-wrap gap-1.5 items-center">
                {/* service chips */}
                {services.map((service, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 rounded-md bg-secondary text-secondary-foreground px-2 py-0.5 text-xs font-medium shrink-0"
                  >
                    {service}

                    <button
                      type="button"
                      onClick={() => removeService(i)}
                      className="text-secondary-foreground/50 hover:text-secondary-foreground transition-colors focus:outline-none ml-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}

                <input
                  type="text"
                  value={serviceInput}
                  onChange={(e) => setServiceInput(e.target.value)}
                  onKeyDown={handleServiceKeyDown}
                  onBlur={() => serviceInput.trim() && addService()}
                  placeholder={
                    services.length === 0
                      ? "Type a service, press Enter to add…"
                      : "Add more…"
                  }
                  className="flex-1 min-w-28 bg-transparent border-0 outline-none placeholder:text-muted-foreground text-sm py-0.5"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Press{" "}
                <kbd className="rounded border border-border px-1 py-0.5 text-[10px] font-mono">
                  Enter
                </kbd>{" "}
                or{" "}
                <kbd className="rounded border border-border px-1 py-0.5 text-[10px] font-mono">
                  ,
                </kbd>{" "}
                to add each service
              </p>

              <input
                type="hidden"
                {...register("servicesOffered", {
                  validate: (v) =>
                    (Array.isArray(v) && v.length > 0) ||
                    "Add at least one service",
                })}
              />

              {errors.servicesOffered && (
                <p className="text-destructive text-xs">
                  {errors.servicesOffered.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-10 mt-1"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting…" : "Submit Recommendation"}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default RecommendMechanic;

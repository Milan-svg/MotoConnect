import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { openDiagnose } from "../redux/uiSlice";
import { useToast } from "@/hooks/use-toast";

function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const user = useSelector((s) => s.auth.user);

  const handleDiagnose = () => {
    if (!user) {
      toast({
        title: "Login to use AI diagnosis",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }
    dispatch(openDiagnose());
  };

  return (
    <main className="relative min-h-[calc(100vh-3.5rem)] w-full overflow-hidden">
      {/* background image */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{ backgroundImage: `url('/stock-image.jpg')` }}
      />

      {/* layered dark overlay, light in the middle for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/55 to-black/80" />

      {/* copper effect from bottom-left */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,oklch(0.67_0.12_38/0.14),transparent_60%)]" />

      {/* Hero  */}
      <section className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-3.5rem)] text-center px-4">
        <div className="mb-6 hidden sm:inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-1.5 text-sm text-white/75 backdrop-blur-sm">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" />
          Community submitted · Admin reviewed
        </div>

        {/* Main text section */}
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-5 leading-[1.1] tracking-tight max-w-3xl">
          Find Trusted <span className="text-primary">Mechanics</span>
          <br className="hidden sm:block" /> Near You
        </h1>

        <p className="text-base md:text-lg text-white/65 max-w-lg mb-10 leading-relaxed">
          Verified, reviewed, and rated by real vehicle owners.
        </p>

        {/* browse mechanics button */}
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <Button size="lg" asChild className="gap-2 px-8 text-base h-12">
            <Link to="/mechanicslist">
              Browse Mechanics
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          {/* diagnose with ai button */}
          <Button
            size="lg"
            variant="outline"
            onClick={handleDiagnose}
            className="h-12 px-8 text-base gap-2 border-primary/40 bg-primary/10 text-white hover:bg-primary/20 hover:text-white hover:border-primary/60 backdrop-blur-sm"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            Diagnose with AI
          </Button>
          {/* add a mechanic button */}
          <Button
            size="lg"
            variant="outline"
            asChild
            className="h-12 px-8 text-base border-white/25 bg-white/8 text-white hover:bg-white/15 hover:text-white hover:border-white/40 backdrop-blur-sm"
          >
            <Link to="/recommend">Add a Mechanic</Link>
          </Button>
        </div>

        {/* feature badges */}
        <div className="mt-20 flex flex-wrap justify-center gap-2">
          {[
            "Firebase Auth",
            "Google Maps API",
            "Admin Review System",
            "Role-based Access",
            "Fuzzy Search",
            "AI Diagnosis",
          ].map((feature) => (
            <span
              key={feature}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs text-white/55 backdrop-blur-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
              {feature}
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;

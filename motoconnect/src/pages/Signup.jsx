import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { signupUser } from "../firebase/authHelpers";
import { createUserDoc } from "../services/mechanicServices";
import { sendEmailVerification } from "firebase/auth";
import { EyeIcon, EyeOffIcon, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
function Signup() {
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ email, password }) => {
    try {
      const createdUser = await signupUser(email, password);
      await sendEmailVerification(createdUser.user);
      toast({ title: "Check your email to verify your account!" });
      navigate("/login");
    } catch (err) {
      toast({ title: err.message, variant: "destructive" });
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,oklch(0.67_0.12_38/0.14),transparent_55%)]" />

      {/* card */}
      <section className="relative z-10 flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-card/75 backdrop-blur-2xl p-8 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)]">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-[0_0_20px_oklch(0.67_0.12_38/0.45)]">
              <Wrench className="h-4.5 w-4.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-base tracking-tight">
              MotoConnect
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight mb-8">
            Create your account
          </h1>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
          >
            {/* email */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
                    message: "Enter a valid email address",
                  },
                })}
              />
              {errors.email && (
                <p className="text-destructive text-xs">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* password */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPass ? "text" : "password"}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  className="pr-10"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-destructive text-xs">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-10 mt-1"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating account…" : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary hover:underline font-medium"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Signup;

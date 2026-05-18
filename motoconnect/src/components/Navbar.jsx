import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logoutUser } from "../firebase/authHelpers";
import { clearUser } from "../redux/authSlice";
import { openDiagnose } from "../redux/uiSlice";
import { Menu, Sparkles, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";

function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const handleLogout = async () => {
    try {
      await logoutUser();
      dispatch(clearUser());
      toast({ title: "Logout successful" });
    } catch (err) {
      console.log("error while logging out:", err.message);
    }
  };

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
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 items-center gap-2 px-4">
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-lg mr-4 text-foreground hover:text-primary transition-colors"
        >
          <Wrench className="h-5 w-5 text-primary" />
          MotoConnect
        </Link>

        <nav className="hidden md:flex items-center gap-1 flex-1">
          <Button variant="ghost" asChild>
            <Link to="/mechanicslist">Find Mechanics</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/recommend">Add a Mechanic</Link>
          </Button>
          <Button
            variant="ghost"
            className="gap-1.5"
            onClick={handleDiagnose}
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Diagnose
          </Button>
          {user?.role == "admin" && (
            <Button variant="ghost" className="justify-start" asChild>
              <Link to="/admin">Admin Dashboard</Link>
            </Button>
          )}
        </nav>

        {user ? (
          <div className="hidden md:flex items-center gap-3">
            <span className="hidden md:inline text-sm text-muted-foreground truncate max-w-[160px]">
              {user.userName || user.email}
            </span>

            <Button variant="destructive" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-2">
            <Button size="sm" className="rounded-md" asChild>
              <Link to="/login">Login</Link>
            </Button>

            <Button variant="outline" className="rounded-md" size="sm" asChild>
              <Link to="/register">Register</Link>
            </Button>
          </div>
        )}

        {/* Mobile menu */}

        <div className="md:hidden ml-auto">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>

            <SheetContent side="right" className="w-64 pt-10">
              <nav className="flex flex-col gap-2">
                <Button variant="ghost" className="justify-start" asChild>
                  <Link to="/mechanicslist">Find Mechanics</Link>
                </Button>
                <Button variant="ghost" className="justify-start" asChild>
                  <Link to="/recommend">Add a Mechanic</Link>
                </Button>
                <Button
                  variant="ghost"
                  className="justify-start gap-2"
                  onClick={handleDiagnose}
                >
                  <Sparkles className="h-4 w-4 text-primary" />
                  Diagnose
                </Button>
                {user?.role == "admin" && (
                  <Button variant="ghost" className="justify-start" asChild>
                    <Link to="/admin">Admin Dashboard</Link>
                  </Button>
                )}
                <Separator className="my-2" />

                {user ? (
                  <>
                    <span className="px-3 text-sm text-muted-foreground truncate">
                      {user.userName || user.email}
                    </span>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleLogout}
                      className="w-full"
                    >
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button size="sm" className="w-full" asChild>
                      <Link to="/login">Login</Link>
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      asChild
                    >
                      <Link to="/register">Register</Link>
                    </Button>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

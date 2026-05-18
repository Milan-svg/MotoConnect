import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ShieldX } from "lucide-react";

export function NotAuthorized() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-3.5rem)] text-center px-4">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-destructive/10 border border-destructive/20 mb-6">
        <ShieldX className="h-9 w-9 text-destructive" />
      </div>

      <p className="text-5xl font-bold text-destructive mb-3 leading-none">
        403
      </p>

      <h1 className="text-xl font-semibold mb-2">Access Denied</h1>
      <p className="text-muted-foreground text-sm max-w-xs mb-8">
        You don't have permission to view this page. This Page is restricted to
        admins only.
      </p>

      <div className="flex gap-3">
        <Button asChild>
          <Link to="/">Back to Home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/mechanicslist">Browse Mechanics</Link>
        </Button>
      </div>
    </div>
  );
}

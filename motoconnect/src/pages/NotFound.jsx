import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Wrench } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-3.5rem)] text-center px-4">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 mb-6">
        <Wrench className="h-9 w-9 text-primary" />
      </div>

      <p className="text-7xl font-bold text-primary mb-3 leading-none">404</p>

      <h1 className="text-xl font-semibold mb-2">This page isnt available</h1>
      <p className="text-muted-foreground text-sm max-w-xs mb-8">
        Looks like the page you're looking for doesn't exist.
      </p>

      <Button asChild>
        <Link to="/">Back to Home</Link>
      </Button>
    </div>
  );
}

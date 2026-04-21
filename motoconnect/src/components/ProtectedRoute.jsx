import { useEffect } from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
function ProtectedRoute({ children }) {
  const { user } = useSelector((state) => state.auth);
  const { toast } = useToast();
  useEffect(() => {
    if (!user) {
      toast({
        title: "Login to access this page",
        variant: "destructive",
      });
    }
  }, [user]);

  if (!user) {
    //not logged in
    return <Navigate to="/login" />;
  }

  return children;
}

export default ProtectedRoute;

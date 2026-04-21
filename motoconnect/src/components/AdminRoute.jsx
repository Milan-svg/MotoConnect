import { useEffect } from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
export function AdminRoute({ children }) {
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
    return <Navigate to="/login" />;
  }
  //console.log(user.role);
  if (user.role !== "admin") {
    return <Navigate to="/not-authorized" />;
  }
  return children;
}

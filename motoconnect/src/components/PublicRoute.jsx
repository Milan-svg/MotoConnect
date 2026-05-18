import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { Wrench } from "lucide-react";

export function PublicRoute({ children }) {
  const { user } = useSelector((state) => state.auth);

  if (user) {
    // logged in
    return <Navigate to="/" />;
  } else {
    return children;
  }
}

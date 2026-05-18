import "./App.css";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import MechanicsList from "./pages/MechanicsList";
import MechanicDetails from "./pages/MechanicDetails";
import RecommendMechanic from "./pages/RecommendMechanic";
import ProtectedRoute from "./components/ProtectedRoute";
import { PublicRoute } from "./components/PublicRoute";
import NotFound from "./pages/NotFound";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { listenToAuthChanges } from "./firebase/authHelpers";
import { clearUser, setUser } from "./redux/authSlice";
import AdminDashboard from "./pages/AdminDashboard";
import { createUserDoc } from "./services/mechanicServices";
import { AdminRoute } from "./components/AdminRoute";
import { NotAuthorized } from "./components/NotAuthorized";
import { LoadScript } from "@react-google-maps/api";
import { Wrench } from "lucide-react";
import { DiagnoseDialog } from "./components/DiagnoseDialog";
function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    const unsubscribe = listenToAuthChanges(async (user) => {
      if (user && user.emailVerified) {
        const userDoc = await createUserDoc(user);
        dispatch(setUser(userDoc));
      } else {
        dispatch(clearUser());
      }
    });

    return () => unsubscribe();
  }, []);
  const mapApi = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const isAuthReady = useSelector((state) => state.auth.isAuthReady);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-background">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary shadow-[0_0_24px_oklch(0.67_0.12_38/0.5)]">
          <Wrench className="h-5 w-5 text-primary-foreground" />
        </div>

        <div className="h-8 w-8 rounded-full border-2 border-border border-t-primary animate-spin" />

        <p className="text-sm text-muted-foreground animate-pulse">
          Checking auth…
        </p>
      </div>
    );
  }

  return (
    <>
      <LoadScript googleMapsApiKey={mapApi} libraries={["places"]}>
        <Navbar />
        <DiagnoseDialog />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />
          <Route path="/mechanicslist" element={<MechanicsList />} />
          <Route path="/mechanic/:id" element={<MechanicDetails />} />
          <Route
            path="/not-authorized"
            element={
              <ProtectedRoute>
                <NotAuthorized />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recommend"
            element={
              <ProtectedRoute>
                <RecommendMechanic />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </LoadScript>
    </>
  );
}

export default App;

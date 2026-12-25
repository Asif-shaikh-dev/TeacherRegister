import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useLoggedIn } from "./session";

const ProtectedRoute = ({ children }) => {
  const loggedIn = useLoggedIn();

  useEffect(() => {
    // The id stops the same message from showing twice.
    if (!loggedIn) toast.error("You must be logged in to access this page.", { toastId: "login-needed" });
  }, [loggedIn]);

  return loggedIn ? children : <Navigate to="/" replace />;
};

export default ProtectedRoute;

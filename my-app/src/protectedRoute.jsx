import { Navigate } from "react-router-dom";
import { useAuth } from "./authContext";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";

const ProtectedRoute = ({ children }) => {
  const { isAdminAuthenticated } = useAuth();
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    if (!isAdminAuthenticated) {
      toast.error("You must be logged in to access this page.");
      setUnauthorized(true);
    }
  }, [isAdminAuthenticated]);

  if (unauthorized) {
    return <Navigate to="/" />;
  }

  return isAdminAuthenticated ? children : null;
};

export default ProtectedRoute;

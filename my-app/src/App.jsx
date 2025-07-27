import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { ToastContainer } from "react-toastify";
import { AuthProvider } from "./authContext";
import ProtectedRoute from "./protectedRoute";
import NotFound from "./pages/NotFound";
import RegisterTeacher from "./pages/TeacherRegister";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={
            <ProtectedRoute>
              <Register />
            </ProtectedRoute>
          } />
          <Route path="*" element={<NotFound />} /> {/* 👈 catch-all route */}
          <Route path="/registerteacher" element={
            <ProtectedRoute>
              <RegisterTeacher/>

            </ProtectedRoute>
            }/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

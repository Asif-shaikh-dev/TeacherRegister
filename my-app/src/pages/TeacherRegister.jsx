import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import API, { errorMessage } from "../api";
import { Spinner } from "../components";

const RegisterTeacher = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState("");
  const [submitLoad, setSubmitLoad] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email || !password || !subject || !department || !year) {
      return toast.error("Needs Full Details");
    }
    if (password.length < 8) return toast.error("Password must be 8 characters or more");

    try {
      setSubmitLoad(true);
      await API.post("/teachers/register", { name, email, password, subject, department, year });
      toast.success("Teacher registered successfully!");
      setName("");
      setEmail("");
      setPassword("");
      setSubject("");
      setDepartment("");
      setYear("");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitLoad(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-2">Register Teacher</h1>
      <Link to="/register" className="text-blue-600 underline mb-6">Back to student registration</Link>
      <form onSubmit={handleRegister} className="w-full max-w-md space-y-4">
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded"
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded"
        />
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password (8 characters or more)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded pr-10"
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-3 cursor-pointer text-gray-500"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded bg-white"
        >
          <option value="">Select Department</option>
          <option value="BSC_CS">BSC CS</option>
        </select>

        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded bg-white"
        >
          <option value="">Select Subject</option>
          <option value="Maths">Maths</option>
          <option value="Python">Python</option>
          <option value="SE">SE</option>
          <option value="C">C</option>
          <option value="DBMS">DBMS</option>
          <option value="IKS">IKS</option>
        </select>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded bg-white"
        >
          <option value="">Select Year</option>
          <option value="FY">FY</option>
          <option value="SY">SY</option>
          <option value="TY">TY</option>
        </select>

        <button
          type="submit"
          disabled={submitLoad}
          className="w-full bg-blue-600 text-white py-3 px-4 flex gap-2 items-center justify-center rounded hover:bg-blue-700 transition disabled:opacity-50"
        >
          {submitLoad ? (
            <>
              <Spinner />
              Loading...
            </>
          ) : (
            "Register"
          )}
        </button>
      </form>
    </div>
  );
};

export default RegisterTeacher;

import React, { useState } from "react";
import axios from "../api"; // Adjust path as needed
console.log(axios.defaults.baseURL);
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const RegisterTeacher = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState("");
  const[submitLoad,setSubmitLoad] = useState(false)

  const showToast = (type, msg) => {
    toast[type](msg);
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !email || !password || !subject || !year) {
      return showToast("error", "Needs Full Details");
    }

    try {
      setSubmitLoad(true)
      const response = await axios.post("/teachers/register", {
        name,
        email,
        password,
        teacherId,
        subject,
        year,
      });

      showToast("success", "Teacher registered successfully!");

      setName("");
      setEmail("");
      setPassword("");
      setTeacherId("");
      setSubject("");
      setYear("");
    } catch (err) {
      console.error("Register error:", err.response?.data || err.message);
      showToast("error", err.response?.data?.message || "Registration failed");
    }finally{
      setSubmitLoad(false)
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-6">Register Teacher</h1>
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
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded pr-10"
          />
          <span
            className="absolute right-3 top-3 cursor-pointer text-gray-500"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁️"}
          </span>
        </div>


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
          className="w-full bg-blue-600 text-white py-3 px-4 flex gap-2 items-center rounded hover:bg-blue-700 transition"
        >

          {submitLoad ? (
            <>
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                ></path>
              </svg>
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

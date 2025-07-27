import { useState, useEffect } from "react";
import API from "../api";
import { toast } from "react-toastify";
import { useNavigate } from 'react-router-dom';

import "react-toastify/dist/ReactToastify.css";
export default function Register() {
    const [year, setYear] = useState("");
    const [department, setDepartment] = useState("");
    const [division, setDivision] = useState("");
    const [students, setStudents] = useState([{ name: "", rollNo: "" }]);
    const [fetchedStudents, setFetchedStudents] = useState([]);
    const navigate = useNavigate();
    const fetchStudents = async () => {
        if (!year || !department || !division) {
            return toast.error("Select Year, Department and Division first.");
        }

        try {
            const res = await API.get("/template/students", {
                params: { year, department, division },
            });

            // Sort by rollNo (assuming it's a string or number)
            const sortedStudents = res.data.students.sort((a, b) => {
                const rollA = isNaN(a.rollNo) ? a.rollNo.toString() : Number(a.rollNo);
                const rollB = isNaN(b.rollNo) ? b.rollNo.toString() : Number(b.rollNo);
                return rollA > rollB ? 1 : -1;
            });

            setFetchedStudents(sortedStudents);
            toast.success("Students loaded");
        } catch (err) {
            toast.error(err.response?.data?.message || "Error fetching students");
        }
    };


    const handleStudentChange = (index, field, value) => {
        const updated = [...students];
        updated[index][field] = value;
        setStudents(updated);
    };

    const addStudent = () => setStudents([...students, { name: "", rollNo: "" }]);
    const removeStudent = (indexToRemove) => {
        if (students.length === 1) {
          toast.error("At least one student field is required.");
          return;
        }
      
        const updatedStudents = students.filter((_, index) => index !== indexToRemove);
        setStudents(updatedStudents);
      };
      


    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!year || !department || !division) {
            return toast.error("Select Year, Department and Division first.");
        }

        const hasEmptyStudent = students.some(
            (student) => student.name.trim() === "" || student.rollNo.trim() === ""
        );

        if (hasEmptyStudent) {
            toast.error("Please fill out all student names and roll numbers.");
            return;
        }

        try {
            const res = await API.post("/template/register", {
                year,
                department,
                division,
                students,
            });
            toast.success(res.data.message);
            setStudents([{ name: "", rollNo: "" }]); // Reset form

        } catch (err) {
            toast.error(err.response?.data?.message || "Error");
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto bg-white shadow-md rounded-lg mt-8">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Student Registration</h2>
            <button
                onClick={() => navigate("/registerteacher")}
                className="bg-indigo-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-indigo-700 transition"
            >
                Register Teacher
            </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex gap-4">
                <select value={year} onChange={(e) => setYear(e.target.value)} className="p-2 border border-gray-300 rounded w-1/3">
                    <option value="">Select Year</option>
                    <option value="FY">FY</option>
                    <option value="SY">SY</option>
                    <option value="TY">TY</option>
                </select>
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className="p-2 border border-gray-300 rounded w-1/3">
                    <option value="">Select Department</option>
                    <option value="BSC_CS">BSC CS</option>
                </select>
                <select value={division} onChange={(e) => setDivision(e.target.value)} className="p-2 border border-gray-300 rounded w-1/3">
                    <option value="">Select Division</option>
                    <option value="A">Div A</option>
                    <option value="B">Div B</option>
                </select>
            </div>

            <div className="space-y-4">
                {students.map((s, idx) => (
                    <div key={idx} className="flex items-center gap-4">
                        <input
                            type="text"
                            placeholder="Roll No"
                            className="p-2 border border-gray-300 rounded w-1/3"
                            value={s.rollNo}
                            onChange={(e) => handleStudentChange(idx, "rollNo", e.target.value)}
                        />
                        <input
                            type="text"
                            placeholder="Name"
                            className="p-2 border border-gray-300 rounded w-2/3"
                            value={s.name}
                            onChange={(e) => handleStudentChange(idx, "name", e.target.value)}
                        />
                        <button
                            type="button"
                            onClick={() => removeStudent(idx)}
                            className="text-red-500 text-lg hover:scale-110 transition"
                        >
                            ➖
                        </button>
                    </div>
                ))}
                <button type="button" onClick={addStudent} className="text-blue-600 underline">
                    + Add another student
                </button>
            </div>

            <div className="flex gap-4 mt-6">
                <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition" type="submit">
                    Submit
                </button>
                <button
                    type="button"
                    onClick={fetchStudents}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                    View Existing Students
                </button>
            </div>
        </form>

        {fetchedStudents.length > 0 && (
            <div className="mt-8 bg-gray-50 p-4 rounded border">
                <h3 className="font-bold text-xl mb-3">Existing Students:</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                    {fetchedStudents.map((stu, index) => (
                        <li key={index}>
                            <span className="font-semibold">{stu.rollNo}</span> - {stu.name}
                        </li>
                    ))}
                </ul>
            </div>
        )}
    </div>
    );
}

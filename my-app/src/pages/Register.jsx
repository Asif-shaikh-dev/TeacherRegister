import { useState, useEffect } from "react";
import API from "../api";
import { toast } from "react-toastify";
import { useNavigate } from 'react-router-dom';
import * as XLSX from "xlsx";

import "react-toastify/dist/ReactToastify.css";
export default function Register() {
    const [year, setYear] = useState("");
    const [department, setDepartment] = useState("");
    const [division, setDivision] = useState("");
    const [students, setStudents] = useState([{ name: "", rollNo: "" }]);
    const [fetchedStudents, setFetchedStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [excelStudents, setExcelStudents] = useState([]);

    const [submitLoad, setSubmitLoad] = useState(false)

    const navigate = useNavigate();
    const fetchStudents = async () => {
        if (!year || !department || !division) {
            const missingFields = [];
            if (!year) missingFields.push("Year");
            if (!department) missingFields.push("Department");
            if (!division) missingFields.push("Division");

            return toast.error(`Select required ${missingFields.join(", ")}`);
        }


        try {
            setLoading(true)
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
        } finally {
            setLoading(false)
        }
    };

    // {submitLoad ? (
    //     <>
    //         <svg
    //             className="animate-spin h-5 w-5 text-white"
    //             xmlns="http://www.w3.org/2000/svg"
    //             fill="none"
    //             viewBox="0 0 24 24"
    //         >
    //             <circle
    //                 className="opacity-25"
    //                 cx="12"
    //                 cy="12"
    //                 r="10"
    //                 stroke="currentColor"
    //                 strokeWidth="4"
    //             ></circle>
    //             <path
    //                 className="opacity-75"
    //                 fill="currentColor"
    //                 d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
    //             ></path>
    //         </svg>
    //         Loading...
    //     </>
    // ) : (
    //     "Submit"
    // )}

    const handleStudentChange = (index, field, value) => {
        const updated = [...students];
        updated[index][field] = value;
        setStudents(updated);
    };

    const handleExcelUpload = (e) => {
        const file = e.target.files[0];

        if (!file) return;
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = (event) => {
            const data = new Uint8Array(event.target.result);
            const workbook = XLSX.read(data, { type: "array" });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: ["rollNo", "name"], range: 0 });

            const cleanedData = jsonData
                .map(row => {
                    const roll = Number(String(row.rollNo).trim());
                    const name = String(row.name || "").trim();
                    return (!isNaN(roll) && name)
                        ? { rollNo: roll, name }
                        : null;
                })
                .filter(Boolean); // removes all nulls

            setExcelStudents(cleanedData);

            if (cleanedData.length === 0) {
                toast.error("No valid students found in the Excel file.");
            } else {
                toast.success(`Loaded ${cleanedData.length} students from Excel.`);
            }
        };
        reader.readAsArrayBuffer(file);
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
            const missingFields = [];
            if (!year) missingFields.push("Year");
            if (!department) missingFields.push("Department");
            if (!division) missingFields.push("Division");

            return toast.error(`Select required ${missingFields.join(", ")}`);
        }

        const currentStudents = excelStudents.length > 0 ? excelStudents : students;

        const hasEmptyStudent = currentStudents.some(
            (student) => student.name.trim() === "" || student.rollNo.toString().trim() === ""
        );

        if (hasEmptyStudent) {
            return toast.error("Please fill out all student names and roll numbers.");
        }

        try {
            setSubmitLoad(true);
            const res = await API.post("/template/register", {
                year,
                department,
                division,
                students: currentStudents,
            });

            toast.success(res.data.message);
            setStudents([{ name: "", rollNo: "" }]);
            setExcelStudents([]);

        } catch (err) {
            if (err.response?.status === 409 && err.response.data?.duplicates) {
                const dupList = err.response.data.duplicates.map(d => d.rollNo).join(", ");
                toast.error(`Duplicate roll numbers: ${dupList}`);
            } else {
                toast.error(err.response?.data?.message || "Error");
            }
        } finally {
            setSubmitLoad(false);
        }
    };

    const [fileName, setFileName] = useState("");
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
                                className="flex cursor-pointer items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200 hover:text-red-800 active:scale-95 transition shadow-sm"
                            >

                                <span className="text-sm font-medium">Remove</span>
                            </button>

                        </div>
                    ))}
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 p-4 rounded shadow">
                        {excelStudents.length <= 0 && <button
                            type="button"
                            onClick={addStudent}
                            className="cursor-pointer text-blue-600 underline hover:text-blue-800 transition duration-150"
                        >
                            + Add another student
                        </button>}

                        <div className="flex items-center gap-4">
                            <label
                                htmlFor="excel-upload"
                                className="cursor-pointer bg-blue-100 text-blue-700 font-medium px-4 py-2 rounded hover:bg-blue-200 transition"
                            >
                                📁 Choose Excel File
                            </label>
                            <input
                                id="excel-upload"
                                type="file"
                                accept=".xlsx, .xls"
                                onChange={(e) => {
                                    handleExcelUpload(e);
                                    e.target.value = ""; // allow same file re-selection
                                }}
                                className="hidden"
                            />
                            <span className="text-sm text-gray-600">{fileName || "No file selected"}</span>
                        </div>

                    </div>



                </div>

                <div className="flex gap-4 mt-6">
                    <button
                        className="bg-green-600 cursor-pointer flex items-center gap-2 text-white px-4 py-2 rounded hover:bg-green-700 transition" type="submit"
                        disabled={submitLoad}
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
                            "Submit"
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={fetchStudents}
                        className="bg-blue-600 cursor-pointer text-white px-4 py-2 rounded hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
                        disabled={loading}
                    >
                        {loading ? (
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
                            "View Existing Students"
                        )}
                    </button>

                </div>
            </form>

            {fetchedStudents.length > 0 && (
                <div className="mt-8 bg-gray-50 p-4 rounded border">
                    <h3 className="font-bold text-xl mb-3">Existing Students:({fetchedStudents.length})</h3>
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

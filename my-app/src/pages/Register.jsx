import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import API, { errorMessage } from "../api";
import { Spinner } from "../components";
import { endSession } from "../session";

const EMPTY = { name: "", rollNo: "" };
const isRollNo = (value) => /^\s*\d+\s*$/.test(value) && Number(value) > 0;

// What an uploaded file must look like.
const DEMO_ROWS = [["Roll No", "Name"], [1, "Example Student One"], [2, "Example Student Two"], [3, "Example Student Three"]];
const isDemoRow = (row) => DEMO_ROWS.some(([, name]) => name === row.name);

const downloadDemo = () => {
    const sheet = XLSX.utils.aoa_to_sheet(DEMO_ROWS);
    sheet["!cols"] = [{ wch: 10 }, { wch: 30 }];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Students");
    XLSX.writeFile(workbook, "demo-student-list.xlsx");
};

// Reads the first sheet: roll number in the first column, name in the second. The heading and the
// demo's example students are left out. Other rows without a roll number and a name are counted.
const readExcel = async (file) => {
    const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: ["rollNo", "name"], range: 0 });
    if (rows.length && !/\d/.test(rows[0].rollNo ?? "")) rows.shift(); // the heading
    const real = rows
        .map((row) => ({ rollNo: String(row.rollNo ?? ""), name: String(row.name ?? "").trim() }))
        .filter((row) => !isDemoRow(row));
    const list = real
        .filter((row) => isRollNo(row.rollNo) && row.name)
        .map((row) => ({ ...row, rollNo: Number(row.rollNo) }));
    return { list, skipped: real.length - list.length };
};

export default function Register() {
    const [year, setYear] = useState("");
    const [department, setDepartment] = useState("");
    const [division, setDivision] = useState("");
    const [students, setStudents] = useState([EMPTY]);
    const [existing, setExisting] = useState(null); // { of: "FY BSC_CS A", students: [...] }
    const [loading, setLoading] = useState(false);
    const [excel, setExcel] = useState(null); // { fileName, students }
    const [submitLoad, setSubmitLoad] = useState(false);
    const navigate = useNavigate();

    const chosenClass = `${year} ${department} ${division}`;
    // Only the list of the class chosen now, never the one looked at before.
    const shown = existing?.of === chosenClass ? existing.students : [];

    const classIsChosen = () => {
        const missing = [!year && "Year", !department && "Department", !division && "Division"].filter(Boolean);
        if (missing.length) toast.error(`Select required ${missing.join(", ")}`);
        return !missing.length;
    };

    const loadExisting = async () => {
        const { data } = await API.get("/template/students", { params: { year, department, division } });
        setExisting({ of: chosenClass, students: data.students });
    };

    const fetchStudents = async () => {
        if (!classIsChosen()) return;
        try {
            setLoading(true);
            await loadExisting();
            toast.success("Students loaded");
        } catch (err) {
            setExisting(null);
            toast.error(errorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleStudentChange = (index, field, value) => {
        setStudents(students.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
    };

    const handleExcelUpload = async (file) => {
        if (!file) return;
        try {
            const { list, skipped } = await readExcel(file);
            if (!list.length) {
                toast.error("No students found in this file. Compare it with the demo file.");
                return;
            }
            setExcel({ fileName: file.name, students: list });
            toast.success(`Loaded ${list.length} students from Excel.${skipped ? ` ${skipped} ${skipped === 1 ? "row" : "rows"} had no roll number or name.` : ""}`);
        } catch {
            toast.error("This file could not be read. Choose an Excel file.");
        }
    };

    const addStudent = () => setStudents([...students, EMPTY]);
    const removeStudent = (indexToRemove) => {
        if (students.length === 1) {
            toast.error("At least one student field is required.");
            return;
        }

        setStudents(students.filter((_, index) => index !== indexToRemove));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!classIsChosen()) return;

        const list = excel ? excel.students : students;
        if (list.some((s) => !s.name.trim() || !isRollNo(s.rollNo))) {
            return toast.error("Every student needs a name and a roll number (a whole number from 1).");
        }

        try {
            setSubmitLoad(true);
            const res = await API.post("/template/register", {
                year,
                department,
                division,
                students: list.map((s) => ({ name: s.name.trim(), rollNo: Number(s.rollNo) })),
            });
            toast.success(res.data.message);
            if (excel) setExcel(null);
            else setStudents([EMPTY]);
            if (shown.length) await loadExisting().catch(() => setExisting(null)); // show the new students too
        } catch (err) {
            const duplicates = err.response?.data?.duplicates;
            toast.error(duplicates
                ? `${err.response.data.message}: ${duplicates.map((d) => d.rollNo).join(", ")}`
                : errorMessage(err));
        } finally {
            setSubmitLoad(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto bg-white shadow-md rounded-lg mt-8">
            <div className="flex items-center gap-4 mb-6">
                <h2 className="text-3xl font-bold text-gray-800 mr-auto">Student Registration</h2>
                <button
                    onClick={() => navigate("/registerteacher")}
                    className="bg-indigo-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-indigo-700 transition"
                >
                    Register Teacher
                </button>
                <button onClick={endSession} className="text-gray-600 underline cursor-pointer">Log out</button>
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
                    {!excel && students.map((s, idx) => (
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
                        {!excel && <button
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
                                    handleExcelUpload(e.target.files[0]);
                                    e.target.value = ""; // allow same file re-selection
                                }}
                                className="hidden"
                            />
                            <span className="text-sm text-gray-600">
                                {excel ? `${excel.fileName}, ${excel.students.length} students` : "No file selected"}
                            </span>
                            {excel && (
                                <button type="button" onClick={() => setExcel(null)} className="text-red-700 underline cursor-pointer">
                                    Remove file
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="p-4 rounded border border-blue-200 bg-blue-50 text-sm text-gray-700">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <h3 className="font-bold text-base">What the Excel file should look like</h3>
                            <button
                                type="button"
                                onClick={downloadDemo}
                                className="cursor-pointer bg-blue-600 text-white font-medium px-3 py-1.5 rounded hover:bg-blue-700 transition"
                            >
                                Download demo file
                            </button>
                        </div>
                        <table className="w-full max-w-md bg-white border border-gray-300 text-left">
                            <tbody>
                                {DEMO_ROWS.map(([rollNo, name], i) => (
                                    <tr key={rollNo} className={i ? "" : "bg-gray-100 font-bold"}>
                                        <td className="border border-gray-300 px-3 py-1 w-24">{rollNo}</td>
                                        <td className="border border-gray-300 px-3 py-1">{name}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <p className="mt-3">
                            Put the roll number in the first column and the name in the second, one student per row.
                            Replace the example students with your own. Year, department and division are chosen above.
                        </p>
                    </div>
                </div>

                <div className="flex gap-4 mt-6">
                    <button
                        className="bg-green-600 cursor-pointer flex items-center gap-2 text-white px-4 py-2 rounded hover:bg-green-700 transition" type="submit"
                        disabled={submitLoad}
                    >
                        {submitLoad ? (
                            <>
                                <Spinner />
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
                                <Spinner />
                                Loading...
                            </>
                        ) : (
                            "View Existing Students"
                        )}
                    </button>

                </div>
            </form>

            {shown.length > 0 && (
                <div className="mt-8 bg-gray-50 p-4 rounded border">
                    <h3 className="font-bold text-xl mb-3">Existing Students: ({shown.length})</h3>
                    <ul className="list-disc pl-5 space-y-1 text-gray-700">
                        {shown.map((stu) => (
                            <li key={stu.rollNo}>
                                <span className="font-semibold">{stu.rollNo}</span> - {stu.name}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

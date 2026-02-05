import React, { useState, useEffect } from "react";
import InputField from "../components/InputField";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL; // e.g. https://your-backend-url/api

const BulkMail = () => {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [userMail, setUserMail] = useState("");
  const [userPass, setUserPass] = useState("");
  const [emails, setEmails] = useState([]);
  const [status, setStatus] = useState(null);
  const [files, setFiles] = useState([]);
  const [jsonFile, setJsonFile] = useState(null);

  // Load cached data from localStorage
  useEffect(() => {
    setSubject(localStorage.getItem("subject") || "");
    setMessage(localStorage.getItem("message") || "");
    setUserPass(localStorage.getItem("userPass") || "");
    setUserMail(localStorage.getItem("userMail") || "");
  }, []);

  const handleJsonUpload = (e) => {
    const file = e.target.files[0];
    setJsonFile(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (Array.isArray(data)) {
          setEmails(data);
        } else {
          alert("Invalid JSON format! Must be an array of emails.");
        }
      } catch (err) {
        alert("Failed to parse JSON: " + err.message);
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("Sending...");

    // Save form fields
    localStorage.setItem("subject", subject);
    localStorage.setItem("message", message);
    localStorage.setItem("userMail", userMail);
    localStorage.setItem("userPass", userPass);

    const formData = new FormData();
    formData.append("subject", subject);
    formData.append("message", message);
    formData.append("userMail", userMail);
    formData.append("userPass", userPass);

    // Append emails
    emails.forEach((email) => formData.append("emails", email.trim()));

    // Append files
    files.forEach((file) => formData.append("documents", file));

    try {
      const res = await axios.post(`${API_URL}/mail/send`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setStatus(`✅ ${res.data.message || "Emails sent successfully!"}`);
    } catch (err) {
      setStatus(`❌ Error: ${err.response?.data?.error || err.message}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-4 text-center">Bulk Mail Sender</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Your Email"
          value={userMail}
          onChange={(e)=>setUserMail(e.target.value)}
          placeholder="Enter Email"
        />
        <InputField
          label="Password"
          value={userPass}
          onChange={(e)=>setUserPass(e.target.value)}
          placeholder="Enter Password"
        />
        <InputField
          label="Subject"
          value={subject}
          onChange={(e)=>setSubject(e.target.value)}
          placeholder="Write subject..."
        />
        <InputField
          label="Message"
          value={message}
          onChangeText={(v)=>{setMessage(v); console.log(v)}}
          multiline
          placeholder="Write your email..."
        />

        <div>
          <label className="block font-semibold">Upload JSON of Emails</label>
          <input
            type="file"
            accept=".json"
            onChange={handleJsonUpload}
            className="w-full"
          />
          {emails.length > 0 && (
            <p className="mt-2 text-sm text-gray-700">{emails.length} emails loaded from JSON</p>
          )}
        </div>

        <div>
          <label className="block font-semibold">Attach Documents</label>
          <input
            type="file"
            multiple
            onChange={(e) => setFiles([...e.target.files])}
            className="w-full"
          />
          {files.length > 0 && (
            <ul className="mt-2 list-disc list-inside text-sm text-gray-700">
              {files.map((file, idx) => (
                <li key={idx}>{file.name}</li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          Send Bulk Mail
        </button>
      </form>
      {status && <p className="mt-4 text-center font-medium">{status}</p>}
    </div>
  );
};

export default BulkMail;

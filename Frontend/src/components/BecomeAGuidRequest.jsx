import { AuthContext } from "@/contextAPi/AuthContext";
import React, { useContext, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { API } from "../../API";

export default function BecomeAGuidRequest() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);

  const handleFileChange = (e) => {
    setDocuments(e.target.files);
  };

  const handleButton = async () => {
    if (documents.length === 0) {
      toast.error("Please upload at least one document.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < documents.length; i++) {
        formData.append("userDocuments", documents[i]);
      }

      const response = await API.post(
        "/users/guide-request",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        toast.success(response?.data?.message);
        navigate("/");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "An error occurred while submitting your request."
      );
      console.error("Error submitting request:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="mb-4">
        <label htmlFor="documents" className="block text-sm font-medium text-gray-700 mb-2">
          Upload Documents (required)
        </label>
        <input
          type="file"
          id="documents"
          multiple
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        <p className="text-xs text-gray-500 mt-1">Upload up to 3 documents (e.g., ID, certificates)</p>
      </div>

      <button
        className="w-2/3 py-2 px-4 rounded-lg text-white font-semibold transition-all
          disabled:cursor-not-allowed disabled:bg-gray-400
          bg-yellow-500 hover:bg-yellow-600"
        onClick={handleButton}
        disabled={loading}
      >
        {loading ? "Submitting..." : "Request Guide Approval"}
      </button>
    </div>
  );
}

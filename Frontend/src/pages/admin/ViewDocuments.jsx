import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { API } from "../../../API";
import { Card } from "@/components/ui/card";

const ViewDocuments = () => {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("userId");
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) {
      setError("No user ID provided");
      setLoading(false);
      return;
    }

    const fetchUserDocuments = async () => {
      try {
        const response = await API.get(`/users/profile/${userId}`);
        if (response?.data?.success) {
          const user = response.data;
          if (user.documents && user.documents.length > 0) {
            setDocuments(user.documents);
          } else {
            setError("No documents found for this user");
          }
        } else {
          setError("Failed to fetch user documents");
        }
      } catch (err) {
        setError("Error fetching documents");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDocuments();
  }, [userId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-lg font-medium text-gray-700">Loading documents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-lg font-medium text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-32 gap-6 p-6 border border-gray-300 rounded-3xl">
      {documents.map((doc, index) => (
        <div key={index} className="bg-white rounded-lg shadow-lg overflow-hidden p-2 border border-gray-200">
          <Card>
            <img
              src={`${import.meta.env.VITE_BACKEND_URL}/uploads/${doc}`}
              alt={`Document ${index + 1}`}
              className="w-full h-64 object-cover rounded-lg"
            />
            <div className="p-4">
              <h3 className="text-lg font-semibold">Document {index + 1}</h3>
              <p className="text-gray-600 mt-2">Uploaded document</p>
            </div>
          </Card>
        </div>
      ))}
    </div>
  );
};

export default ViewDocuments;

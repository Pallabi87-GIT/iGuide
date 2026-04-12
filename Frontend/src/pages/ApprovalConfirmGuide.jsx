import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { API } from "../../API"; // Adjust the import path if needed
import ApproveGuideRequest from "@/components/ApproveGuideRequest";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NavLink } from "react-router-dom";

export const ApprovalConfirmGuide = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await API.get("/users/get-guide-verification", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response?.status === 200) {
          setUsers(response?.data?.user || []);
        } else {
          toast.error("Failed to fetch guide requests.");
        }
      } catch (error) {
        toast.error("Error fetching guide requests!");
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (loading) {
    return (
      <div className="w-full mx-auto p-4 text-center">
        <p className="text-lg font-medium text-gray-700">Loading guide requests...</p>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Guide Verification Requests</h1>
      {users.length === 0 ? (
        <Card className="bg-white shadow-lg rounded-lg p-6">
          <CardContent>
            <p className="text-center text-gray-500 text-lg">No pending requests</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user, index) => (
            <Card key={user._id} className="bg-white shadow-lg rounded-lg overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">{user.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p><strong>Email:</strong> {user.email}</p>
                  <p><strong>Phone:</strong> {user.contact || "N/A"}</p>
                  <p><strong>Address:</strong> {user.address || "N/A"}</p>
                  <p><strong>Languages:</strong> {user.language?.join(", ") || "N/A"}</p>
                  <p><strong>Hourly Rate:</strong> {user.perHourRate ? `$${user.perHourRate}` : "N/A"}</p>
                  <p><strong>About:</strong> {user.about || "No description provided"}</p>
                  <div>
                    <strong>Documents:</strong>
                    {user.documents && user.documents.length > 0 ? (
                      <div className="mt-2">
                        <NavLink
                          to={`/view-documents?userId=${user._id}`}
                          className="text-blue-500 underline"
                        >
                          View {user.documents.length} Document(s)
                        </NavLink>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {user.documents.slice(0, 2).map((doc, idx) => (
                            <img
                              key={idx}
                              src={`${import.meta.env.VITE_BACKEND_URL}/uploads/${doc}`}
                              alt={`Document ${idx + 1}`}
                              className="w-full h-20 object-cover rounded border"
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span className="text-red-500">No documents uploaded</span>
                    )}
                  </div>
                </div>
                <div className="mt-4">
                  <ApproveGuideRequest userId={user._id} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

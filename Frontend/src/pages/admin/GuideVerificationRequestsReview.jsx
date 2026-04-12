import { useState, useEffect } from "react";
// import AdminLayout from "./AdminLayout";
import Dashboard from "./Dashboard";
import { API } from "../../../API.js";

export const GuideVerificationRequestReview = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGuideRequests = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await API.get("/users/get-guide-verification", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.data.success) {
          setUsers(response.data.user);
        }
      } catch (error) {
        console.error("Error fetching guide requests: ", error);
        if (error.response?.status === 401) {
          alert("Unauthorized access. Please login as admin.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchGuideRequests();
  }, []);

  const grantGuideRole = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await API.put(
        `/users/approve-guide-request/${userId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.success) {
        setUsers((prevUsers) =>
          prevUsers.filter((user) => user._id !== userId)
        );
        alert("Guide approved successfully!");
      }
    } catch (error) {
      console.error("Error approving guide: ", error);
      alert("Failed to approve guide request");
    }
  };

  const holdGuideRole = async (userId) => {
    if (window.confirm("Do you really want to put this user on hold?")) {
      try {
        const token = localStorage.getItem("token");
        const response = await API.put(
          `/users/revoke-guide-permission/${userId}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (response.data.success) {
          setUsers((prevUsers) =>
            prevUsers.filter((user) => user._id !== userId)
          );
          alert("Guide permission revoked!");
        }
      } catch (error) {
        console.error("Error revoking guide permission: ", error);
        alert("Failed to revoke guide permission");
      }
    }
  };

  // ✅ Wrap your JSX in return
  return (
    <div>
      {/* <AdminLayout> */}
      <section className="flex flex-wrap bg-white shadow-lg rounded-lg w-1/3">
        <h2 className="text-2xl font-semibold mb-6 text-gray-800">
          Guide Verification Requests
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse bg-gray-50 rounded-lg shadow-md">
            <thead>
              <tr className="bg-gray-300 text-white">
                <th className="px-6 py-3 text-gray-800 text-left font-medium">#</th>
                <th className="px-6 py-3 text-gray-800 text-left font-medium">Name</th>
                <th className="px-6 py-3 text-gray-800 text-left font-medium">Documents</th>
                <th className="px-6 py-3 text-gray-800 text-left font-medium">Email</th>
                <th className="px-6 py-3 text-gray-800 text-left font-medium">Role</th>
                <th className="px-6 py-3 text-gray-800 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-gray-500">
                    Loading guide requests...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-gray-500">
                    No guide requests found
                  </td>
                </tr>
              ) : (
                users.map((user, index) => (
                  <tr key={user._id} className="border-b hover:bg-gray-100">
                    <td className="px-6 py-4">{index + 1}</td>
                    <td className="px-6 py-4 text-gray-700">{user.name}</td>
                    <td className="px-6 py-4">
                      {user.documents && user.documents.length > 0 ? (
                        <div className="space-y-1">
                          {user.documents.map((doc, docIndex) => (
                            <a
                              key={docIndex}
                              href={`${import.meta.env.VITE_BACKEND_URL}/uploads/${doc}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-500 hover:text-blue-700 underline block"
                            >
                              Document {docIndex + 1}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-500">No documents</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-700">{user.email}</td>
                    <td className="px-6 py-4 text-gray-700">{user.role || "normal"}</td>
                    <td className="px-6 py-4">
                      <button
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 mr-2"
                        onClick={() => grantGuideRole(user._id)}
                      >
                        Grant
                      </button>
                      <button
                        className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        onClick={() => holdGuideRole(user._id)}
                      >
                        Hold
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
      {/* </AdminLayout> */}
    </div>
  );
};
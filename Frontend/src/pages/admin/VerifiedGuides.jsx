import { useState, useEffect, useContext } from "react";
import AdminLayout from "./AdminLayout";
import { API } from "../../../API";
import { toast } from "react-toastify";
import { AuthContext } from "@/contextAPi/AuthContext";

const VerifiedGuides = () => {
  const { token } = useContext(AuthContext);
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGuides = async () => {
      try {
        const response = await API.get("/users/get-verified-guides", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response?.status === 200) {
          setGuides(response?.data?.verifiedGuides || []);
        } else {
          toast.error("Failed to fetch verified guides.");
        }
      } catch (error) {
        toast.error("Error fetching verified guides!");
        console.error("Error fetching guides:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchGuides();
  }, [token]);

  const handleCancelGuide = async (guideId) => {
    if (!window.confirm("Are you sure you want to cancel this verified guide?")) {
      return;
    }

    try {
      const response = await API.put(
        `/users/revoke-guide-permission/${guideId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response?.status === 200) {
        toast.success("Guide cancelled successfully!");
        setGuides(guides.filter((guide) => guide._id !== guideId));
      } else {
        toast.error("Failed to cancel guide.");
      }
    } catch (error) {
      toast.error("Error cancelling guide!");
      console.error("Error:", error);
    }
  };

  const handleDeleteUser = async (guideId) => {
    if (!window.confirm("Are you sure you want to permanently delete this user? This action cannot be undone!")) {
      return;
    }

    try {
      const response = await API.delete(`/users/delete-user/${guideId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response?.status === 200) {
        toast.success("User deleted successfully!");
        // Remove from the list
        setGuides(guides.filter(guide => guide._id !== guideId));
      } else {
        toast.error("Failed to delete user.");
      }
    } catch (error) {
      toast.error("Error deleting user!");
      console.error("Error:", error);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-6 bg-white shadow-lg rounded-lg w-full text-center">
          <p className="text-lg font-medium text-gray-700">Loading verified guides...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6 bg-white shadow-lg rounded-lg w-full">
        <h2 className="text-2xl font-semibold mb-4">Verified Guides</h2>
        {guides.length === 0 ? (
          <p className="text-center text-gray-500">No verified guides found.</p>
        ) : (
          <table className="min-w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gray-200">
                <th className="px-4 py-2 text-left font-semibold text-gray-600">#</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-600">Name</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-600">Email</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-600">Hourly Rate</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-600">Status</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {guides.map((guide, index) => {
                const isActive = guide.role === "guide" && guide.verified;
                return (
                  <tr key={guide._id} className="border-b">
                    <td className="px-4 py-2">{index + 1}</td>
                    <td className="px-4 py-2">{guide.name}</td>
                    <td className="px-4 py-2">{guide.email}</td>
                    <td className="px-4 py-2">{guide.perHourRate ? `$${guide.perHourRate}` : "N/A"}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                          isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}
                      >
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-2 space-x-2">
                      <button
                        className="bg-orange-500 text-white px-3 py-1 rounded hover:bg-orange-600 text-sm"
                        onClick={() => handleCancelGuide(guide._id)}
                      >
                        Cancel Guide
                      </button>
                      <button
                        className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600 text-sm"
                        onClick={() => handleDeleteUser(guide._id)}
                      >
                        Delete User
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
};

export default VerifiedGuides;

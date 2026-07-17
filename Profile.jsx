import { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Defaultimage from "../assets/images/defaultimage.jpg";
import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import moment from "moment";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    profilePic: null,
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const token = localStorage.getItem("token");
        if (!user) {
          setError("Unauthorized access. Please log in.");
          setLoading(false);
          return;
        }
        const response = await axios.get(
          "http://localhost:5000/api/users/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setUser(response.data);
        setFormData({
          name: response.data.name || "",
          phone: response.data.phone || "",
          address: response.data.address || "",
          profilePic: response.data.profilePic || null,
        });
      } catch (err) {
        setError(
          "Failed to fetch profile. " +
            (err.response?.data?.error || err.message)
        );
      } finally {
        setLoading(false);
      }
    };

    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          toast.error("You must be logged in to view orders.");
          return;
        }

        const response = await axios.get(
          "http://localhost:5000/api/users/orders",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.success) {
          setOrders(response.data.orders);
        } else {
          toast.error(response.data.message || "Failed to fetch orders.");
        }
      } catch (err) {
        console.error("Fetch Orders Error:", err);
        toast.error("Something went wrong while loading orders.");
      }
    };

    const fetchWishlist = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          toast.error("No authentication token found. Please log in.");
          return;
        }

        const response = await axios.get(
          "http://localhost:5000/api/users/wishlist",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data?.success && Array.isArray(response.data.wishlist)) {
          setWishlist(response.data.wishlist);
        } else {
          toast.error("Unexpected response format. Failed to load wishlist.");
        }
      } catch (error) {
        console.error("Error fetching wishlist:", error);
        toast.error(
          error.response?.data?.message || "Failed to load wishlist."
        );
      }
    };

    fetchUserProfile();
    fetchOrders();
    fetchWishlist();
  }, []);

  const refreshOrders = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:5000/api/users/orders",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (err) {
      console.error("Refresh Orders Error:", err);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `http://localhost:5000/api/orders/${orderId}/cancel`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success(response.data.message || "Order canceled successfully.");
      await refreshOrders();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to cancel the order right now."
      );
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFormData({ ...formData, profilePic: e.target.files[0] });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (key !== "profilePic" || value instanceof File) {
          formDataToSend.append(key, value);
        }
      });
      await axios.put(
        "http://localhost:5000/api/users/editprofile",
        formDataToSend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      toast.success("Profile updated successfully!");
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    } catch (err) {
      setError("Update failed. " + (err.response?.data?.error || err.message));
      toast.error("Profile update failed!");
    }
  };

  return (
    <>
      <Navbar />
      <div className="container py-5">
        <ToastContainer />
        {loading ? (
          <div className="text-center text-light">Loading profile...</div>
        ) : error ? (
          <div className="text-center text-danger">{error}</div>
        ) : (
          <div className="row g-4">
            <div className="col-md-4">
              <div className="funky-surface-card text-center p-4 h-100">
                <img
                  src={
                    formData.profilePic instanceof File
                      ? URL.createObjectURL(formData.profilePic)
                      : user?.profilePic
                      ? `http://localhost:5000/uploads/${user.profilePic}`
                      : Defaultimage
                  }
                  alt="Profile"
                  className="profile-img"
                />
                {editing ? (
                  <input
                    type="file"
                    className="form-control mt-3 funky-input"
                    onChange={handleFileChange}
                  />
                ) : (
                  <>
                    <h4 className="mt-3 funky-detail-title">{user?.name}</h4>
                    <p className="funky-body-copy">{user?.email}</p>
                    <button
                      className="btn funky-primary-btn btn-sm mt-2"
                      onClick={() => setEditing(true)}
                    >
                      Edit Profile
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="col-md-8">
              <div className="funky-surface-card p-4">
                <h5 className="funky-detail-section">Profile Details</h5>
                <hr />
                {editing ? (
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label funky-label">Full Name</label>
                      <input
                        type="text"
                        className="form-control funky-input"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label funky-label">Phone</label>
                      <input
                        type="text"
                        className="form-control funky-input"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label funky-label">Address</label>
                      <input
                        type="text"
                        className="form-control funky-input"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                      />
                    </div>
                    <button type="submit" className="btn funky-primary-btn me-2">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      className="btn funky-outline-btn"
                      onClick={() => setEditing(false)}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="row">
                    <div className="col-md-6">
                      <p className="funky-body-copy">
                        <strong>Full Name:</strong> {user?.name}
                      </p>
                      <p className="funky-body-copy">
                        <strong>Email:</strong> {user?.email}
                      </p>
                      <p className="funky-body-copy">
                        <strong>Phone:</strong> {user?.phone || "Not Provided"}
                      </p>
                    </div>
                    <div className="col-md-6">
                      <p className="funky-body-copy">
                        <strong>Address:</strong> {user?.address || "Not Provided"}
                      </p>
                      <p className="funky-body-copy">
                        <strong>Member Since:</strong> Jan 2023
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="funky-surface-card p-4 mt-4">
                <h5 className="funky-detail-section">Order History</h5>
                <hr />
                {orders.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table align-middle funky-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Status</th>
                          <th>Date</th>
                          <th>Payment</th>
                          <th>Total</th>
                          <th>Invoice</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order._id}>
                            <td>#{order._id.slice(-6)}</td>
                            <td>
                              <span className="funky-rating-badge">{order.status}</span>
                            </td>
                            <td>
                              {moment(order.createdAt).format("DD MMM YYYY, h:mm A")}
                            </td>
                            <td>{order.paymentMethod}</td>
                            <td>Rs. {order.totalAmount.toFixed(2)}</td>
                            <td>
                              <Link
                                to={`/orderbill/${order._id}`}
                                className="btn btn-sm funky-primary-btn"
                              >
                                View Invoice
                              </Link>
                            </td>
                            <td>
                              {order.status === "Pending" ? (
                                <button
                                  type="button"
                                  className="btn btn-sm funky-outline-btn"
                                  onClick={() => handleCancelOrder(order._id)}
                                >
                                  Cancel Order
                                </button>
                              ) : (
                                <span className="funky-body-copy">No action</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="funky-body-copy">No orders found.</p>
                )}
              </div>

              <div className="funky-surface-card p-4 mt-4">
                <h5 className="funky-detail-section mb-2">Saved Items</h5>
                <hr />
                <ul className="list-group list-group-flush">
                  {wishlist.length > 0 ? (
                    wishlist.map((item) => (
                      <li
                        key={item._id}
                        className="list-group-item d-flex align-items-center funky-list-item"
                      >
                        <img
                          src={`http://localhost:5000/uploads/${item.images?.[0]}`}
                          alt={item.name}
                          className="me-3 rounded"
                          style={{
                            width: "56px",
                            height: "56px",
                            objectFit: "cover",
                          }}
                        />
                        <span>{item.name}</span>
                        <span className="ms-auto funky-price-tag">
                          Rs. {item.price}
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="list-group-item funky-list-item text-center">
                      No saved items found.
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}

export default Profile;

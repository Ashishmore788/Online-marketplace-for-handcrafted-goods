import React, { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import defaultimg from "../assets/images/defaultimage.jpg";
import {
  Form,
  Card,
  Button,
  Table,
  Spinner,
  Alert,
  Container,
  Row,
  Col,
  ToggleButton,
  ButtonGroup,
  Navbar,
  Nav,
} from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { FaTachometerAlt, FaUsers, FaUser, FaSignOutAlt } from "react-icons/fa";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [monthlySales, setMonthlySales] = useState([]);
  const [dailySales, setDailySales] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState(null);
  const [salesType, setSalesType] = useState("monthly");
  const [adminData, setAdminData] = useState({
    name: "",
    email: "",
    profilePic: "",
    role: "",
    status: "",
    permissions: [],
    createdAt: "",
    updatedAt: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [activeSection, setActiveSection] = useState("dashboard");

  const filteredUsers = users.filter(
    (user) =>
      (searchTerm === "" ||
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (roleFilter === "" || user.role === roleFilter) &&
      (statusFilter === "" || user.status === statusFilter)
  );

  useEffect(() => {
    fetchDashboardStats();
    fetchUsers();
    fetchSalesData();
  }, []);

  useEffect(() => {
    const fetchAdminProfile = async () => {
      const token = localStorage.getItem("token");
      try {
        const { data } = await axios.get(
          "http://localhost:5000/api/admin/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setAdminData({
          name: data.name,
          email: data.email,
          profilePic: data.profilePic,
          role: data.role,
          status: data.status,
          permissions: data.permissions,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        });
      } catch (error) {
        toast.error("Failed to fetch profile");
      }
    };
    fetchAdminProfile();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(
        "http://localhost:5000/api/admin/dashboard/stats",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setStats(data);
    } catch (error) {
      setError("Failed to load dashboard stats");
    } finally {
      setLoadingStats(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();
    window.location.href = "/login";
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get("http://localhost:5000/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(data);
    } catch (error) {
      setError("Failed to load users");
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchSalesData = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(
        "http://localhost:5000/api/admin/dashboard/sales",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMonthlySales(data.monthlySales || []);
      setDailySales(data.dailySales || []);
    } catch (error) {
      setError("Failed to load sales data");
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      const token = localStorage.getItem("token");
      const newStatus = currentStatus === "active" ? "banned" : "active";
      await axios.put(
        `http://localhost:5000/api/admin/users/${userId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(
        `User ${newStatus === "active" ? "unbanned" : "banned"} successfully`
      );

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === userId ? { ...user, status: newStatus } : user
        )
      );
    } catch (error) {
      toast.error("Failed to update user status");
    }
  };

  return (
    <div className="funky-dashboard-shell">
      <Container fluid className="px-0">
        <Navbar expand="lg" className="shadow-sm sticky-top px-3 funky-dash-topbar">
          <Navbar.Brand className="fw-bold text-white">
            Admin Command
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="navbar-nav" className="border-0" />
          <Navbar.Collapse id="navbar-nav">
            <Nav className="ms-auto align-items-center">
              <Nav.Link onClick={() => setActiveSection("dashboard")} className="text-light d-flex align-items-center">
                <FaTachometerAlt className="me-2" /> Dashboard
              </Nav.Link>
              <Nav.Link onClick={() => setActiveSection("user-management")} className="text-light d-flex align-items-center">
                <FaUsers className="me-2" /> User Management
              </Nav.Link>
              <Nav.Link onClick={() => setActiveSection("admin-profile")} className="text-light d-flex align-items-center">
                <FaUser className="me-2" /> Profile
              </Nav.Link>
              <Button className="ms-3 d-flex align-items-center funky-primary-btn border-0" onClick={handleLogout}>
                <FaSignOutAlt className="me-2" /> Logout
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Navbar>

        <Row className="m-0">
          <Col md={12} className="p-4">
            <ToastContainer position="top-right" autoClose={3000} />
            {error && <Alert variant="danger">{error}</Alert>}

            {activeSection === "dashboard" && (
              <>
                <div className="funky-section-heading text-center mx-auto mb-5">
                  <span className="funky-kicker">Control Center</span>
                  <h2>Admin dashboard</h2>
                  <p>System-wide visibility with a cleaner, bolder control room.</p>
                </div>
                <Row>
                  {loadingStats ? (
                    <Spinner animation="border" className="m-auto text-light" />
                  ) : (
                    stats &&
                    [
                      { label: "Total Users", value: stats.totalUsers },
                      { label: "Total Sellers", value: stats.totalSellers },
                      { label: "Total Orders", value: stats.totalOrders },
                      { label: "Total Sales", value: stats.totalSales },
                    ].map((item) => (
                      <Col lg={3} md={6} sm={12} key={item.label} className="mb-4">
                        <Card className="funky-surface-card text-center p-3 rounded-4 border-0 h-100">
                          <h5 className="mb-2 text-light">{item.label}</h5>
                          <p className="fs-4 funky-price-tag fw-bold">{item.value}</p>
                        </Card>
                      </Col>
                    ))
                  )}
                </Row>

                <div className="funky-surface-card p-4 mt-4">
                  <h4 className="text-light mb-3">Sales Performance</h4>
                  <ButtonGroup className="mb-3">
                    <ToggleButton
                      type="radio"
                      className={`border-0 ${salesType === "monthly" ? "funky-primary-btn" : "funky-outline-btn"}`}
                      checked={salesType === "monthly"}
                      onClick={() => setSalesType("monthly")}
                    >
                      Monthly Sales
                    </ToggleButton>
                    <ToggleButton
                      type="radio"
                      className={`border-0 ${salesType === "daily" ? "funky-primary-btn" : "funky-outline-btn"}`}
                      checked={salesType === "daily"}
                      onClick={() => setSalesType("daily")}
                    >
                      Daily Sales
                    </ToggleButton>
                  </ButtonGroup>

                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={salesType === "monthly" ? monthlySales : dailySales}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="_id" stroke="#f8f7ff" />
                      <YAxis stroke="#f8f7ff" />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="totalSales" stroke="#44f5ff" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            {activeSection === "user-management" && (
              <div className="funky-surface-card p-4">
                <h4 className="mb-4 text-light">User Management</h4>
                <Row className="mb-3">
                  <Col md={4}>
                    <Form.Control
                      type="text"
                      className="funky-input"
                      placeholder="Search by name or email"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </Col>
                  <Col md={4}>
                    <Form.Select className="funky-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                      <option value="">All Roles</option>
                      <option value="admin">Admin</option>
                      <option value="seller">Seller</option>
                      <option value="user">User</option>
                    </Form.Select>
                  </Col>
                  <Col md={4}>
                    <Form.Select className="funky-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option value="">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="banned">Banned</option>
                    </Form.Select>
                  </Col>
                </Row>

                {loadingUsers ? (
                  <Spinner animation="border" className="m-auto text-light" />
                ) : (
                  <Table responsive className="funky-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                          <tr key={user._id}>
                            <td>{user.name || "N/A"}</td>
                            <td>{user.email || "N/A"}</td>
                            <td>{user.role}</td>
                            <td>{user.status}</td>
                            <td>
                              <Button
                                className={`border-0 ${user.status === "active" ? "btn-danger" : "funky-primary-btn"}`}
                                size="sm"
                                onClick={() => toggleUserStatus(user._id, user.status)}
                              >
                                {user.status === "active" ? "Ban" : "Unban"}
                              </Button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-center text-muted">
                            No users found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                )}
              </div>
            )}

            {activeSection === "admin-profile" && (
              <Card className="funky-surface-card p-4 border-0">
                <Card.Body className="text-center">
                  <img
                    src={adminData.profilePic || defaultimg}
                    alt="Profile"
                    className="rounded-circle mb-3"
                    width="100"
                    height="100"
                  />
                  <h4 className="text-light">{adminData.name}</h4>
                  <p className="funky-body-copy">{adminData.email}</p>
                  <p className="funky-body-copy"><strong>Role:</strong> {adminData.role}</p>
                  <p className="funky-body-copy"><strong>Status:</strong> {adminData.status}</p>
                  <p className="funky-body-copy"><strong>Permissions:</strong> {adminData.permissions.join(", ")}</p>
                  <p className="funky-body-copy"><strong>Created At:</strong> {new Date(adminData.createdAt).toLocaleString()}</p>
                  <p className="funky-body-copy"><strong>Updated At:</strong> {new Date(adminData.updatedAt).toLocaleString()}</p>
                  <Button className="funky-primary-btn border-0" onClick={handleLogout}>
                    Logout
                  </Button>
                </Card.Body>
              </Card>
            )}
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default AdminDashboard;

import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Spinner, Alert } from "react-bootstrap";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { getUsers } from "../services/api";

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getUsers();
        setUsers(data);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch users");
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Process data for charts
  const processUserData = () => {
    if (!users.length) return {};

    // Total users
    const totalUsers = users.length;

    // Users created per day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyCounts = {};
    users.forEach((user) => {
      const date = new Date(user.createdAt).toLocaleDateString();
      if (new Date(user.createdAt) >= thirtyDaysAgo) {
        dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      }
    });

    const usersPerDay = Object.keys(dailyCounts).map((date) => ({
      date,
      count: dailyCounts[date],
    }));

    // Avatar distribution
    const withAvatar = users.filter(
      (user) => user.avatar && user.avatar !== ""
    ).length;
    const withoutAvatar = totalUsers - withAvatar;
    const avatarData = [
      { name: "With Avatar", value: withAvatar },
      { name: "Without Avatar", value: withoutAvatar },
    ];

    // Signup time distribution
    const hourCounts = Array(24).fill(0);
    users.forEach((user) => {
      const hour = new Date(user.createdAt).getHours();
      hourCounts[hour]++;
    });

    const timeData = hourCounts.map((count, hour) => ({
      hour: `${hour}:00`,
      count,
    }));

    // Recently joined users (top 5)
    const recentUsers = [...users]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    return {
      totalUsers,
      usersPerDay,
      avatarData,
      timeData,
      recentUsers,
    };
  };

  const { totalUsers, usersPerDay, avatarData, timeData, recentUsers } =
    processUserData();

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  if (loading)
    return (
      <Container
        className="d-flex justify-content-center align-items-center"
        style={{ height: "50vh" }}
      >
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );

  if (error)
    return (
      <Container>
        <Alert variant="danger">{error}</Alert>
      </Container>
    );

  return (
    <Container>
      <h1 className="my-4">User Dashboard</h1>

      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center bg-primary text-white">
            <Card.Body>
              <Card.Title>Total Users</Card.Title>
              <Card.Text className="display-4">{totalUsers}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6} className="mb-3">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Users Created Per Day (Last 30 Days)</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={usersPerDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} className="mb-3">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Avatar Distribution</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={avatarData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {avatarData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} className="mb-3">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Signup Time Distribution</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={timeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Recently Joined Users</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                {recentUsers.map((user) => (
                  <Col md={4} key={user.id} className="mb-3">
                    <Card>
                      <Card.Body className="d-flex align-items-center">
                        <img
                          src={user.avatar || "https://via.placeholder.com/50"}
                          alt={user.name || "User"}
                          className="rounded-circle me-3"
                          width="50"
                          height="50"
                        />
                        <div>
                          <h6 className="mb-0">{user.name || "No Name"}</h6>
                          <small className="text-muted">
                            {user.createdAt
                              ? new Date(user.createdAt).toLocaleDateString()
                              : "Unknown"}
                          </small>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;

import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Form,
  InputGroup,
  Spinner,
  Alert,
  Modal,
  Pagination,
  Badge,
} from "react-bootstrap";
import { getUsers, deleteUser } from "../services/api";
import UserDetail from "./UserDetail";
import CreateEditUser from "./CreateEditUser";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "ascending",
    type: null, // 'name' or 'date'
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const usersPerPage = 10;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
      setFilteredUsers(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch users");
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    if (term === "") {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter((user) => {
        // Safely handle cases where name or email might be missing or null
        const userName = user.name || "";
        const userEmail = user.email || "";

        return (
          userName.toLowerCase().includes(term) ||
          userEmail.toLowerCase().includes(term)
        );
      });
      setFilteredUsers(filtered);
    }
    setCurrentPage(1);
  };

  const handleSort = (key, type) => {
    let direction = "ascending";

    // If we're already sorting by this key, toggle the direction
    if (sortConfig.key === key) {
      direction =
        sortConfig.direction === "ascending" ? "descending" : "ascending";
    }

    setSortConfig({ key, direction, type });

    const sortedUsers = [...filteredUsers].sort((a, b) => {
      // Handle cases where the property might be missing or null
      let aValue = a[key] || "";
      let bValue = b[key] || "";

      // For date sorting, convert to timestamps
      if (type === "date") {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else {
        // For name sorting, convert to lowercase for case-insensitive comparison
        aValue = aValue.toString().toLowerCase();
        bValue = bValue.toString().toLowerCase();
      }

      if (aValue < bValue) {
        return direction === "ascending" ? -1 : 1;
      }
      if (aValue > bValue) {
        return direction === "ascending" ? 1 : -1;
      }
      return 0;
    });

    setFilteredUsers(sortedUsers);
  };

  const handleUserClick = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setShowCreateModal(true);
  };

  const handleEditUser = (user, e) => {
    e.stopPropagation();
    setEditingUser(user);
    setShowCreateModal(true);
  };

  const handleDeleteUser = async (id, e) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(id);
        // Refresh the user list
        fetchUsers();
      } catch (err) {
        setError("Failed to delete user");
      }
    }
  };

  const handleUserUpdated = () => {
    setShowCreateModal(false);
    setEditingUser(null);
    fetchUsers();
  };

  // Get current users for pagination
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const changePage = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Pagination items
  let paginationItems = [];
  for (let number = 1; number <= totalPages; number++) {
    paginationItems.push(
      <Pagination.Item
        key={number}
        active={number === currentPage}
        onClick={() => changePage(number)}
      >
        {number}
      </Pagination.Item>
    );
  }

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
      <Row className="my-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <h1>User Management</h1>
            <Button variant="success" onClick={handleCreateUser}>
              Create New User
            </Button>
          </div>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={handleSearch}
            />
            <InputGroup.Text>
              <i className="bi bi-search"></i>
            </InputGroup.Text>
          </InputGroup>
        </Col>
        <Col md={6}>
          <div className="d-flex align-items-center">
            <span className="me-2">Sort by:</span>
            <Button
              variant={
                sortConfig.type === "name" ? "primary" : "outline-primary"
              }
              size="sm"
              className="me-2"
              onClick={() => handleSort("name", "name")}
            >
              Name{" "}
              {sortConfig.type === "name" &&
                (sortConfig.direction === "ascending" ? "↑" : "↓")}
            </Button>
            <Button
              variant={
                sortConfig.type === "date" ? "primary" : "outline-primary"
              }
              size="sm"
              onClick={() => handleSort("createdAt", "date")}
            >
              Date{" "}
              {sortConfig.type === "date" &&
                (sortConfig.direction === "ascending" ? "↑" : "↓")}
            </Button>
          </div>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <span>User List</span>
              <Badge bg="primary">{filteredUsers.length} users</Badge>
            </Card.Header>
            <Card.Body>
              {filteredUsers.length > 0 ? (
                <>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Avatar</th>
                        <th>Email</th>
                        <th>Join Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentUsers.map((user) => (
                        <tr
                          key={user.id}
                          onClick={() => handleUserClick(user)}
                          style={{ cursor: "pointer" }}
                        >
                          <td>{user.name || "No Name"}</td>
                          <td>
                            <img
                              src={
                                user.avatar || "https://via.placeholder.com/40"
                              }
                              alt={user.name || "User"}
                              className="rounded-circle"
                              width="40"
                              height="40"
                            />
                          </td>
                          <td>{user.email || "No Email"}</td>
                          <td>
                            {user.createdAt
                              ? new Date(user.createdAt).toLocaleDateString()
                              : "Unknown"}
                          </td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className="me-2"
                              onClick={(e) => handleEditUser(user, e)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={(e) => handleDeleteUser(user.id, e)}
                            >
                              Delete
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>

                  {totalPages > 1 && (
                    <div className="d-flex justify-content-center">
                      <Pagination>
                        <Pagination.Prev
                          disabled={currentPage === 1}
                          onClick={() => changePage(currentPage - 1)}
                        />
                        {paginationItems}
                        <Pagination.Next
                          disabled={currentPage === totalPages}
                          onClick={() => changePage(currentPage + 1)}
                        />
                      </Pagination>
                    </div>
                  )}
                </>
              ) : (
                <Alert variant="info" className="text-center">
                  No users found matching your search.
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>User Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <UserDetail
            user={selectedUser}
            onClose={handleCloseModal}
            onUserUpdated={fetchUsers}
          />
        </Modal.Body>
      </Modal>

      <Modal
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {editingUser ? "Edit User" : "Create New User"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <CreateEditUser
            user={editingUser}
            onClose={() => {
              setShowCreateModal(false);
              setEditingUser(null);
            }}
            onUserCreated={handleUserUpdated}
            onUserUpdated={handleUserUpdated}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default UserList;

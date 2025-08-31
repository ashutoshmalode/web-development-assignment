import React, { useState } from "react";
import { Form, Button, Row, Col, Alert, Image } from "react-bootstrap";
import { updateUser } from "../services/api";

const UserDetail = ({ user, onClose, onUserUpdated }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({ ...user });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedUser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);

    try {
      await updateUser(user.id, editedUser);
      setIsEditing(false);
      onUserUpdated(); // Refresh user list
    } catch (err) {
      setError("Failed to update user");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditedUser({ ...user });
    setIsEditing(false);
    setError(null);
  };

  if (!user) return null;

  return (
    <div>
      <Row className="mb-4">
        <Col md={4} className="text-center">
          <Image
            src={user.avatar || "https://via.placeholder.com/150"}
            alt={user.name || "User"}
            fluid
            rounded
            className="mb-3"
          />
          {isEditing && (
            <Form.Group className="mb-3">
              <Form.Label>Avatar URL</Form.Label>
              <Form.Control
                type="text"
                name="avatar"
                value={editedUser.avatar || ""}
                onChange={handleInputChange}
                placeholder="Enter avatar URL"
              />
            </Form.Group>
          )}
        </Col>
        <Col md={8}>
          {isEditing ? (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={editedUser.name}
                  onChange={handleInputChange}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={editedUser.email}
                  onChange={handleInputChange}
                />
              </Form.Group>
            </>
          ) : (
            <>
              <div className="mb-3">
                <strong>Name:</strong> {user.name || "No Name"}
              </div>
              <div className="mb-3">
                <strong>Email:</strong> {user.email || "No Email"}
              </div>
              <div className="mb-3">
                <strong>Joined:</strong>{" "}
                {user.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : "Unknown"}
              </div>
              <div className="mb-3">
                <strong>ID:</strong> {user.id}
              </div>
            </>
          )}
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="d-flex justify-content-end">
        {isEditing ? (
          <>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={loading}
              className="me-2"
            >
              {loading ? "Saving..." : "Save"}
            </Button>
            <Button variant="outline-secondary" onClick={handleCancel}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline-primary"
              onClick={() => setIsEditing(true)}
              className="me-2"
            >
              Edit
            </Button>
            <Button variant="outline-secondary" onClick={onClose}>
              Close
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default UserDetail;

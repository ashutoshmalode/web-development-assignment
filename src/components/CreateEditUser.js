import React, { useState } from "react";
import { Form, Button, Row, Col, Alert, Image } from "react-bootstrap";
import { createUser, updateUser } from "../services/api";

const CreateEditUser = ({ user, onClose, onUserCreated, onUserUpdated }) => {
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    avatar: user?.avatar || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (user) {
        // Editing existing user
        await updateUser(user.id, formData);
        onUserUpdated();
      } else {
        // Creating new user
        await createUser(formData);
        onUserCreated();
      }
      onClose();
    } catch (err) {
      setError(user ? "Failed to update user" : "Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Name *</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Email *</Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Avatar URL</Form.Label>
            <Form.Control
              type="url"
              name="avatar"
              value={formData.avatar}
              onChange={handleInputChange}
              placeholder="https://example.com/avatar.jpg"
            />
          </Form.Group>
        </Col>

        <Col md={6} className="text-center">
          {formData.avatar && (
            <>
              <Form.Label>Avatar Preview</Form.Label>
              <div className="mb-3">
                <Image
                  src={formData.avatar}
                  alt="Avatar preview"
                  fluid
                  rounded
                  style={{ maxHeight: "200px" }}
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              </div>
            </>
          )}
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="d-flex justify-content-end">
        <Button variant="outline-secondary" onClick={onClose} className="me-2">
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? "Processing..." : user ? "Update User" : "Create User"}
        </Button>
      </div>
    </Form>
  );
};

export default CreateEditUser;

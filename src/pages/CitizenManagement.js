import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  Badge,
  Button,
  Spinner,
  Table,
  OverlayTrigger,
  Tooltip,
  Collapse,
  Form,
  Row,
  Col,
  Alert
} from "react-bootstrap";
import {
  FaUser,
  FaPhone,
  FaHome,
  FaIdCard,
  FaSearch,
  FaChevronDown,
  FaChevronUp,
  FaEdit,
  FaTrash,
  FaEye,
  FaExclamationTriangle
} from "react-icons/fa";
import "./CitizenManagement.css";

const CitizenManagement = () => {
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedRows, setExpandedRows] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [filterState, setFilterState] = useState("");
  const [imageErrors, setImageErrors] = useState({});
  const [debugInfo, setDebugInfo] = useState("");

  const fetchCitizens = async () => {
    try {
      setLoading(true);
      const res = await axios.get("https://kotamangementbackend.onrender.com/api/citizen");
      setCitizens(res.data.data || []);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch citizens:", err);
      setLoading(false);
    }
  };

  const searchCitizens = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) {
        if (/^\d{12}$/.test(searchTerm)) {
          params.adharCardNumber = searchTerm;
        } else if (/^\d{10}$/.test(searchTerm)) {
          params.phoneNumber = searchTerm;
        } else {
          params.name = searchTerm;
        }
      }
      if (filterState) params.state = filterState;

      const res = await axios.get("https://kotamangementbackend.onrender.com/api/citizen/search", {
        params
      });
      setCitizens(res.data.data || []);
      setLoading(false);
    } catch (err) {
      console.error("Search failed:", err);
      setLoading(false);
    }
  };

  const toggleRowExpansion = (id) => {
    setExpandedRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm || filterState) {
      searchCitizens();
    } else {
      fetchCitizens();
    }
  };

  const handleReset = () => {
    setSearchTerm("");
    setFilterState("");
    fetchCitizens();
  };

  const deleteCitizen = async (id) => {
    if (window.confirm("Are you sure you want to delete this citizen record?")) {
      try {
        await axios.delete(`https://kotamangementbackend.onrender.com/api/citizen/${id}`);
        fetchCitizens(); // Refresh the list
      } catch (err) {
        console.error("Delete failed:", err);
        alert("Failed to delete citizen record");
      }
    }
  };

  const handleImageError = (citizenId, imageType = 'avatar') => {
    console.log(`Image failed to load for citizen ${citizenId}, type: ${imageType}`);
    setImageErrors(prev => ({
      ...prev,
      [citizenId]: true
    }));
  };

  const testImageUrl = (citizen) => {
    if (citizen.photo && citizen.photo.filename) {
      const imageUrl = `https://kotamangementbackend.onrender.com/uploads/${citizen.photo.filename}`;
      console.log(`Testing image URL for ${citizen.name}:`, imageUrl);
      setDebugInfo(`Image URL: ${imageUrl}`);

      // Test if image loads
      const img = new Image();
      img.onload = () => console.log(`Image loaded successfully: ${imageUrl}`);
      img.onerror = () => console.log(`Image failed to load: ${imageUrl}`);
      img.src = imageUrl;
    }
  };

  // Get unique states for filter dropdown
  const states = [...new Set(citizens.map(citizen => citizen.state).filter(Boolean))];

  useEffect(() => {
    fetchCitizens();
  }, []);

  return (
    <div className="citizen-management">
      <div className="dashboard-header">
        <h2>Citizen Management</h2>
        <p>Manage citizen registrations and information</p>
      </div>

      {/* Debug Info */}
      {debugInfo && (
        <Alert variant="info" className="mb-3">
          <FaExclamationTriangle className="me-2" />
          {debugInfo}
        </Alert>
      )}

      {/* Search and Filter Section */}
      <Card className="search-card mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Search</Form.Label>
                  <div className="search-input-container">
                    <FaSearch className="search-icon" />
                    <Form.Control
                      type="text"
                      placeholder="Search by name, Aadhar, or phone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Filter by State</Form.Label>
                  <Form.Select
                    value={filterState}
                    onChange={(e) => setFilterState(e.target.value)}
                  >
                    <option value="">All States</option>
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4} className="d-flex align-items-end">
                <div className="search-buttons">
                  <Button type="submit" variant="primary" className="me-2">
                    <FaSearch className="me-1" /> Search
                  </Button>
                  <Button variant="outline-secondary" onClick={handleReset}>
                    Reset
                  </Button>
                  <Button
                    variant="outline-info"
                    className="ms-2"
                    onClick={() => {
                      if (citizens.length > 0) {
                        testImageUrl(citizens[0]);
                      }
                    }}
                  >
                    Test Image
                  </Button>
                </div>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      <Card className="dashboard-card">
        <Card.Body>
          {loading ? (
            <div className="text-center p-4">
              <Spinner animation="border" role="status" variant="primary">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
              <p className="mt-2">Loading citizen data...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table className="citizen-table" hover>
                <thead>
                  <tr>
                    <th style={{ width: "40px" }}></th>
                    <th>Citizen Name</th>
                    <th>Father's Name</th>
                    <th>Contact</th>
                    <th>Aadhar Number</th>
                    <th>Age</th>
                    <th>State</th>
                    <th>Purpose</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {citizens.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="text-center py-4">
                        No citizens found.
                      </td>
                    </tr>
                  ) : (
                    citizens.map((citizen) => (
                      <React.Fragment key={citizen._id}>
                        <tr className="citizen-row">
                          <td>
                            <Button
                              variant="link"
                              onClick={() => toggleRowExpansion(citizen._id)}
                              className="expand-button p-0"
                            >
                              {expandedRows[citizen._id] ? (
                                <FaChevronUp />
                              ) : (
                                <FaChevronDown />
                              )}
                            </Button>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="citizen-avatar">
                                {citizen.photo && !imageErrors[citizen._id] ? (
                                  <img
                                    src={`https://kotamangementbackend.onrender.com/uploads/${citizen.photo.filename}`}
                                    alt={citizen.name}
                                    className="avatar-img"
                                    onError={() => handleImageError(citizen._id, 'avatar')}
                                    onLoad={() => console.log(`Avatar loaded for ${citizen.name}`)}
                                  />
                                ) : (
                                  <FaUser className="avatar-icon" />
                                )}
                              </div>
                              <div className="ms-2">
                                <div className="citizen-name">{citizen.name}</div>
                                {citizen.photo && (
                                  <small className="text-muted">
                                    Photo: {citizen.photo.filename}
                                  </small>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>{citizen.fatherName}</td>
                          <td>
                            <div>
                              <FaPhone className="me-1 text-muted" />
                              {citizen.phoneNumber}
                            </div>
                          </td>
                          <td>
                            <div>
                              <FaIdCard className="me-1 text-muted" />
                              {citizen.adharCardNumber}
                            </div>
                          </td>
                          <td>
                            <Badge bg="info">{citizen.age} years</Badge>
                          </td>
                          <td>
                            <Badge bg="secondary">{citizen.state}</Badge>
                          </td>
                          <td>
                            <span className="purpose-badge">{citizen.purpose}</span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <OverlayTrigger
                                placement="top"
                                overlay={<Tooltip>View Details</Tooltip>}
                              >
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  className="me-1 action-btn"
                                  onClick={() => toggleRowExpansion(citizen._id)}
                                >
                                  <FaEye />
                                </Button>
                              </OverlayTrigger>
                              <OverlayTrigger
                                placement="top"
                                overlay={<Tooltip>Edit</Tooltip>}
                              >
                                <Button
                                  variant="outline-warning"
                                  size="sm"
                                  className="me-1 action-btn"
                                >
                                  <FaEdit />
                                </Button>
                              </OverlayTrigger>
                              <OverlayTrigger
                                placement="top"
                                overlay={<Tooltip>Delete</Tooltip>}
                              >
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  className="action-btn"
                                  onClick={() => deleteCitizen(citizen._id)}
                                >
                                  <FaTrash />
                                </Button>
                              </OverlayTrigger>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td colSpan="9" className="p-0">
                            <Collapse in={expandedRows[citizen._id]}>
                              <div className="expanded-details">
                                <div className="p-4">
                                  <h5 className="mb-3">Complete Citizen Information</h5>
                                  <Row>
                                    <Col md={6}>
                                      <div className="mb-3">
                                        <strong>Personal Information</strong>
                                        <p className="mb-1">Name: {citizen.name}</p>
                                        <p className="mb-1">Father's Name: {citizen.fatherName}</p>
                                        <p className="mb-1">Age: {citizen.age} years</p>
                                        <p className="mb-1">Phone: {citizen.phoneNumber}</p>
                                        <p className="mb-1">Aadhar: {citizen.adharCardNumber}</p>
                                      </div>
                                      <div className="mb-3">
                                        <strong>Address Details</strong>
                                        <p className="mb-1">
                                          <FaHome className="me-1 text-muted" />
                                          {citizen.address}
                                        </p>
                                        <p className="mb-1">State: {citizen.state}</p>
                                      </div>
                                    </Col>
                                    <Col md={6}>
                                      <div className="mb-3">
                                        <strong>Registration Details</strong>
                                        <p className="mb-1">Purpose: {citizen.purpose}</p>
                                        <p className="mb-1">
                                          Registered: {new Date(citizen.createdAt).toLocaleDateString()}
                                        </p>
                                        <p className="mb-1">
                                          Last Updated: {new Date(citizen.updatedAt).toLocaleDateString()}
                                        </p>
                                      </div>
                                      {citizen.photo && (
                                        <div className="mb-3">
                                          <strong>Photo</strong>
                                          <div className="mt-2">
                                            {!imageErrors[citizen._id] ? (
                                              <img
                                                src={`https://kotamangementbackend.onrender.com/uploads/${citizen.photo.filename}`}
                                                alt={citizen.name}
                                                className="detail-photo"
                                                onError={() => handleImageError(citizen._id, 'detail')}
                                                onLoad={() => console.log(`Detail photo loaded for ${citizen.name}`)}
                                              />
                                            ) : (
                                              <div className="photo-error">
                                                <FaExclamationTriangle className="me-2" />
                                                Photo failed to load: {citizen.photo.filename}
                                              </div>
                                            )}
                                          </div>
                                          <small className="text-muted">
                                            File: {citizen.photo.filename}
                                          </small>
                                        </div>
                                      )}
                                    </Col>
                                  </Row>
                                </div>
                              </div>
                            </Collapse>
                          </td>
                        </tr>
                      </React.Fragment>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default CitizenManagement;
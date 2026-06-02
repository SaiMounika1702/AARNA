"use client";

import React, { useState, useEffect } from "react";
import NewProjectModal from "./NewProjectModal";
import ResourceMappingModal from "./ResourceMappingModal";

interface ProjectsPageProps {
  setActiveTab?: (tab: any) => void;
}

export default function ProjectsPage({ setActiveTab }: ProjectsPageProps) {
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [clients, setClients] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [mappedResources, setMappedResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [showResourceMappingModal, setShowResourceMappingModal] =
    useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [deletingMappingId, setDeletingMappingId] = useState<number | null>(null);

  // Fetch clients from database
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await fetch("/api/projects?type=clients");
        if (response.ok) {
          const data = await response.json();
          setClients(data);
        }
      } catch (error) {
        console.error("Error fetching clients:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, []);

  const handleClientSelect = (customerId: string) => {
    setSelectedClient(customerId);
    setSelectedProjectId(null);
    setProjects([]);
    setMappedResources([]);

    // Fetch projects for selected client
    if (customerId) {
      fetchProjectsForClient(customerId);
    }
  };

  const fetchProjectsForClient = async (customerId: string) => {
    try {
      const response = await fetch(
        `/api/projects?type=projects&customerId=${customerId}`
      );
      if (response.ok) {
        const data = await response.json();
        console.log("Fetched projects:", data);
        setProjects(data || []);
      } else {
        console.error("Failed to fetch projects:", response.status);
        setProjects([]);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
      setProjects([]);
    }
  };

  const fetchMappedResources = async (projectId: string) => {
    try {
      const response = await fetch(
        `/api/projects/resource-mapping?projectId=${projectId}`
      );

      if (response.ok) {
        const data = await response.json();
        setMappedResources(data || []);
      } else {
        setMappedResources([]);
      }
    } catch (error) {
      console.error("Error fetching mapped resources:", error);
      setMappedResources([]);
    }
  };

  const handleProjectSelect = (project: any) => {
    setSelectedProjectId(String(project.ProjectId));
    fetchMappedResources(String(project.ProjectId));
  };

  const handleAddProject = () => {
    setEditingProject(null);
    setShowNewProjectModal(true);
  };

  const handleEditProject = (project: any) => {
    setEditingProject(project);
    setShowNewProjectModal(true);
  };

  const handleAddResource = () => {
    setShowResourceMappingModal(true);
  };

  const handleSaveProject = (projectData: any) => {
    setShowNewProjectModal(false);
    // Refresh projects list
    if (selectedClient) {
      fetchProjectsForClient(selectedClient);
    }
  };

  const handleSaveResourceMapping = () => {
    setShowResourceMappingModal(false);

    if (selectedProjectId) {
      fetchMappedResources(selectedProjectId);
    }
  };

  const handleDeleteResourceMapping = async (mappingId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this mapped resource?"
    );
    if (!confirmed) return;

    setDeletingMappingId(mappingId);
    try {
      const response = await fetch(
        `/api/projects/resource-mapping?mappingId=${mappingId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete mapped resource");
        return;
      }

      if (selectedProjectId) {
        fetchMappedResources(selectedProjectId);
      }
    } catch (error) {
      console.error("Error deleting mapped resource:", error);
      alert("Error deleting mapped resource");
    } finally {
      setDeletingMappingId(null);
    }
  };

  return (
    <div style={{ width: "100%" }}>
      {/* Select Client */}
      <div style={{ marginBottom: 30 }}>
        <label
          style={{
            display: "block",
            fontSize: 14,
            fontWeight: 600,
            marginBottom: 10,
            color: "#333",
          }}
        >
          Select Client
        </label>
        <select
          value={selectedClient || ""}
          onChange={(e) => handleClientSelect(e.target.value)}
          disabled={loading}
          style={{
            width: "100%",
            maxWidth: 300,
            padding: "10px 15px",
            fontSize: 14,
            borderRadius: 6,
            border: "1px solid #ddd",
            backgroundColor: "#fff",
            cursor: loading ? "not-allowed" : "pointer",
            appearance: "none",
            backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 10px center",
            backgroundSize: "20px",
            paddingRight: 40,
          }}
        >
          <option value="">-- Select Client --</option>
          {clients.map((client) => (
            <option key={client.CustomerId} value={client.CustomerId}>
              {client.CustomerName}
            </option>
          ))}
        </select>
      </div>

      {/* Client Projects Section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "0.53fr 1.15fr",
          gap: 20,
          marginBottom: 30,
        }}
      >
        {/* Client Projects */}
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: 0,
            border: "1px solid #e0e0e0",
            overflow: "hidden",
            minHeight: 400,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #5b5fef 0%, #4f46e5 100%)",
              borderRadius: "12px 12px 0 0",
              padding: "15px 20px",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>📋</span> Client Projects
            </div>
            <button
              onClick={handleAddProject}
              style={{
                width: 35,
                height: 35,
                borderRadius: "50%",
                border: "none",
                background: "#ff6b35",
                color: "white",
                fontSize: 20,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold",
                opacity: 1,
              }}
            >
              +
            </button>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: "20px" }}>
            {projects.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  color: "#999",
                  fontSize: 14,
                  paddingTop: 80,
                }}
              >
                {selectedClient
                  ? "No projects found"
                  : "Select a client to view projects"}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {projects.map((project) => (
                  <div
                    key={project.ProjectId}
                    style={{
                      padding: "14px",
                      background:
                        selectedProjectId === String(project.ProjectId)
                          ? "#eef0ff"
                          : "#f9f9f9",
                      borderRadius: 6,
                      border:
                        selectedProjectId === String(project.ProjectId)
                          ? "1px solid #5b5fef"
                          : "1px solid #e0e0e0",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                    onClick={() => handleProjectSelect(project)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#f0f0f0";
                      e.currentTarget.style.borderColor = "#5b5fef";
                    }}
                    onMouseLeave={(e) => {
                      if (selectedProjectId === String(project.ProjectId)) {
                        e.currentTarget.style.background = "#eef0ff";
                        e.currentTarget.style.borderColor = "#5b5fef";
                      } else {
                        e.currentTarget.style.background = "#f9f9f9";
                        e.currentTarget.style.borderColor = "#e0e0e0";
                      }
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 13,
                          color: "#333",
                          marginBottom: 4,
                        }}
                      >
                        📁 {project.ProjectName}
                      </div>
                      <div style={{ fontSize: 12, color: "#666", marginBottom: 3 }}>
                        PO: {project.PONumber || "N/A"}
                      </div>
                      {project.ProjectHead && (
                        <div style={{ fontSize: 12, color: "#666" }}>
                          Head: {project.ProjectHead}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleEditProject(project)}
                      style={{
                        padding: "6px 14px",
                        background: "#5b5fef",
                        color: "white",
                        border: "none",
                        borderRadius: 4,
                        cursor: "pointer",
                        fontSize: 12,
                        fontWeight: 600,
                        marginLeft: 12,
                        whiteSpace: "nowrap",
                        flex: "0 0 auto",
                      }}
                    >
                      ✏️ Edit
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mapped Resources */}
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: 0,
            border: "1px solid #e0e0e0",
            overflow: "hidden",
            minHeight: 400,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #5b5fef 0%, #4f46e5 100%)",
              borderRadius: "12px 12px 0 0",
              padding: "15px 20px",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>👥</span> Mapped Resources
            </div>
            <button
              onClick={handleAddResource}
              style={{
                width: 35,
                height: 35,
                borderRadius: "50%",
                border: "none",
                background: "#ff6b35",
                color: "white",
                fontSize: 20,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold",
                opacity: 1,
              }}
            >
              +
            </button>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: "20px" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1.5fr 1.5fr 1.3fr 1.1fr 1fr",
                gap: 15,
                padding: "12px 18px",
                borderRadius: 12,
                marginBottom: 15,
                fontSize: 12,
                fontWeight: 600,
                background: "linear-gradient(135deg, #5b5fef 0%, #7a42b6 100%)",
                color: "#fff",
                minWidth: 720,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                📋 RESOURCE NAME
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                🏷️ LINE ITEM TYPE
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                💰 RATE TYPE
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                💱 CURRENCY
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                💰 RATE
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                ⚙️ ACTIONS
              </div>
            </div>

            {mappedResources.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: 80,
                  color: "#999",
                  fontSize: 13,
                }}
              >
                {selectedProjectId
                  ? "No mapped resources yet. Click the + button to add resources."
                  : "Select a project to view and map resources."}
              </div>
            ) : (
              <div>
                {mappedResources.map((resource, index) => (
                  <div
                    key={index}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2fr 1.5fr 1.5fr 1.3fr 1.1fr 1fr",
                      gap: 15,
                      padding: "12px 0",
                      borderBottom: "1px solid #e8e8e8",
                      fontSize: 12,
                      alignItems: "center",
                      minWidth: 720,
                    }}
                  >
                    <div style={{ color: "#333", fontWeight: 500 }}>
                      📁 {resource.lineItemResourceName || resource.name || "N/A"}
                    </div>
                    <div style={{ color: "#666" }}>
                      {resource.lineItemType}
                    </div>
                    <div style={{ color: "#666" }}>
                      {resource.rateType}
                    </div>
                    <div style={{ color: "#666" }}>
                      {resource.currency}
                    </div>
                    <div style={{ color: "#666", fontWeight: 600 }}>
                      {resource.rate ?? "N/A"}
                    </div>
                    <div>
                      <button
                        onClick={() =>
                          handleDeleteResourceMapping(Number(resource.MappingId))
                        }
                        disabled={deletingMappingId === Number(resource.MappingId)}
                        style={{
                          padding: "6px 10px",
                          borderRadius: 4,
                          border: "none",
                          background: "#ef4444",
                          color: "#fff",
                          fontSize: 11,
                          fontWeight: 600,
                          cursor:
                            deletingMappingId === Number(resource.MappingId)
                              ? "not-allowed"
                              : "pointer",
                          opacity:
                            deletingMappingId === Number(resource.MappingId)
                              ? 0.7
                              : 1,
                        }}
                      >
                        {deletingMappingId === Number(resource.MappingId)
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Project Modal */}
      <NewProjectModal
        isOpen={showNewProjectModal}
        onClose={() => {
          setShowNewProjectModal(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProject}
        clients={clients}
        editingProject={editingProject}
        selectedClient={selectedClient}
      />

      {/* Resource Mapping Modal */}
      <ResourceMappingModal
        isOpen={showResourceMappingModal}
        onClose={() => setShowResourceMappingModal(false)}
        onSave={handleSaveResourceMapping}
        selectedProject={selectedProjectId || ""}
      />
    </div>
  );
}

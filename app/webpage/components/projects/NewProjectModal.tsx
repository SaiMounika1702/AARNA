"use client";

import React, { useState, useEffect } from "react";

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (projectData: any) => void;
  clients: any[];
  editingProject?: any;
  selectedClient?: string | null;
}

export default function NewProjectModal({
  isOpen,
  onClose,
  onSave,
  clients,
  editingProject,
  selectedClient,
}: NewProjectModalProps) {
  const [formData, setFormData] = useState({
    customerId: "",
    projectName: "",
    purchaseOrderNumber: "",
    projectHeadName: "",
    address: "",
    active: true,
  });

  const [loading, setLoading] = useState(false);

  // Initialize form with editing data
  useEffect(() => {
    if (editingProject) {
      setFormData({
        customerId: editingProject.CustomerId || selectedClient || "",
        projectName: editingProject.ProjectName || "",
        purchaseOrderNumber: editingProject.PONumber || "",
        projectHeadName: editingProject.ProjectHead || "",
        address: editingProject.ProjectHead_Address || "",
        active: editingProject.IsActive ? true : false,
      });
    } else {
      setFormData({
        customerId: selectedClient || "",
        projectName: "",
        purchaseOrderNumber: "",
        projectHeadName: "",
        address: "",
        active: true,
      });
    }
  }, [editingProject, selectedClient, isOpen]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target as any;
    if (type === "checkbox") {
      setFormData({
        ...formData,
        [name]: (e.target as HTMLInputElement).checked,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSave = async () => {
    if (!formData.customerId || !formData.projectName) {
      alert("Please fill in required fields");
      return;
    }

    setLoading(true);
    try {
      const method = editingProject ? "PUT" : "POST";
      const endpoint = editingProject
        ? `/api/projects/${editingProject.ProjectId}`
        : "/api/projects";

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerId: formData.customerId,
          projectName: formData.projectName,
          purchaseOrderNumber: formData.purchaseOrderNumber,
          projectHead: formData.projectHeadName,
          projectHeadAddress: formData.address,
          isActive: formData.active,
        }),
      });

      const responseData = await response.json();

      if (response.ok) {
        alert(
          editingProject
            ? "Project updated successfully!"
            : "Project created successfully!"
        );
        onSave(responseData);
        setFormData({
          customerId: "",
          projectName: "",
          purchaseOrderNumber: "",
          projectHeadName: "",
          address: "",
          active: true,
        });
        onClose();
      } else {
        alert(
          `Failed to ${editingProject ? "update" : "create"} project: ${responseData.message || "Unknown error"}`
        );
      }
    } catch (error) {
      console.error("Error:", error);
      alert(`Error ${editingProject ? "updating" : "creating"} project`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Modal Overlay */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
        }}
        onClick={onClose}
      >
        {/* Modal Content */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: 12,
            padding: 30,
            maxWidth: 450,
            width: "90%",
            maxHeight: "90vh",
            overflowY: "auto",
            boxShadow: "0 10px 40px rgba(0, 0, 0, 0.2)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 25,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
              ▌▌ {editingProject ? "Edit Project" : "New Project"}
            </h2>
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                fontSize: 24,
                cursor: "pointer",
                color: "#999",
              }}
            >
              ✕
            </button>
          </div>

          {/* Form Fields */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Customer Name */}
            <div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#333",
                }}
              >
                <span style={{ color: "#5b5fef" }}>📋</span> Customer Name
              </label>
              <select
                name="customerId"
                value={formData.customerId}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: 13,
                  borderRadius: 6,
                  border: "1px solid #ddd",
                  fontFamily: "inherit",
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

            {/* Project Name */}
            <div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#333",
                }}
              >
                <span style={{ color: "#5b5fef" }}>🎯</span> Project Name
              </label>
              <input
                type="text"
                name="projectName"
                value={formData.projectName}
                onChange={handleChange}
                placeholder="Enter project name"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: 13,
                  borderRadius: 6,
                  border: "1px solid #ddd",
                  boxSizing: "border-box",
                  fontFamily: "inherit",
                }}
              />
            </div>

            {/* Purchase Order Number */}
            <div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#333",
                }}
              >
                <span style={{ color: "#5b5fef" }}>📝</span> Purchase Order
                Number
              </label>
              <input
                type="text"
                name="purchaseOrderNumber"
                value={formData.purchaseOrderNumber}
                onChange={handleChange}
                placeholder="Enter PO number"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: 13,
                  borderRadius: 6,
                  border: "1px solid #ddd",
                  boxSizing: "border-box",
                  fontFamily: "inherit",
                }}
              />
            </div>

            {/* Project Head Name */}
            <div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#333",
                }}
              >
                <span style={{ color: "#5b5fef" }}>👤</span> Project Head Name
              </label>
              <input
                type="text"
                name="projectHeadName"
                value={formData.projectHeadName}
                onChange={handleChange}
                placeholder="Enter project head name"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: 13,
                  borderRadius: 6,
                  border: "1px solid #ddd",
                  boxSizing: "border-box",
                  fontFamily: "inherit",
                }}
              />
            </div>

            {/* Address */}
            <div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#333",
                }}
              >
                <span style={{ color: "#5b5fef" }}>📍</span> Address
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter project address"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: 13,
                  borderRadius: 6,
                  border: "1px solid #ddd",
                  boxSizing: "border-box",
                  fontFamily: "inherit",
                  minHeight: 80,
                  resize: "vertical",
                }}
              />
            </div>

            {/* Active Checkbox */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <input
                type="checkbox"
                name="active"
                id="active"
                checked={formData.active}
                onChange={handleChange}
                style={{
                  width: 18,
                  height: 18,
                  cursor: "pointer",
                }}
              />
              <label
                htmlFor="active"
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: "pointer",
                  color: "#333",
                  margin: 0,
                }}
              >
                <span style={{ color: "#5b5fef", marginRight: 5 }}>✓</span>
                Active
              </label>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={loading}
            style={{
              width: "100%",
              padding: "12px 20px",
              marginTop: 25,
              borderRadius: 6,
              border: "none",
              background: loading
                ? "#ccc"
                : "linear-gradient(135deg, #5b5fef 0%, #4f46e5 100%)",
              color: "white",
              fontSize: 14,
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.3s ease",
            }}
          >
            {loading
              ? editingProject
                ? "Updating..."
                : "Saving..."
              : editingProject
              ? "💾 Update Project"
              : "💾 Save Project"}
          </button>
        </div>
      </div>
    </>
  );
}

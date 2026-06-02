"use client";

import React, { useEffect, useState } from "react";

interface ResourceMappingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (resourceData: any) => void;
  selectedProject?: string;
}

export default function ResourceMappingModal({
  isOpen,
  onClose,
  onSave,
  selectedProject,
}: ResourceMappingModalProps) {
  const getInitialFormData = (projectId?: string) => ({
    projectName: projectId || "",
    lineItemType: "",
    lineItemResourceName: "",
    startDate: "",
    endDate: "",
    poNumber: "",
    invoiceIdentifier: "",
    rateType: "",
    currency: "",
    rate: "",
    billableStatus: "Billable",
  });

  const [formData, setFormData] = useState({
    projectName: selectedProject || "",
    lineItemType: "",
    lineItemResourceName: "",
    startDate: "",
    endDate: "",
    poNumber: "",
    invoiceIdentifier: "",
    rateType: "",
    currency: "",
    rate: "",
    billableStatus: "Billable",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialFormData(selectedProject));
    }
  }, [isOpen, selectedProject]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSave = async () => {
    if (!formData.projectName || !formData.lineItemResourceName) {
      alert("Please select Project and Resource Name");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/projects/resource-mapping", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        alert("Resource mapping saved successfully!");
        onSave(data);
        setFormData(getInitialFormData(selectedProject));
        onClose();
      } else {
        const errorData = await response.json();
        alert(`Failed to save resource mapping: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error saving resource mapping");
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
            maxWidth: 500,
            width: "90%",
            maxHeight: "85vh",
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
              👥 Resource Mapping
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
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Project Name (Read-only) */}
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
                <span style={{ color: "#5b5fef" }}>▌▌</span> Project Name:
              </label>
              <input
                type="text"
                name="projectName"
                value={formData.projectName}
                disabled
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  fontSize: 13,
                  borderRadius: 6,
                  border: "1px solid #ddd",
                  boxSizing: "border-box",
                  fontFamily: "inherit",
                  backgroundColor: "#f9f9f9",
                  color: "#999",
                }}
              />
            </div>

            {/* Line Item Type */}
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
                <span style={{ color: "#5b5fef" }}>🏷️</span> Line Item Type
              </label>
              <select
                name="lineItemType"
                value={formData.lineItemType}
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
                <option value="">-- Select Line Item Type --</option>
                <option value="type1">Type 1</option>
                <option value="type2">Type 2</option>
                <option value="type3">Type 3</option>
              </select>
            </div>

            {/* Line Item / Resource Name */}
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
                <span style={{ color: "#5b5fef" }}>👤</span> Line Item / Resource Name
              </label>
              <select
                name="lineItemResourceName"
                value={formData.lineItemResourceName}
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
                <option value="">-- Select Line Item --</option>
                <option value="item1">Item 1</option>
                <option value="item2">Item 2</option>
              </select>
            </div>

            {/* Start Date and End Date */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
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
                  <span style={{ color: "#5b5fef" }}>📅</span> Start Date
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  placeholder="mm/dd/yyyy"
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
                  <span style={{ color: "#5b5fef" }}>📅</span> End Date
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  placeholder="mm/dd/yyyy"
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
            </div>

            {/* PO Number */}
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
                <span style={{ color: "#5b5fef" }}>📝</span> PO Number
              </label>
              <input
                type="text"
                name="poNumber"
                value={formData.poNumber}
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

            {/* Invoice Identifier */}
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
                <span style={{ color: "#5b5fef" }}>📋</span> Invoice Identifier
              </label>
              <select
                name="invoiceIdentifier"
                value={formData.invoiceIdentifier}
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
                <option value="">-- Select Invoice Identifier --</option>
                <option value="inv1">Invoice 1</option>
                <option value="inv2">Invoice 2</option>
              </select>
            </div>

            {/* Rate Type */}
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
                <span style={{ color: "#5b5fef" }}>🔵</span> Rate Type
              </label>
              <select
                name="rateType"
                value={formData.rateType}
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
                <option value="">-- Select Rate Type --</option>
                <option value="fixed">Fixed</option>
                <option value="hourly">Hourly</option>
              </select>
            </div>

            {/* Currency */}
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
                <span style={{ color: "#5b5fef" }}>💲</span> Currency
              </label>
              <select
                name="currency"
                value={formData.currency}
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
                <option value="">-- Select Currency --</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="INR">INR</option>
              </select>
            </div>

            {/* Rate */}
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
                <span style={{ color: "#5b5fef" }}>💰</span> Rate
              </label>
              <input
                type="number"
                name="rate"
                value={formData.rate}
                onChange={handleChange}
                placeholder="Enter rate"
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

            {/* Billable Status */}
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
                <span style={{ color: "#5b5fef" }}>✓</span> Billable Status
              </label>
              <select
                name="billableStatus"
                value={formData.billableStatus}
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
                <option value="Billable">Billable</option>
                <option value="Non-Billable">Non-Billable</option>
              </select>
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
              background: loading ? "#ccc" : "#27ae60",
              color: "white",
              fontSize: 14,
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.3s ease",
            }}
          >
            {loading ? "Saving..." : "✓ Save"}
          </button>
        </div>
      </div>
    </>
  );
}

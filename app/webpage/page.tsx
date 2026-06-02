"use client";

import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { clearUser } from "../../store/userSlice";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import InvoicePage from "./components/invoice/invoicepage";
import GenerateInvoice from "./components/invoice/generateinvoicepage";
import ReportsPage from "./components/reports/reportspage";
import ViewInvoicePage from "./components/invoice/view";
import ProjectsPage from "./components/projects/projectspage";



// Tabs
export type TabKey =
  | "Invoice"
  | "generate Invoice"
  | "ViewInvoice"
  | "Reports"
  | "Projects";

export default function Hellopage(): JSX.Element {
  const dispatch = useDispatch();
  const searchParams = useSearchParams();

  // start on the invoice tab instead of clients
  const [activeTab, setActiveTab] = useState<TabKey>("Invoice");
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Set activeTab from URL
  useEffect(() => {
    const tab = searchParams.get("tab") as TabKey | null;

    if (
      tab &&
      [
        "Invoice",
        "Reports",
        "generate Invoice",
        "Projects",
      ].includes(tab)
    ) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const tabIcons: Record<TabKey, React.ReactNode> = {
    Invoice: <Image src="/prospect.png" alt="" width={20} height={20} />,
    Reports: <Image src="/dashboard1.png" alt="" width={20} height={20} />,
    "generate Invoice": <Image src="/invoice.png" alt="" width={20} height={20} />,
    "ViewInvoice": <Image src="/view.png" alt="" width={20} height={20} />,
    "Projects": <Image src="/prospect.png" alt="" width={20} height={20} />,
  };

  const pageTitles: Record<TabKey, { title: string; subtitle: string }> = {
    Invoice: {
      title: "Invoice Management",
      subtitle: "Track and manage your invoices efficiently",
    },
    Reports: {
      title: "Reports Management",
      subtitle: "View and manage reports",
    },
    "generate Invoice": {
      title: "Generate Invoice",
      subtitle: "Create professional invoices with ease",
    },
    "ViewInvoice": {
      title: "View Invoice",
      subtitle: "View detailed invoice information",
    },
    "Projects": {
      title: "Project Management",
      subtitle: "Manage client projects and map resources efficiently",
    },
  };


  function handleTab(tab: TabKey) {
    setActiveTab(tab);
  }

  function handleLogout() {
    dispatch(clearUser());
    window.location.href = "/api/auth/logout";
  }

  function toggleSidebar() {
    setSidebarCollapsed((prev) => !prev);
  }

  // RENDER CONTENT
  const renderContent = () => {
    switch (activeTab) {
      case "Invoice":
  return (
    <InvoicePage
      setActiveTab={setActiveTab}
      setSelectedInvoiceId={setSelectedInvoiceId}
    />
  );

      case "generate Invoice":
        return <GenerateInvoice setActiveTab={setActiveTab} />;

      case "ViewInvoice":
  return selectedInvoiceId ? (
    <ViewInvoicePage
      setActiveTab={setActiveTab}
      invoiceId={selectedInvoiceId}
    />
  ) : null;

      case "Reports":
        return <ReportsPage  />;

      case "Projects":
        return <ProjectsPage setActiveTab={setActiveTab} />;

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto",
        background: "#f3f4f6",
      }}
    >
      {/* LEFT SIDEBAR */}
      <aside
        style={{
          width: sidebarCollapsed ? 64 : 250,
          minWidth: sidebarCollapsed ? 64 : 230,
          height: "100vh",
          borderRight: "1px solid #e6e6e6",
          paddingTop: sidebarCollapsed ? 16 : 18,
          paddingLeft: sidebarCollapsed ? 8 : 18,
          paddingRight: sidebarCollapsed ? 8 : 18,
          background: "#fff",
          transition: "width 0.25s ease, padding 0.25s ease",
          boxSizing: "border-box",
          position: "fixed",
          top: 0,
        }}
      >
        {/* LOGO */}
        {!sidebarCollapsed && (
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <Image
              src="/logo1.png"
              alt="Logo"
              width={150}
              height={150}
              style={{ objectFit: "contain" }}
            />
          </div>
        )}

        {/* MENU */}
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            marginTop: sidebarCollapsed ? 60 : 20,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {(
            [
              "Invoice",
              "Projects",
              "Reports",
            ] as TabKey[]
          ).map((tab) => {
            const active = activeTab === tab;
            const icon = tabIcons[tab];

            return (
              <li key={tab}>
                <button
                  onClick={() => handleTab(tab)}
                  style={{
                    width: "100%",
                    // height: 30,
                    display: "flex",
                    alignItems: "center",
                    gap: sidebarCollapsed ? 0 : 12,
                    padding: sidebarCollapsed ? "10px 6px" : "10px 14px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    // background: active ? "#24b5ee" : "transparent",
                    background: active ? "linear-gradient(to right, #6f42c1, #4e73df)" : "transparent",
                    minHeight: 44,
                    justifyContent: sidebarCollapsed
                      ? "center"
                      : "flex-start",
                    color: active ? "#ffffff" : "#000000",
                  }}
                >
                  {icon}

                  {!sidebarCollapsed && (
                    <span style={{ fontSize: 14, fontWeight: 500 }}>
                      {tab}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* RIGHT SIDE */}
      <main
        style={{
          flex: 1,
          marginLeft: sidebarCollapsed ? 64 : 230,
          height: "100vh",
          overflowY: "auto",
          background: "#fff",
          transition: "0.3s",
        }}
      >
        {/* TOP BAR */}
        <div
          style={{
            height: 60,
            // background: "linear-gradient(to right, #6f42c1, #4e73df)",
            background: "linear-gradient(90deg, #355bf3, #9b23ea)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "white",
            position: "fixed",
            top: 0,
            left: sidebarCollapsed ? 64 : 230,
            width: `calc(100% - ${sidebarCollapsed ? 64 : 230}px - 50px)`,
            padding: "0 30px",
            transition: "0.3s",

          }}
        >
          {/* Toggle */}
          <div
            onClick={toggleSidebar}
            style={{
              position: "absolute",
              left: "-30px",
              width: 50,
              height: 60,
              borderRadius: "999px 0 0 999px",
              background: "#f56c00",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {sidebarCollapsed ? ">>" : "<<"}
          </div>

          <div style={{ fontWeight: 600, fontSize: 26 }}>AARNA</div>

          <button
            onClick={handleLogout}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              border: "none",
              background: "#f56c00",
              color: "white",
              cursor: "pointer",
              fontWeight: 600,

            }}
          >
            Log Out
          </button>
        </div>

        {/* CONTENT */}
        <div
          style={{
            paddingTop: 80,
            paddingLeft: 50,
            paddingRight: 30,
            paddingBottom: 20,
          }}
        >
          {/* PAGE HEADER */}
          <div
            style={{
              // background: "linear-gradient(to right, #4e73df, #6f42c1)",
              background: "linear-gradient(90deg, #9b23ea, #355bf3)",
              color: "white",
              padding: "20px 30px",
              borderRadius: 10,
              marginBottom: 20,
              display: "flex",
              justifyContent: "space-between", // pushes subtitle to right
              alignItems: "center", // vertical center alignment
            }}
          >
            <h2 style={{ margin: 0 }}>{pageTitles[activeTab].title || ""}</h2>
            <p style={{ margin: 0, fontSize: 13 }}>
              {pageTitles[activeTab].subtitle || ""}
            </p>
          </div>

          {/* DYNAMIC PAGE */}
          {renderContent()}
        </div>


      </main>
    </div>

  );

}



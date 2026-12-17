import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";
import apiClient from "../services/apiClient";

export const ROLES = [
  {
    id: "master_admin",
    label: "Master Admin",
    icon: "Globe",
    defaultRoute: "/master/dashboard",
    step: "0. Platform",
    module: "admin",
    user: {
      name: "Alex Morgan",
      email: "master@maintenx.com",
      role: "Platform Chief Administrator",
      avatar: "AM",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "admin",
    label: "System Administrator",
    icon: "ShieldAlert",
    defaultRoute: "/admin/console",
    step: "1. Setup",
    module: "admin",
    user: {
      name: "Jordan Taylor",
      email: "admin@maintenx.com",
      role: "Vice President & General Operations",
      avatar: "JT",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "planner",
    label: "Planner / Scheduler",
    icon: "CalendarRange",
    defaultRoute: "/planner/dashboard",
    step: "2. Plan",
    module: "plan",
    user: {
      name: "Alex Morgan",
      email: "planner@maintenx.com",
      role: "Lead Meat Production Planner & Scheduler",
      avatar: "AM",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "warehouse",
    label: "Warehouse / Receiver",
    icon: "Package",
    defaultRoute: "/warehouse/dashboard",
    step: "3. Materials",
    module: "move",
    user: {
      name: "Carlos Mendez",
      email: "warehouse@maintenx.com",
      role: "Purchasing & Materials Inventory Manager",
      avatar: "CM",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "maintenance",
    label: "Maintenance",
    icon: "Wrench",
    defaultRoute: "/maintenance",
    step: "4. Machines",
    module: "maintain",
    user: {
      name: "Marcus Vance",
      email: "maintenance@maintenx.com",
      role: "Senior Plant Maintenance & Refrigeration Lead",
      avatar: "MV",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "supervisor",
    label: "Operations Supervisor",
    icon: "Users",
    defaultRoute: "/supervisor/dashboard",
    step: "5. Shift",
    module: "produce",
    user: {
      name: "Sarah Jenkins",
      email: "supervisor@maintenx.com",
      role: "Shift Operations & Processing Supervisor",
      avatar: "SJ",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "line_lead",
    label: "Line Lead",
    icon: "Briefcase",
    defaultRoute: "/linelead/dashboard",
    step: "6. Line",
    module: "produce",
    user: {
      name: "Liam Carter",
      email: "linelead@maintenx.com",
      role: "Lead Hand - Smokehouse & Processing Line",
      avatar: "LC",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "operator",
    label: "Line Operator",
    icon: "Activity",
    defaultRoute: "/operator/dashboard",
    step: "7. Production",
    module: "produce",
    user: {
      name: "Noah Bennett",
      email: "operator@maintenx.com",
      role: "Packaging & Slicing Line Operator",
      avatar: "NB",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "quality",
    label: "Quality / QA",
    icon: "ShieldCheck",
    defaultRoute: "/quality/dashboard",
    step: "8. Quality",
    module: "verify",
    user: {
      name: "Dr. Rachel Thorne",
      email: "qa@maintenx.com",
      role: "Quality Assurance & HACCP Lead",
      avatar: "RT",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "ci_engineer",
    label: "CI / Engineering",
    icon: "Settings",
    defaultRoute: "/ci/dashboard",
    step: "9. Kaizen",
    module: "improve",
    user: {
      name: "Alex Morgan",
      email: "ci@maintenx.com",
      role: "Continuous Improvement & RCA Director",
      avatar: "AM",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "plant_manager",
    label: "Plant Manager",
    icon: "Building2",
    defaultRoute: "/command-center",
    step: "10. Plant",
    module: "intelligence",
    user: {
      name: "Alex Morgan",
      email: "plant.manager@maintenx.com",
      role: "Meat Processing Plant Manager",
      avatar: "AM",
      plant: "Plant 1 - Meat Processing & Smokehouse Facility"
    }
  },
  {
    id: "executive",
    label: "Executive",
    icon: "Briefcase",
    defaultRoute: "/executive/dashboard",
    step: "11. Enterprise",
    module: "intelligence",
    user: {
      name: "Victoria Sterling",
      email: "executive@maintenx.com",
      role: "President & Chief Executive Officer",
      avatar: "VS",
      plant: "Demo Manufacturing Corp. Corporate HQ"
    }
  }
];

export const NAVIGATION_CONFIG = {
  operator: [
    { label: "Dashboard", path: "/operator/dashboard", icon: "LayoutDashboard" },
    { label: "My Jobs", path: "/operator/my-jobs", icon: "Briefcase" },
    { label: "Work Instructions", path: "/operator/work-instructions", icon: "FileText" },
    { label: "Production Entry", path: "/operator/production-entry", icon: "Factory" },
    { label: "Downtime & Loss", path: "/operator/downtime-loss", icon: "AlertTriangle" },
    { label: "Quality Checks", path: "/operator/quality-checks", icon: "ShieldCheck" },
    { label: "Material Request", path: "/operator/material-request", icon: "Package" },
    { label: "Barcode / QR Scan", path: "/operator/barcode-scan", icon: "Smartphone" },
    { label: "Report Issue", path: "/operator/report-issue", icon: "ShieldAlert" },
    { label: "Shift Handoff", path: "/operator/shift-handoff", icon: "Users" },
    { label: "Notifications", path: "/operator/notifications", icon: "Bell" },
    { label: "Profile", path: "/operator/profile", icon: "User" }
  ],
  line_lead: [
    { label: "Dashboard", path: "/linelead/dashboard", icon: "LayoutDashboard" },
    { label: "Hourly Output", path: "/linelead/hb-management", icon: "Clock" },
    { label: "Downtime & Stops", path: "/linelead/downtime-loss", icon: "AlertTriangle" },
    { label: "Issue Recovery", path: "/linelead/recovery-management", icon: "Zap" },
    { label: "Alerts & Help", path: "/linelead/escalations", icon: "AlertOctagon" },
    { label: "Notifications", path: "/linelead/notifications", icon: "Bell" },
    { label: "Profile", path: "/linelead/profile", icon: "User" }
  ],
  supervisor: [
    { label: "Dashboard", path: "/supervisor/dashboard", icon: "LayoutDashboard" },
    { label: "Shift & Labour Allocation", path: "/supervisor/labour/staffing", icon: "CalendarRange" },
    {
      group: "Production Monitoring / Sign-off",
      items: [
        { label: "Production Monitoring", path: "/supervisor/production/performance", icon: "LineChart" },
        { label: "Approvals & Sign-off", path: "/supervisor/approvals", icon: "FileCheck" }
      ]
    },
    { label: "Exceptions & Escalations", path: "/supervisor/exceptions", icon: "AlertOctagon" },
    { label: "Shift Handoff", path: "/supervisor/shift-handoff", icon: "Users" }
  ],
  planner: [
    { label: "Dashboard", path: "/planner/dashboard", icon: "LayoutDashboard" },
    { label: "Production Orders", path: "/planner/production-orders", icon: "Factory" },
    { label: "Forecast", path: "/planner/forecast/run", icon: "TrendingUp" },
    { label: "Material Reservation", path: "/planner/material-reservation", icon: "Package" },
    { label: "Planning Reports", path: "/planner/planning-reports", icon: "FileSpreadsheet" },
    { label: "Notifications", path: "/planner/notifications", icon: "Bell" },
    { label: "Profile", path: "/planner/profile", icon: "User" }
  ],
  warehouse: [
    { label: "Dashboard", path: "/warehouse/dashboard", icon: "LayoutDashboard" },
    { label: "Receive Material", path: "/warehouse/receiving/receive", icon: "FileText" },
    { label: "Barcode / QR Scan", path: "/warehouse/receiving/scan", icon: "QrCode" },
    {
      group: "Inventory",
      items: [
        { label: "Raw Materials", path: "/warehouse/inventory/raw", icon: "Package" },
        { label: "Finished Goods", path: "/warehouse/inventory/finished-goods", icon: "ShoppingBag" },
        { label: "Inventory Lots", path: "/warehouse/inventory/lots", icon: "Layers" }
      ]
    },
    {
      group: "Outbound Shipping",
      items: [
        { label: "Shipment Orders", path: "/warehouse/shipping/orders", icon: "FileText" },
        { label: "Dispatch", path: "/warehouse/shipping/dispatch", icon: "Send" }
      ]
    },
    { label: "Traceability", path: "/warehouse/traceability", icon: "SearchCode" },
    { label: "Notifications", path: "/warehouse/notifications", icon: "Bell" },
    { label: "Profile", path: "/warehouse/profile", icon: "User" }
  ],
  quality: [
    { label: "Dashboard", path: "/quality/dashboard", icon: "LayoutDashboard" },
    {
      group: "Pre-Op & Sanitation",
      items: [
        { label: "Pre-Op Checklist", path: "/quality/sanitation/preop", icon: "CheckSquare" },
        { label: "Sanitation Checklist", path: "/quality/sanitation/checklist", icon: "FileText" },
        { label: "Allergen Checks", path: "/quality/sanitation/allergen", icon: "ShieldCheck" },
        { label: "Line Readiness", path: "/quality/sanitation/readiness", icon: "CalendarRange" },
        { label: "Cleaning Verification", path: "/quality/sanitation/verification", icon: "FileCheck" }
      ]
    },
    {
      group: "Quality Checks",
      items: [
        { label: "CCP Checks", path: "/quality/checks/ccp", icon: "Clock" },
        { label: "Process Checks", path: "/quality/checks/process", icon: "Activity" },
        { label: "Product Checks", path: "/quality/checks/product", icon: "Package" },
        { label: "Quality Specifications", path: "/quality/checks/specs", icon: "Settings" }
      ]
    },
    {
      group: "Quality Events",
      items: [
        { label: "Deviations", path: "/quality/events/deviations", icon: "AlertTriangle" },
        { label: "Non-Conformance", path: "/quality/events/nonconformance", icon: "ShieldAlert" },
        { label: "Quality Holds", path: "/quality/events/holds", icon: "AlertOctagon" },
        { label: "Investigations", path: "/quality/events/investigations", icon: "SearchCode" }
      ]
    },
    {
      group: "Batch Quality",
      items: [
        { label: "Batch Review", path: "/quality/batch/review", icon: "FileText" },
        { label: "Batch History", path: "/quality/batch/history", icon: "Clock" },
        { label: "Quality Records", path: "/quality/batch/records", icon: "FileSpreadsheet" }
      ]
    },
    {
      group: "QA Release",
      items: [
        { label: "Release Queue", path: "/quality/release/queue", icon: "Clock" },
        { label: "Release Review", path: "/quality/release/review", icon: "FileCheck" },
        { label: "Approved Releases", path: "/quality/release/approved", icon: "ShieldCheck" },
        { label: "Blocked Batches", path: "/quality/release/blocked", icon: "ShieldAlert" }
      ]
    },
    {
      group: "Disposition",
      items: [
        { label: "Release", path: "/quality/disposition/release", icon: "CheckCircle" },
        { label: "Rework", path: "/quality/disposition/rework", icon: "RefreshCw" },
        { label: "Reject", path: "/quality/disposition/reject", icon: "X" },
        { label: "Downgrade", path: "/quality/disposition/downgrade", icon: "ArrowDown" }
      ]
    },
    { label: "RCA / CAPA", path: "/quality/rca-capa", icon: "SearchCode" },
    { label: "Audit Trail", path: "/quality/audit-trail", icon: "Clock" },
    { label: "Reports", path: "/quality/reports", icon: "FileSpreadsheet" },
    { label: "Notifications", path: "/quality/notifications", icon: "Bell" },
    { label: "Profile", path: "/quality/profile", icon: "User" }
  ],
  maintenance: [
    {
      group: "MAINTAIN",
      items: [
        { label: "CMMS Dashboard", path: "/maintenance", icon: "LayoutDashboard" },
        { label: "Asset List", path: "/maintenance/assets", icon: "Layers" },
        { label: "Asset Details", path: "/maintenance/asset-detail", icon: "Cpu" },
        { label: "Asset 360°", path: "/maintenance/asset-360", icon: "Wrench" },
        { label: "Preventive Maintenance", path: "/maintenance/pm", icon: "CheckSquare" },
        { label: "Work Orders", path: "/maintenance/work-orders", icon: "FileText" },
        { label: "Maintenance Calendar", path: "/maintenance/calendar", icon: "CalendarRange" },
        { label: "Breakdown", path: "/maintenance/breakdowns", icon: "AlertOctagon" },
        { label: "Maintenance History", path: "/maintenance/history", icon: "Clock" },
        { label: "Reliability", path: "/maintenance/reliability", icon: "Activity" },
        { label: "Troubleshooting", path: "/maintenance/troubleshooting", icon: "SearchCode" }
      ]
    },
    { label: "Notifications", path: "/maintenance/notifications", icon: "Bell" },
    { label: "Profile", path: "/maintenance/profile", icon: "User" }
  ],
  ci_engineer: [
    { label: "Dashboard", path: "/ci/dashboard", icon: "LayoutDashboard" },
    {
      group: "Losses & Waste",
      items: [
        { label: "Downtime Loss", path: "/ci/loss/downtime", icon: "Clock" },
        { label: "Material Yield Loss", path: "/ci/loss/yield", icon: "LineChart" },
        { label: "Scrap & Rework", path: "/ci/loss/scrap", icon: "Trash2" }
      ]
    },
    { label: "Machine Reliability", path: "/ci/reliability", icon: "Activity" },
    {
      group: "Root Cause (RCA)",
      items: [
        { label: "Find Root Cause", path: "/ci/rca/investigations", icon: "SearchCode" },
        { label: "Evidence & Proof", path: "/ci/rca/evidence", icon: "FileText" }
      ]
    },
    {
      group: "Fix & Prevent",
      items: [
        { label: "Corrective Fixes", path: "/ci/capa/corrective", icon: "CheckCircle" },
        { label: "Preventive Actions", path: "/ci/capa/preventive", icon: "ShieldCheck" }
      ]
    },
    {
      group: "Projects & Savings",
      items: [
        { label: "All Projects", path: "/ci/projects/list", icon: "Briefcase" },
        { label: "Cost Savings", path: "/ci/projects/savings", icon: "DollarSign" }
      ]
    },
    { label: "SOPs & Standards", path: "/ci/standards", icon: "FileText" },
    { label: "Verified Solutions", path: "/ci/verified-solutions", icon: "FileCheck" },
    { label: "Reports", path: "/ci/reports", icon: "FileSpreadsheet" },
    { label: "Notifications", path: "/ci/notifications", icon: "Bell" },
    { label: "Profile", path: "/ci/profile", icon: "User" }
  ],
  plant_manager: [
    { label: "Dashboard", path: "/command-center", icon: "LayoutDashboard" },
    { label: "Production Overview", path: "/production", icon: "Factory" },
    { label: "Quality & Holds", path: "/quality/events/holds", icon: "AlertOctagon" },
    { label: "Maintenance & Downtime", path: "/maintenance/breakdowns", icon: "Wrench" },
    { label: "Shift Handoffs", path: "/supervisor/shift-handoff", icon: "Users" },
    { label: "Notifications", path: "/notifications", icon: "Bell" },
    { label: "Profile", path: "/profile", icon: "User" }
  ],
  executive: [
    { label: "Executive Dashboard", path: "/executive/dashboard", icon: "LayoutDashboard" },
    {
      group: "Plant Performance",
      items: [
        { label: "All Plants Summary", path: "/executive/enterprise/kpis", icon: "Gauge" }
      ]
    },
    {
      group: "Cost & Savings",
      items: [
        { label: "Production Cost", path: "/executive/finance/manufacturing", icon: "DollarSign" },
        { label: "Material Cost", path: "/executive/finance/material", icon: "Package" },
        { label: "Machine Cost", path: "/executive/finance/machine", icon: "Settings" }
      ]
    },
    { label: "Notifications", path: "/executive/notifications", icon: "Bell" },
    { label: "Profile", path: "/executive/profile", icon: "User" }
  ],
  master_admin: [
    { label: "Dashboard", path: "/master/dashboard", icon: "LayoutDashboard" },
    { label: "Companies", path: "/master/companies", icon: "Building2" },
    { label: "Company Administrators", path: "/master/company-admins", icon: "UserCog" },
    { label: "Plans & Pricing", path: "/master/plans-pricing", icon: "Tag" },
    { label: "Subscriptions", path: "/master/subscriptions", icon: "CreditCard" },
    { label: "Payments", path: "/master/payments", icon: "Banknote" },

    { label: "Platform Users", path: "/master/platform-users", icon: "Users" },
    { label: "Analytics", path: "/master/analytics", icon: "LineChart" },
    { label: "Activity & Audit Logs", path: "/master/audit-logs", icon: "FileText" },
    { label: "Support Tickets", path: "/master/support-tickets", icon: "Headset" },
    { label: "Platform Settings", path: "/master/settings", icon: "Settings" }
  ],
  admin: [
    { label: "Dashboard", path: "/dashboard", icon: "LayoutDashboard" },
    {
      group: "Administration",
      items: [
        { label: "User Management", path: "/users", icon: "Users" },
        { label: "Roles & Permissions", path: "/roles", icon: "ShieldCheck" },
        { label: "Configuration", path: "/configuration", icon: "Sliders" },
        { label: "Audit Logs", path: "/audit-logs", icon: "FileText" }
      ]
    },
    {
      group: "Organization",
      items: [
        { label: "Plants", path: "/organization/plants", icon: "Factory" },
        { label: "Production Lines", path: "/organization/lines", icon: "Layers" }
      ]
    },
    {
      group: "Master Data",
      items: [
        { label: "Products & Materials", path: "/master-data/items", icon: "Package" },
        { label: "Product Groups", path: "/master-data/product-families", icon: "Layers" },
        { label: "BOMs / Recipes", path: "/master-data/bom", icon: "FileText" },
        { label: "Assets / Machines", path: "/master-data/machine-capability", icon: "Wrench" }
      ]
    }
  ]
};

export const NAVIGATION_SECTIONS = [
  "Dashboard",
  "Planning",
  "Production",
  "Warehouse",
  "Quality",
  "Maintenance",
  "CI & Improvement",
  "Reports & Administration"
];

export function getNavigationSection(item) {
  if (!item) return "Reports & Administration";
  const target = `${item.group || ""} ${item.label || ""} ${item.path || ""}`.toLowerCase();

  if (target.includes("dashboard") || target.includes("command-center") || target.includes("/dashboard")) return "Dashboard";
  if (target.includes("planner") || target.includes("demand") || target.includes("forecast") || target.includes("mrp") || target.includes("aps") || target.includes("schedule") || target.includes("reservation")) return "Planning";
  if (target.includes("production") || target.includes("operator") || target.includes("linelead") || target.includes("shift") || target.includes("recovery") || target.includes("my-jobs") || target.includes("work-instructions") || target.includes("downtime") || target.includes("line output") || target.includes("hourly output") || target.includes("setup") || target.includes("operators") || target.includes("alerts & help")) return "Production";
  if (target.includes("warehouse") || target.includes("inventory") || target.includes("receiving") || target.includes("picking") || target.includes("shipping") || target.includes("supplier") || target.includes("purchas") || target.includes("stock") || target.includes("traceability")) return "Warehouse";
  if (target.includes("quality") || target.includes("sanitation") || target.includes("pre-op") || target.includes("ccp") || target.includes("qa") || target.includes("hold") || target.includes("disposition") || target.includes("allergen")) return "Quality";
  if (target.includes("maintain") || target.includes("cmms") || target.includes("work order") || target.includes("breakdown") || target.includes("asset") || target.includes("calibration") || target.includes("troubleshoot")) return "Maintenance";
  if (target.includes("ci") || target.includes("improve") || target.includes("kaizen") || target.includes("rca") || target.includes("capa") || target.includes("loss") || target.includes("reliability")) return "CI & Improvement";
  return "Reports & Administration";
}

function normalizeRoleId(roleCode) {
  const code = String(roleCode || "").toLowerCase().trim();
  if (!code) return "";
  if (code === "master_admin") return "master_admin";
  if (["admin", "company_admin", "system_admin", "super_admin"].includes(code)) return "admin";
  return code;
}

function parseJwtPayload(token) {
  try {
    const parts = String(token || "").split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

function isJwtExpired(token) {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return false;
  return payload.exp * 1000 <= Date.now();
}

function isExplicitAuthRejection(err) {
  const status = err?.status;
  const code = String(err?.code || err?.data?.error?.code || "").toUpperCase();
  const msg = String(err?.message || "");
  if (status === 401 || status === 403) return true;
  if ([
    "UNAUTHORIZED",
    "INVALID_TOKEN",
    "INVALID_IDENTITY",
    "TENANT_INACTIVE",
    "TENANT_SUSPENDED",
    "ACCOUNT_SUSPENDED",
    "ACCOUNT_DEACTIVATED"
  ].includes(code)) {
    return true;
  }
  return /no authenticated identity/i.test(msg);
}

const RoleContext = createContext();

export function RoleProvider({ children }) {
  const [currentRole, setCurrentRole] = useState(() => {
    const saved = localStorage.getItem("flowstate_current_role");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id) {
          const base = ROLES.find((r) => r.id === parsed.id) || ROLES[1];
          return {
            ...base,
            ...parsed,
            user: parsed.user || base.user,
          };
        }
      } catch (err) {
        console.warn("Could not parse saved role:", err);
      }
    }
    return ROLES.find((r) => r.id === "admin") || ROLES[1]; // Default: admin
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authenticatedRoleId, setAuthenticatedRoleId] = useState(null);

  useEffect(() => {
    if (currentRole) {
      localStorage.setItem("flowstate_current_role", JSON.stringify(currentRole));
      if (currentRole.user) {
        localStorage.setItem("flowstate_user_profile", JSON.stringify(currentRole.user));
      }
    }
  }, [currentRole]);

  // Treat persisted UI flags as hints only. A protected route is available only
  // after the server confirms the bearer token and returns its current identity.
  useEffect(() => {
    let isMounted = true;
    const syncSession = async () => {
      const token = apiClient.getToken();
      if (!token || isJwtExpired(token)) {
        if (token) apiClient.setToken(null);
        sessionStorage.removeItem("flowstate_auth");
        localStorage.removeItem("flowstate_auth");
        if (isMounted) {
          setIsAuthenticated(false);
          setAuthenticatedRoleId(null);
          setAuthReady(true);
        }
        return;
      }
      try {
        const res = await apiClient.get("/auth/me");
        const data = res?.data || res;
        if (!data?.user?.id || !data?.user?.role) throw new Error("The server returned no authenticated identity");
        if (isMounted) {
          const t = data.tenant;
          const roleCode = String(data.user.role).toLowerCase();
          const roleId = data.user.isMasterAdmin === true ? "master_admin" : normalizeRoleId(roleCode);
          const baseRole = ROLES.find((r) => r.id === roleId);
          const role = baseRole || {
            id: roleId,
            label: data.user.roleName || roleCode,
            defaultRoute: "/dashboard",
            module: "",
            user: {},
          };

          let savedPerspectiveRole = null;
          try {
            const rawSaved = localStorage.getItem("flowstate_current_role");
            const parsedSaved = rawSaved ? JSON.parse(rawSaved) : null;
            const canKeepPerspective =
              parsedSaved?.id &&
              (roleId === "master_admin" || (roleId === "admin" && parsedSaved.id !== "master_admin"));
            if (canKeepPerspective) {
              savedPerspectiveRole = ROLES.find((r) => r.id === parsedSaved.id) || null;
            }
          } catch {
            // ignore
          }

          const effectiveRole = savedPerspectiveRole || role;
          setCurrentRole((prev) => ({
            ...effectiveRole,
            user: {
              ...effectiveRole.user,
              id: data.user.id,
              email: data.user.email,
              name: data.user.name || `${data.user.firstName || ""} ${data.user.lastName || ""}`.trim() || effectiveRole.user?.name,
              role: data.user.roleName || effectiveRole.label,
              tenant: t || prev?.user?.tenant || null,
              company: t?.name || prev?.user?.company || "",
              companyName: t?.name || prev?.user?.companyName || "",
              createdAt: data.user.createdAt || t?.createdAt || prev?.user?.createdAt,
            },
          }));
          setAuthenticatedRoleId(roleId);
          setIsAuthenticated(true);
          sessionStorage.setItem("flowstate_auth", "true");
          localStorage.setItem("flowstate_auth", "true");
          if (t) {
            if (t.name) localStorage.setItem("maintenx_tenant_name", t.name);
            if (t.id) localStorage.setItem("maintenx_tenant_id", t.id);
            if (t.createdAt) localStorage.setItem("maintenx_tenant_created", t.createdAt);
            if (t.plan) localStorage.setItem("maintenx_tenant_plan", t.plan);
            if (t.modules) localStorage.setItem("maintenx_tenant_modules", JSON.stringify(t.modules));
            if (t.subscriptionExpiryDate) localStorage.setItem("maintenx_trial_end", t.subscriptionExpiryDate);
            if (t.subscriptionStatus) localStorage.setItem("maintenx_subscription_status", t.subscriptionStatus);

          }
        }
      } catch (err) {
        const currentToken = apiClient.getToken();
        const jwtPayload = currentToken ? parseJwtPayload(currentToken) : null;
        const hasAuthFlag =
          localStorage.getItem("flowstate_auth") === "true" ||
          sessionStorage.getItem("flowstate_auth") === "true";

        let savedRoleId = "";
        try {
          const parsedSaved = JSON.parse(localStorage.getItem("flowstate_current_role") || "null");
          savedRoleId = parsedSaved?.id || "";
        } catch {
          // ignore
        }

        const fallbackRoleId = normalizeRoleId(
          jwtPayload?.isMasterAdmin ? "master_admin" : (jwtPayload?.role || savedRoleId)
        );

        // Only wipe the persisted session when the server explicitly rejects the token/identity.
        // Transient network errors or 5xx cold-starts should not log the user out on refresh.
        if (!isExplicitAuthRejection(err) && currentToken && !isJwtExpired(currentToken) && fallbackRoleId && (hasAuthFlag || savedRoleId)) {
          console.warn("Session verification deferred due to transient error:", err?.message || err);
          if (isMounted) {
            setAuthenticatedRoleId(fallbackRoleId);
            setIsAuthenticated(true);
          }
        } else {
          apiClient.setToken(null);
          sessionStorage.removeItem("flowstate_auth");
          localStorage.removeItem("flowstate_auth");
          localStorage.removeItem("flowstate_current_role");
          localStorage.removeItem("flowstate_user_profile");
          if (isMounted) setIsAuthenticated(false);
          if (isMounted) setAuthenticatedRoleId(null);
        }
      } finally {
        if (isMounted) setAuthReady(true);
      }
    };
    syncSession();
    return () => { isMounted = false; };
  }, []);

  const setRoleById = (roleId) => {
    if (isAuthenticated) {
      if (roleId === "master_admin" && authenticatedRoleId !== "master_admin") {
        return;
      }
      if (roleId === "admin" && !["admin", "master_admin"].includes(authenticatedRoleId)) {
        return;
      }
      if (!["admin", "master_admin"].includes(authenticatedRoleId) && roleId !== authenticatedRoleId) {
        return;
      }
    }
    const found = ROLES.find((r) => r.id === roleId);
    if (found) {
      const tenantObj = currentRole?.user?.tenant || (localStorage.getItem("maintenx_tenant_name") ? {
        id: localStorage.getItem("maintenx_tenant_id"),
        name: localStorage.getItem("maintenx_tenant_name"),
        plan: localStorage.getItem("maintenx_tenant_plan"),
        createdAt: localStorage.getItem("maintenx_tenant_created"),
        hasSubscription: localStorage.getItem("maintenx_subscription_status") === "ACTIVE",
        subscriptionStatus: localStorage.getItem("maintenx_subscription_status"),
        modules: (() => {
          try { return JSON.parse(localStorage.getItem("maintenx_tenant_modules") || "null"); } catch { return null; }
        })()
      } : null);

      const mergedRole = {
        ...found,
        user: {
          ...found.user,
          tenant: tenantObj,
          company: tenantObj?.name || currentRole?.user?.company || found.user?.company,
          companyName: tenantObj?.name || currentRole?.user?.companyName || found.user?.company,
          createdAt: currentRole?.user?.createdAt || tenantObj?.createdAt || found.user?.createdAt,
        }
      };
      setCurrentRole(mergedRole);
      localStorage.setItem("flowstate_current_role", JSON.stringify(mergedRole));
      if (mergedRole.user) {
        localStorage.setItem("flowstate_user_profile", JSON.stringify(mergedRole.user));
      }
    }
  };

  const login = (roleId) => {
    const found = ROLES.find((r) => r.id === roleId) || ROLES.find((r) => r.id === "admin") || ROLES[1];
    setCurrentRole(found);
    return found;
  };

  const loginWithCredentials = async (email, password, _requestedRoleId) => {
    try {
      const response = await authService.login(email, password);

      const authData = (response?.data && response?.data?.user) ? response.data : response;
      const userObj = authData?.user;
      const tenantObj = authData?.tenant;
      const tokenVal = authData?.token || response?.token;

      if (!tokenVal || !userObj?.id || !userObj?.role) throw new Error("Login did not return a valid authenticated session");
      apiClient.setToken(tokenVal);

      // Wipe stale demo/tenant cache keys from localStorage
      const staleKeys = [
        "admin_users",
        "mx_admin_users",
        "mx_master_companies",
        "mx_master_plants",
        "mx_master_departments",
        "mx_master_workcenters",
        "mx_master_lines",
        "mx_master_skus",
        "mx_master_boms",
        "mx_master_assets",
        "mx_master_audit_logs",
        "mx_master_families",
        "mx_master_uoms",
        "mx_master_pack_configs",
        "mx_master_shelflife",
        "mx_master_csm",
        "mx_master_operations",
        "mx_master_routings",
        "mx_master_line_targets",
        "mx_master_changeovers",
        "mx_master_sanitation",
        "mx_master_allergens",
        "mx_master_labour_standards",
        "mx_master_employees",
        "mx_master_training",
        "mx_master_quality_specs",
        "mx_master_storage",
        "mx_master_permissions"
      ];
      staleKeys.forEach(k => localStorage.removeItem(k));

      if (tenantObj?.name) {
        localStorage.setItem("maintenx_tenant_name", tenantObj.name);
        if (tenantObj.id) localStorage.setItem("maintenx_tenant_id", tenantObj.id);
        localStorage.setItem("mx_current_company_name", tenantObj.name);
        if (tenantObj.createdAt) localStorage.setItem("maintenx_tenant_created", tenantObj.createdAt);
        if (tenantObj.plan) localStorage.setItem("maintenx_tenant_plan", tenantObj.plan);
        if (tenantObj.subscription?.currentPeriodEnd || tenantObj.subscriptionExpiryDate) {
          localStorage.setItem("maintenx_trial_end", tenantObj.subscription?.currentPeriodEnd || tenantObj.subscriptionExpiryDate);
        }
        if (tenantObj.subscriptionStatus) {
          localStorage.setItem("maintenx_subscription_status", tenantObj.subscriptionStatus);
        }
        if (tenantObj.modules) {
          localStorage.setItem("maintenx_tenant_modules", JSON.stringify(tenantObj.modules));
        }
      } else {
        localStorage.removeItem("maintenx_tenant_name");
        localStorage.removeItem("maintenx_tenant_id");
        localStorage.removeItem("mx_current_company_name");
        localStorage.removeItem("maintenx_tenant_created");
        localStorage.removeItem("maintenx_trial_end");
        localStorage.removeItem("maintenx_subscription_status");
        localStorage.removeItem("maintenx_tenant_plan");
        localStorage.removeItem("maintenx_tenant_modules");
      }

      window.dispatchEvent(new CustomEvent("maintenx:tenant_changed", { detail: tenantObj }));

      // Prioritize the role assigned in PostgreSQL
      const backendRoleCode = String(userObj.role).toLowerCase();
      const targetRoleId = userObj.isMasterAdmin === true ? "master_admin" : normalizeRoleId(backendRoleCode);
      const found = ROLES.find((r) => r.id === targetRoleId) || {
        id: targetRoleId,
        label: userObj.roleName || backendRoleCode,
        defaultRoute: "/dashboard",
        module: "",
        user: {},
      };

      const tenantName = tenantObj?.name || localStorage.getItem("maintenx_tenant_name") || found.user?.company || "";

      const mergedRole = {
        ...found,
        user: userObj ? {
          id: userObj.id,
          name: `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim() || userObj.name || found.user?.name,
          email: userObj.email || found.user?.email,
          role: userObj.roleName || found.label || backendRoleCode,
          avatar: `${userObj.firstName?.charAt(0) || ""}${userObj.lastName?.charAt(0) || ""}`.toUpperCase() || found.user?.avatar || "GA",
          plant: found.user?.plant || (tenantName ? `${tenantName} Facility` : "Main Facility"),
          company: tenantName || found.user?.company || "MaintenX OS",
          companyName: tenantName || found.user?.company || "MaintenX OS",
          tenant: tenantObj,
          createdAt: userObj.createdAt || tenantObj?.createdAt || new Date().toISOString(),
        } : found.user
      };

      setCurrentRole(mergedRole);
      setIsAuthenticated(true);
      setAuthReady(true);
      setAuthenticatedRoleId(targetRoleId);
      sessionStorage.setItem("flowstate_auth", "true");
      localStorage.setItem("flowstate_auth", "true");
      localStorage.setItem("flowstate_current_role", JSON.stringify(mergedRole));
      if (mergedRole.user) {
        localStorage.setItem("flowstate_user_profile", JSON.stringify(mergedRole.user));
      }
      return { success: true, user: mergedRole.user, role: mergedRole };
    } catch (err) {
      apiClient.setToken(null);
      setIsAuthenticated(false);
      setAuthReady(true);
      setAuthenticatedRoleId(null);
      sessionStorage.removeItem("flowstate_auth");
      localStorage.removeItem("flowstate_auth");
      console.warn("Backend authentication failed:", err.message);
      // Re-throw with preserved code and data so Login page can catch and show explicit error without granting dashboard access
      const customErr = new Error(err?.data?.error?.message || err?.message || "Invalid email or password");
      customErr.code = err?.code || err?.data?.error?.code;
      customErr.data = err?.data;
      throw customErr;
    }
  };

  const digitalSignOff = async (pin, meaning, comments = "") => {
    return await authService.digitalSignOff(pin, meaning, comments);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore
    } finally {
      setIsAuthenticated(false);
      setAuthenticatedRoleId(null);
      setAuthReady(true);
      sessionStorage.removeItem("flowstate_auth");
      sessionStorage.removeItem("maintenx_redirect_after_login");
      localStorage.removeItem("flowstate_auth");
      localStorage.removeItem("flowstate_current_role");
      localStorage.removeItem("flowstate_user_profile");
      localStorage.removeItem("maintenx_auth_token");
      localStorage.removeItem("flowstate_token");
      setCurrentRole(ROLES.find((r) => r.id === "admin") || ROLES[1]);
      const staleKeys = [
        "admin_users",
        "mx_admin_users",
        "maintenx_tenant_name",
        "maintenx_tenant_id",
        "maintenx_tenant_plan",
        "maintenx_tenant_created",
        "maintenx_subscription_status",
        "maintenx_trial_end",
        "maintenx_tenant_modules",
        "mx_current_company_name",
        "mx_master_companies",
        "mx_master_plants",
        "mx_master_departments",
        "mx_master_workcenters",
        "mx_master_lines",
        "mx_master_skus",
        "mx_master_boms",
        "mx_master_assets",
        "mx_master_audit_logs",
        "mx_master_families",
        "mx_master_uoms",
        "mx_master_pack_configs",
        "mx_master_shelflife",
        "mx_master_csm",
        "mx_master_operations",
        "mx_master_routings",
        "mx_master_line_targets",
        "mx_master_changeovers",
        "mx_master_sanitation",
        "mx_master_allergens",
        "mx_master_labour_standards",
        "mx_master_employees",
        "mx_master_training",
        "mx_master_quality_specs",
        "mx_master_storage",
        "mx_master_permissions",
        "flowstate_assets",
        "flowstate_asset_hierarchy",
        "flowstate_work_orders",
        "flowstate_pm_plans",
        "flowstate_pm_schedules",
        "flowstate_checklists",
        "flowstate_checklists_v2",
        "flowstate_checklist_history",
        "flowstate_breakdowns",
        "flowstate_solutions",
        "flowstate_spare_parts",
        "flowstate_parts_requests",
        "flowstate_calibrations",
        "flowstate_calibration_history",
        "flowstate_failure_codes",
        "flowstate_employees",
        "flowstate_notifications",
        "flowstate_inventory_lots",
        "flowstate_planning_versions",
        "flowstate_planning_schedules",
        "flowstate_planning_reservations",
        "flowstate_quality_checks",
        "flowstate_deviations",
        "flowstate_exceptions"
      ];
      staleKeys.forEach(k => localStorage.removeItem(k));
      window.dispatchEvent(new CustomEvent("maintenx:tenant_changed", { detail: null }));
    }
  };

  const isModuleEnabled = (moduleKey) => {
    if (!moduleKey || moduleKey === "admin") return true;
    if (currentRole?.id === "master_admin" || currentRole?.id === "admin") return true;

    // 1. Direct tenant modules on current role user if explicitly configured
    let tenantModules = currentRole?.user?.tenant?.modules || currentRole?.user?.modules;
    if (!tenantModules) {
      try {
        const saved = localStorage.getItem("maintenx_tenant_modules");
        if (saved) tenantModules = JSON.parse(saved);
      } catch (e) { }
    }

    if (tenantModules && typeof tenantModules === "object" && Object.keys(tenantModules).length > 0) {
      if (tenantModules[moduleKey] !== undefined) {
        return Boolean(tenantModules[moduleKey]);
      }
    }

    // 2. Canonical Plan Fallback
    const plan = (currentRole?.user?.tenant?.plan || currentRole?.user?.plan || localStorage.getItem("maintenx_tenant_plan") || "Plant Pilot").toLowerCase().trim();
    const CANONICAL_PLAN_MODULES = {
      "plant pilot": ["produce"],
      "pilot": ["produce"],
      "trial": ["produce"],
      "starter": ["produce", "verify"],
      "individual modules": ["produce", "verify"],
      "bundles": ["plan", "produce", "verify", "maintain", "move"],
      "standard": ["plan", "produce", "verify", "maintain", "move"],
      "advanced": ["plan", "produce", "verify", "maintain", "move"],
      "enterprise": ["plan", "produce", "verify", "maintain", "move", "people", "improve", "intelligence"],
      "maintenx os complete": ["plan", "produce", "verify", "maintain", "move", "people", "improve", "intelligence"],
    };

    const allowed = CANONICAL_PLAN_MODULES[plan] || (
      plan.includes("complete") || plan.includes("enterprise")
        ? ["plan", "produce", "verify", "maintain", "move", "people", "improve", "intelligence"]
        : plan.includes("bundle")
          ? ["plan", "produce", "verify", "maintain", "move"]
          : plan.includes("individual") || plan.includes("starter")
            ? ["produce", "verify"]
            : ["produce"]
    );

    return allowed.includes(moduleKey);
  };

  const upgradePlan = async (planId) => {
    try {
      const res = await apiClient.post("/billing/upgrade", { planId });
      const data = res?.data || res;
      if (data?.tenant) {
        const t = data.tenant;
        if (t.name) localStorage.setItem("maintenx_tenant_name", t.name);
        if (t.id) localStorage.setItem("maintenx_tenant_id", t.id);
        if (t.plan) localStorage.setItem("maintenx_tenant_plan", t.plan);
        if (t.modules) localStorage.setItem("maintenx_tenant_modules", JSON.stringify(t.modules));
        if (data.subscription?.currentPeriodEnd) {
          localStorage.setItem("maintenx_trial_end", data.subscription.currentPeriodEnd);
        }
        if (data.subscription?.status) {
          localStorage.setItem("maintenx_subscription_status", data.subscription.status);
        }

        setCurrentRole(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            user: {
              ...prev.user,
              tenant: {
                ...prev.user?.tenant,
                ...t,
                modules: t.modules,
                subscription: data.subscription,
                hasSubscription: true,
                subscriptionStatus: "ACTIVE",
              },
            },
          };
        });

        window.dispatchEvent(new CustomEvent("maintenx:plan_upgraded", { detail: data }));
      }
      return data;
    } catch (err) {
      console.error("Failed to upgrade plan:", err);
      throw err;
    }
  };

  const getPathModule = (path) => {
    if (!path) return null;
    const p = path.toLowerCase();
    if (p.startsWith("/planner") || p.startsWith("/planning")) return "plan";
    if (p.startsWith("/quality")) return "verify";
    if (
      p.startsWith("/maintenance") ||
      p.startsWith("/work-orders") ||
      p.startsWith("/breakdowns") ||
      p.startsWith("/pm") ||
      p.startsWith("/spare-parts") ||
      p.startsWith("/calibration") ||
      p.startsWith("/troubleshooting") ||
      p.startsWith("/cmms")
    )
      return "maintain";
    if (p.startsWith("/warehouse") || p.startsWith("/inventory")) return "move";
    if (p.startsWith("/labour") || p.startsWith("/staffing") || p.startsWith("/people")) return "people";
    if (p.startsWith("/ci") || p.startsWith("/rca") || p.startsWith("/capa") || p.startsWith("/rca-capa")) return "improve";
    if (
      p.startsWith("/executive") ||
      p.startsWith("/command-center") ||
      p.startsWith("/oee-performance") ||
      p.startsWith("/kpi-analytics") ||
      p.startsWith("/ai-analytics")
    )
      return "intelligence";
    if (
      p.startsWith("/production") ||
      p.startsWith("/operator") ||
      p.startsWith("/linelead") ||
      p.startsWith("/supervisor")
    )
      return "produce";
    return null;
  };

  const canAccessPath = (path) => {
    if (!currentRole) return true;

    const rawClean = path.split("?")[0].split("#")[0];
    let cleanPath = rawClean;
    try {
      cleanPath = decodeURIComponent(rawClean);
    } catch (_) { }
    const normalizedPath = cleanPath.toLowerCase().replace(/\s+/g, "-");

    if (currentRole.id === "admin" || currentRole.id === "master_admin") {
      const adminAllowedPrefixes = [
        "/dashboard",
        "/admin",
        "/users",
        "/roles",
        "/organization",
        "/master-data",
        "/integrations",
        "/data-health",
        "/security",
        "/configuration",
        "/audit-logs",
        "/migration",
        "/system-reports",
        "/support",
        "/governance",
        "/audit",
        "/pricing",
        "/notifications",
        "/profile",
        "/app",
        "/",
      ];
      if (currentRole.id === "master_admin") {
        adminAllowedPrefixes.push("/master");
      }
      return adminAllowedPrefixes.some((p) => {
        if (p === "/") return cleanPath === "/";
        const normP = p.toLowerCase();
        return cleanPath === p || cleanPath.startsWith(`${p}/`) || normalizedPath === normP || normalizedPath.startsWith(`${normP}/`);
      });
    }

    // Enforce subscription plan module entitlement only if explicitly disabled
    const requiredModule = getPathModule(path);
    if (requiredModule && typeof isModuleEnabled === "function" && isModuleEnabled(requiredModule) === false) {
      return false;
    }

    const config = NAVIGATION_CONFIG[currentRole.id];
    if (!config) return false;

    const allowedPaths = [
      "/dashboard",
      "/profile",
      "/notifications",
      "/app",
      "/"
    ];

    config.forEach((item) => {
      if (item.group) {
        item.items.forEach((subItem) => {
          allowedPaths.push(subItem.path);
        });
      } else {
        allowedPaths.push(item.path);
      }
    });

    if (currentRole.defaultRoute) {
      allowedPaths.push(currentRole.defaultRoute);
    }

    // Direct module aliases across roles
    if (currentRole.id === "maintenance") {
      allowedPaths.push("/work-orders", "/assets", "/breakdowns", "/pm", "/spare-parts", "/calibration", "/troubleshooting", "/cmms", "/ci", "/maintenance", "/warehouse/traceability", "/traceability");
    } else if (currentRole.id === "plant_manager") {
      allowedPaths.push(
        "/work-orders", "/assets", "/breakdowns", "/pm", "/spare-parts", "/calibration", "/troubleshooting",
        "/planning", "/production", "/quality", "/inventory", "/labour", "/maintenance", "/performance",
        "/cmms", "/master-data", "/reports", "/governance", "/migration", "/supervisor", "/people",
        "/command-center", "/traceability", "/warehouse", "/ci", "/rca", "/capa", "/rca-capa", "/costing",
        "/executive", "/organization", "/exception-control-tower", "/exceptions", "/control-tower",
        "/oee-performance", "/kpi-analytics", "/ai-analytics"
      );
    } else if (currentRole.id === "ci_engineer") {
      allowedPaths.push("/ci", "/quality", "/rca", "/capa", "/traceability", "/exception-control-tower", "/exceptions", "/control-tower");
    } else if (currentRole.id === "executive") {
      allowedPaths.push("/production", "/ci/reliability", "/ci/projects/savings", "/quality", "/ci/reports", "/costing", "/executive", "/traceability", "/exception-control-tower", "/exceptions", "/control-tower");
    } else if (currentRole.id === "planner") {
      allowedPaths.push("/planner", "/planning", "/traceability");
    } else if (currentRole.id === "warehouse") {
      allowedPaths.push("/warehouse", "/inventory", "/traceability");
    } else if (currentRole.id === "quality") {
      allowedPaths.push("/quality", "/traceability", "/exception-control-tower", "/exceptions", "/control-tower", "/maintenance/breakdowns");
    } else if (currentRole.id === "supervisor") {
      allowedPaths.push("/supervisor", "/labour", "/traceability", "/production", "/exception-control-tower", "/exceptions", "/control-tower");
    } else if (currentRole.id === "line_lead") {
      allowedPaths.push("/linelead", "/traceability", "/exception-control-tower", "/exceptions", "/control-tower");
    } else if (currentRole.id === "operator") {
      allowedPaths.push("/operator");
    }

    return allowedPaths.some((p) => {
      if (p === "/") return cleanPath === "/";
      const normP = p.toLowerCase().replace(/\s+/g, "-");
      return cleanPath.startsWith(p) || normalizedPath.startsWith(normP);
    });
  };

  const updateCurrentUserProfile = (updates) => {
    setCurrentRole((prev) => {
      if (!prev) return prev;
      const updatedUser = {
        ...prev.user,
        ...updates
      };
      const updated = {
        ...prev,
        user: updatedUser
      };
      try {
        localStorage.setItem("flowstate_current_role", JSON.stringify(updated));
        localStorage.setItem("flowstate_user_profile", JSON.stringify(updatedUser));
      } catch (e) {
        // ignore
      }
      return updated;
    });
  };

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        setRoleById,
        updateCurrentUserProfile,
        ROLES,
        canAccessPath,
        isModuleEnabled,
        isAuthenticated,
        authReady,
        authenticatedRoleId,
        login,
        loginWithCredentials,
        digitalSignOff,
        logout,
        upgradePlan,
        NAVIGATION_CONFIG
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);

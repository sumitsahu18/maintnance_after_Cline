import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { usePlanning } from "../../context/PlanningContext";
import { useProduction } from "../../context/ProductionContext";
import { useMasterData } from "../../context/MasterDataContext";
import planningService from "../../services/planningService";
import {
  TrendingUp,
  CalendarRange,
  Layers,
  AlertTriangle,
  ShoppingBag,
  ShieldAlert,
  ChevronRight,
  Factory,
  Boxes,
  CheckCircle2,
  Clock,
  ArrowRight,
  RefreshCw
} from "lucide-react";
import { Card } from "../../components/common/Card";
import { StatCard } from "../../components/common/StatCard";
import { Badge } from "../../components/common/Badge";
import { Button } from "../../components/common/Button";

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
      <span style={{ color: "#B27E33", fontSize: "10px", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}>{eyebrow}</span>
      <h2 style={{ margin: 0, color: "var(--text-primary)", fontSize: "16px", fontWeight: 800 }}>{title}</h2>
      {description && <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>{description}</span>}
    </div>
  );
}

export function PlannerDashboard() {
  const navigate = useNavigate();
  const { addToast } = useApp();
  const planningContext = usePlanning();
  const productionContext = useProduction();
  const masterDataContext = useMasterData();

  const {
    demandOrders = [],
    mrpCalculations = [],
    capacityCalculations = [],
    schedules = [],
    materialReservations = [],
    scheduleVersions = [],
    validateActiveSchedule = {},
  } = planningContext || {};
  const { productionOrders = [] } = productionContext || {};

  const [loading, setLoading] = useState(true);
  const [apiData, setApiData] = useState(null);
  const [loadError, setLoadError] = useState("");

  const fetchDashboardData = useCallback(async (showToast = false) => {
    try {
      setLoading(true);
      setLoadError("");
      const res = await planningService.getDashboardSummary();
      if (res && res.metrics) {
        setApiData(res);
        setLoadError("");
        if (showToast) {
          addToast("Planning Overview refreshed from live backend API", "success");
        }
      } else {
        setLoadError("The planning summary returned no live metrics. Showing available planning context.");
      }
    } catch (err) {
      console.warn("Backend planner dashboard summary fallback:", err);
      setLoadError("Live planning data could not be loaded. Showing available planning context.");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchDashboardData(false);
  }, [fetchDashboardData]);

  const dashboard = apiData || {};
  const metrics = dashboard?.metrics || {};
  const customerDemandSummary = Array.isArray(dashboard?.customerDemandSummary) ? dashboard.customerDemandSummary : [];
  const materialShortageAlerts = Array.isArray(dashboard?.materialShortageAlerts) ? dashboard.materialShortageAlerts : [];
  const scheduleLines = Array.isArray(dashboard?.productionScheduleOverview?.lines) ? dashboard.productionScheduleOverview.lines : [];
  const scheduleRuns = Array.isArray(dashboard?.productionScheduleOverview?.schedules) ? dashboard.productionScheduleOverview.schedules : [];
  const productionOrderStatus = Array.isArray(dashboard?.productionOrderStatus) ? dashboard.productionOrderStatus : [];
  const shipmentStatus = Array.isArray(dashboard?.shipmentStatus) ? dashboard.shipmentStatus : [];
  const openOrdersFallback = demandOrders.filter((d) => !["Cancelled", "Fulfilled"].includes(d.status));
  const openDemandVolume = Number(metrics.openDemandVolume) || openOrdersFallback.reduce((sum, d) => sum + (Number(d.quantity) || 0), 0);
  const openOrdersCount = metrics.openOrdersCount != null ? Number(metrics.openOrdersCount) : openOrdersFallback.length;
  const activeRequisitionsCount = metrics.activeRequisitionsCount ?? openOrdersCount;

  const shortagesCount = metrics.shortagesCount ?? mrpCalculations.filter((m) => m.shortage > 0).length;
  const conflictsCount = metrics.conflictsCount ?? capacityCalculations.filter((c) => c.hasConflict).length;

  const totalForecastVolume = Number(metrics.totalForecastVolume) || 0;
  const forecastsCount = Number(metrics.forecastsCount) || 0;
  const forecastUom = metrics.forecastUom || "Units";

  const mrpCalculations = Array.isArray(planningContext?.mrpCalculations) ? planningContext.mrpCalculations : [];
  const capacityCalculations = Array.isArray(planningContext?.capacityCalculations) ? planningContext.capacityCalculations : [];
  const productionOrders = Array.isArray(planningContext?.productionOrders) ? planningContext.productionOrders : [];
  const schedules = Array.isArray(planningContext?.schedules) ? planningContext.schedules : [];
  const materialReservations = Array.isArray(planningContext?.materialReservations) ? planningContext.materialReservations : [];
  const scheduleVersions = Array.isArray(planningContext?.scheduleVersions) ? planningContext.scheduleVersions : [];
  const validateActiveSchedule = planningContext?.validateActiveSchedule || null;

  const avgLineUtil = metrics.avgLineUtil ?? (
    capacityCalculations.length > 0
      ? Math.round(capacityCalculations.reduce((sum, c) => sum + (c.utilizationPercent || 0), 0) / capacityCalculations.length)
      : 0
  );

  const prodOrdersCount = metrics.productionOrdersCount ?? productionOrders.length;
  const schedulesCount = metrics.apsSchedulesCount ?? apiData?.productionScheduleOverview?.schedules?.length ?? schedules.length;
  const materialAllocationsCount = metrics.materialAllocationsCount ?? materialReservations.length;
  const unreservedMaterialsCount = metrics.unreservedMaterialsCount ?? materialReservations.filter((r) => r.status === "Partially Reserved" || r.status === "Unreserved").length;

  const resolvedPubVer = apiData?.activePublishedVersion ?? (metrics.activePublishedVersion && metrics.activePublishedVersion !== "None" ? metrics.activePublishedVersion : null);
  const activePublishedVer = resolvedPubVer ?? scheduleVersions.find((v) => v.status === "Published")?.versionId ?? null;
  const validationStatus = metrics.validationGateStatus ?? (validateActiveSchedule?.isPublishable ? "VALIDATED" : "CHECK REQUIRED");
  const validationScore = metrics.validationScore ?? `${validateActiveSchedule?.passCount ?? 0}/${validateActiveSchedule?.checks?.length ?? 0} Passed`;

  const mrpAllocations = Array.isArray(apiData?.mrpAllocations)
    ? apiData.mrpAllocations
    : Array.isArray(apiData?.materialShortageAlerts)
    ? apiData.materialShortageAlerts.map((m) => ({
        item: `${m.materialName || m.name} (${m.skuCode})`,
        status: Number(m.netShortage ?? m.shortage ?? 0) > 0
          ? `Shortage: ${Number(m.netShortage ?? m.shortage).toLocaleString()} ${m.uom || "Units"}`
          : "Stock Sufficient",
        hasShortage: Number(m.netShortage ?? m.shortage ?? 0) > 0,
      }))
    : [];
  const capacityLines = Array.isArray(apiData?.capacityOverview?.lines)
    ? apiData.capacityOverview.lines
    : Array.isArray(apiData?.productionScheduleOverview?.lines)
    ? apiData.productionScheduleOverview.lines
    : capacityCalculations;
  const publishedVersionLabel = apiData?.capacityOverview?.publishedVersion ?? (activePublishedVer ? `Version ${activePublishedVer} Published` : "No Published Version");
  return (
    <div className="planner-dashboard-page" style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%", maxWidth: "1600px", margin: "0 auto", minWidth: 0, paddingBottom: "40px" }}>
      {/* Header and Horizon Toggle */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <div style={{ minWidth: "min(100%, 240px)", flex: 1 }}>
          <h1 style={{ fontSize: "clamp(22px, 4vw, 30px)", fontWeight: 850, color: "var(--text-primary)", letterSpacing: "-0.5px", lineHeight: 1.15, margin: 0 }}>
            Planning Overview
          </h1>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <Button 
            variant="outline" 
            size="sm" 
            icon={RefreshCw} 
            onClick={() => {
              fetchDashboardData(true);
            }} 
            loading={loading}
          >
            Refresh
          </Button>
        </div>
      </div>

      {loadError && <div role="status" style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 14px", borderRadius: "10px", backgroundColor: "rgba(217, 119, 6, 0.08)", color: "#92400E", fontSize: "12px" }}><AlertTriangle size={15} /><span>{loadError}</span></div>}


      <div
        className="kpi-grid-responsive grid-4"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
          gap: "14px",
          width: "100%",
          minWidth: 0
        }}
      >
        <div onClick={() => navigate("/planner/demand/customer-orders")} style={{ cursor: "pointer" }}>
          <StatCard
            title="CUSTOMER ORDERS"
            value={`${Math.round(openDemandVolume).toLocaleString()} Units`}
            description={`${activeRequisitionsCount} active orders`}
            icon={ShoppingBag}
            colorVariant="cyan"
          />
        </div>

        <div onClick={() => navigate("/planner/material-reservation")} style={{ cursor: "pointer" }}>
          <StatCard
            title="MATERIAL SHORTAGES"
            value={`${shortagesCount} Low Items`}
            description={shortagesCount > 0 ? "Purchase order needed" : "All materials in stock"}
            icon={AlertTriangle}
            colorVariant={shortagesCount > 0 ? "rose" : "emerald"}
          />
        </div>

        <div onClick={() => navigate("/planner/production-orders")} style={{ cursor: "pointer" }}>
          <StatCard
            title="LINE CAPACITY USED"
            value={`${avgLineUtil}% Used`}
            description={`${conflictsCount} overloaded lines`}
            icon={CalendarRange}
            colorVariant={conflictsCount > 0 ? "rose" : "amber"}
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))", gap: "12px", width: "100%" }}>
        <div onClick={() => navigate("/planner/production-orders")} style={{ cursor: "pointer" }}>
          <StatCard title="Planned production orders" value={prodOrdersCount.toLocaleString()} unit="Orders" description="Current planning order volume" icon={Factory} colorVariant="cyan" />
        </div>
        <div onClick={() => navigate("/planner/production-orders")} style={{ cursor: "pointer" }}>
          <StatCard title="Scheduled orders" value={schedulesCount.toLocaleString()} unit="Schedules" description={activePublishedVer ? "Published schedule available" : "No published schedule"} icon={CalendarRange} colorVariant={activePublishedVer ? "emerald" : "amber"} />
        </div>
        <div onClick={() => navigate("/planner/material-reservation")} style={{ cursor: "pointer" }}>
          <StatCard title="Material readiness" value={`${materialAllocationsCount - unreservedMaterialsCount}/${materialAllocationsCount}`} unit="Reserved" description={`${unreservedMaterialsCount} unreserved or partial`} icon={Boxes} colorVariant={unreservedMaterialsCount > 0 ? "amber" : "emerald"} />
        </div>
        <div onClick={() => navigate("/planner/planning-reports")} style={{ cursor: "pointer" }}>
          <StatCard title="Plan status" value={validationStatus} unit={validationScore} description={`${conflictsCount} capacity conflicts`} icon={CheckCircle2} colorVariant={validationStatus === "VALIDATED" ? "emerald" : "amber"} />
        </div>
      </div>


      <SectionHeading eyebrow="Pending planning tasks" title="Material availability and scheduling" description="Resolve shortages and capacity issues before publishing." />
      {/* Interactive Planning Exceptions & Alerts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "16px" }}>
        {/* MRP Material Allocations Card */}
        <Card style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px", borderRadius: "16px", background: "white", border: "1px solid #E8DDCF" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
            <Layers size={20} color="#8B6914" strokeWidth={2} /> MRP Net Material Allocation
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
            {mrpAllocations.length > 0 ? (
              mrpAllocations.map((item, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #E8DDCF", paddingBottom: "10px", gap: "8px", alignItems: "center" }}>
                  <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>{item.item}:</span>
                  <span style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: "6px",
                    background: item.hasShortage ? "rgba(220, 38, 38, 0.12)" : "rgba(200, 149, 71, 0.15)",
                    color: item.hasShortage ? "#DC2626" : "#8B6914",
                    whiteSpace: "nowrap"
                  }}>
                    {item.status}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ color: "var(--text-muted)", fontSize: "13px", padding: "8px 0" }}>
                No MRP material requirements calculated yet.
              </div>
            )}
          </div>
          <div style={{ display: "flex", marginTop: "auto", gap: "8px", flexWrap: "wrap", paddingTop: "8px" }}>
            <Button variant="secondary" onClick={() => navigate("/planner/material-reservation")} style={{ flex: 1, fontSize: "12px" }}>
              Material Reservation
            </Button>
          </div>
        </Card>

        {/* Capacity & APS Scheduling Card */}
        <Card style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px", borderRadius: "16px", background: "white", border: "1px solid #E8DDCF" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
            <CalendarRange size={20} color="#8B6914" strokeWidth={2} /> Line Capacity & Scheduling
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
            {capacityLines.length > 0 ? (
              capacityLines.map((line, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #E8DDCF", paddingBottom: "10px", gap: "8px" }}>
                  <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>{line.name}:</span>
                  <span style={{ fontWeight: 700, color: line.utilizationPercent > 100 ? "#DC2626" : "var(--text-primary)", whiteSpace: "nowrap" }}>
                    {line.utilizationPercent}% Capacity Load
                  </span>
                </div>
              ))
            ) : (
              <div style={{ color: "var(--text-muted)", fontSize: "13px", padding: "8px 0" }}>
                No production lines configured yet.
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #E8DDCF", paddingBottom: "10px" }}>
              <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Active Shop Floor Version:</span>
              <span style={{
                fontSize: "11px",
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: "6px",
                background: "rgba(200, 149, 71, 0.15)",
                color: "#8B6914"
              }}>
                {publishedVersionLabel}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", marginTop: "auto", flexWrap: "wrap", paddingTop: "8px" }}>
            <Button variant="secondary" onClick={() => navigate("/planner/production-orders")} style={{ flex: 1, fontSize: "12px" }}>
              Production Orders
            </Button>
          </div>
        </Card>
      </div>

    </div>
  );
}

export default PlannerDashboard;

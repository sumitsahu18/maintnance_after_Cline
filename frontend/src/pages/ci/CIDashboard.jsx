import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  SearchCode,
  CheckCircle,
  LineChart,
  Briefcase,
  DollarSign,
  ShieldCheck,
  FileCheck,
  Activity,
  Plus,
  Download,
  ArrowRight,
  Sparkles,
  TrendingDown,
  X,
  Gauge,
  Clock,
  Layers,
  Zap,
  AlertTriangle,
  FlaskConical,
  Scale,
  Trash2,
  Wrench
} from "lucide-react";
import { Card } from "../../components/common/Card";
import { StatCard } from "../../components/common/StatCard";
import { Badge } from "../../components/common/Badge";
import { Button } from "../../components/common/Button";
import { useCI } from "../../context/CIContext";
import { useMasterData } from "../../context/MasterDataContext";
import { useApp } from "../../context/AppContext";
import { ciService } from "../../services/ciService";
import { maintenanceService } from "../../services/maintenanceService";

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
      <span style={{ color: "#B27E33", fontSize: "10px", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}>{eyebrow}</span>
      <h2 style={{ margin: 0, color: "var(--text-primary)", fontSize: "16px", fontWeight: 800 }}>{title}</h2>
      {description && <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>{description}</span>}
    </div>
  );
}

export function CIDashboard() {
  const navigate = useNavigate();
  const { addToast } = useApp();
  const { currentPlant } = useMasterData();

  const [selectedStage, setSelectedStage] = useState("ALL"); // "ALL" | "PROCESSING" | "PACKAGING"
  const [summaryData, setSummaryData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);

  const [liveBreakdowns, setLiveBreakdowns] = useState([]);

  // Trigger live GET /api/v1/ci/dashboard/summary, GET /api/v1/ci/projects, and live maintenance breakdowns
  React.useEffect(() => {
    setLoading(true);
    const plantId = currentPlant?.id || "PLT-01";
    ciService.getDashboardSummary(plantId, selectedStage)
      .then((res) => {
        const payload = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
        setSummaryData(payload);
        setLoadError("");
      })
      .catch((err) => {
        console.warn("Live CI summary fetch:", err.message);
        setLoadError("Live CI summary could not be loaded. Showing available improvement data.");
      })
      .finally(() => setLoading(false));

    ciService.getProjects(plantId).catch((err) => console.warn("Live CI projects fetch:", err.message));

    maintenanceService.getBreakdowns()
      .then((res) => {
        const list = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
        if (Array.isArray(list)) setLiveBreakdowns(list);
      })
      .catch((err) => console.warn("Live breakdowns fetch:", err.message));
  }, [currentPlant, selectedStage]);

  const {
    fleetMTBF,
    fleetMTTR,
    realizedSavingsTotal,
    projectedSavingsTotal,
    badActorsCount,
    openRcaCount,
    activeProjectsCount,
    overdueCapaCount,
    capaActions = [],
    openCapexCount,
    pendingBenefitsCount,
    investigations = [],
    lossRecords = [],
    reliabilityRecords = [],
    ciProjects = [],
    standards = [],
    verifiedSolutions = [],
    initiateRCA,
    createLoss,
    deleteLoss,
    refreshAll,
    availableAssets = [],
    availableLines = []
  } = useCI();

  React.useEffect(() => {
    refreshAll?.();
  }, [refreshAll]);

  const [isCreateRcaOpen, setIsCreateRcaOpen] = useState(false);
  const [rcaForm, setRcaForm] = useState({
    title: "",
    stage: "PACKAGING",
    lineId: "",
    assetId: "",
    severity: "High",
    description: ""
  });

  const handleLaunchRcaFromBreakdown = (bd) => {
    setRcaForm({
      title: `RCA: ${bd.assetName || bd.assetId} — ${bd.symptom || bd.failureCode || "Emergency Breakdown"}`,
      stage: (bd.department || "").toUpperCase().includes("PROCESS") ? "PROCESSING" : "PACKAGING",
      lineId: bd.line || bd.lineId || "",
      assetId: bd.assetId || "",
      severity: bd.severity || "Critical",
      description: `Breakdown Reference: ${bd.id}\nAsset: ${bd.assetId} (${bd.assetName || ""})\nLine: ${bd.line || "Packaging"}\nFailure Code: ${bd.failureCode || "MEC-001"} (${bd.failureCategory || "Mechanical"})\nSymptom: ${bd.symptom || "Equipment failure"}\nStatus: ${bd.status}\nRelated Work Order: ${bd.workOrderId || "N/A"}`
    });
    setIsCreateRcaOpen(true);
  };

  const [isCreateLossOpen, setIsCreateLossOpen] = useState(false);
  const [lossForm, setLossForm] = useState({
    eventName: "",
    stage: "PROCESSING",
    category: "Yield Loss",
    lineId: "",
    assetId: "",
    hoursLost: "",
    unitsLost: "",
    financialImpactUSD: ""
  });

  const handleCreateRca = async (e) => {
    e.preventDefault();
    if (!rcaForm.title.trim()) {
      addToast("Please provide an investigation title.", "warning");
      return;
    }

    const selectedAsset = availableAssets.find((a) => a.id === rcaForm.assetId || a.assetCode === rcaForm.assetId) || availableAssets[0] || {};
    const selectedLine = availableLines.find((l) => l.id === rcaForm.lineId || l.code === rcaForm.lineId) || availableLines[0] || {};

    await initiateRCA({
      title: rcaForm.title.trim(),
      stage: rcaForm.stage || "PACKAGING",
      assetId: selectedAsset.assetCode || selectedAsset.id || rcaForm.assetId || "",
      assetName: selectedAsset.name || selectedAsset.assetName || "",
      lineId: selectedLine.code || selectedLine.id || rcaForm.lineId || "",
      lineName: selectedLine.name || "",
      severity: rcaForm.severity,
      problemStatement: rcaForm.description.trim() || rcaForm.title.trim(),
    });

    setIsCreateRcaOpen(false);
    setRcaForm({
      title: "",
      stage: "PACKAGING",
      lineId: "",
      assetId: "",
      severity: "High",
      description: ""
    });
    const plantId = currentPlant?.id || "PLT-01";
    ciService.getDashboardSummary(plantId, selectedStage).then((res) => {
      const payload = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
      setSummaryData(payload);
    }).catch(() => {});
    navigate(`/ci/rca/investigations`);
  };

  const handleCreateLoss = async (e) => {
    e.preventDefault();
    if (!lossForm.eventName.trim()) {
      addToast("Please provide a loss event description.", "warning");
      return;
    }
    const selectedAsset = availableAssets.find((a) => a.id === lossForm.assetId || a.assetCode === lossForm.assetId) || {};
    const selectedLine = availableLines.find((l) => l.id === lossForm.lineId || l.code === lossForm.lineId) || {};

    await createLoss({
      eventName: lossForm.eventName.trim(),
      stage: lossForm.stage || "PROCESSING",
      category: lossForm.category || "Yield Loss",
      assetId: selectedAsset.assetCode || selectedAsset.id || lossForm.assetId || "",
      lineId: selectedLine.code || selectedLine.id || lossForm.lineId || "",
      hoursLost: Number(lossForm.hoursLost) || 0,
      unitsLost: Number(lossForm.unitsLost) || 0,
      financialImpactUSD: Number(lossForm.financialImpactUSD) || 0,
    });

    setIsCreateLossOpen(false);
    setLossForm({
      eventName: "",
      stage: "PROCESSING",
      category: "Yield Loss",
      lineId: "",
      assetId: "",
      hoursLost: "",
      unitsLost: "",
      financialImpactUSD: ""
    });
    const plantId = currentPlant?.id || "PLT-01";
    ciService.getDashboardSummary(plantId, selectedStage).then((res) => {
      const payload = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
      setSummaryData(payload);
    }).catch(() => {});
  };

  const handleExportReport = () => {
    const csvContent =
      "Metric,Value,Status\n" +
      `Fleet MTBF,${fleetMTBF || 0} hrs,Dynamic\n` +
      `Fleet MTTR,${fleetMTTR || 0} min,Dynamic\n` +
      `Active RCA Investigations,${openRcaCount},Active\n` +
      `Overdue CAPA Items,${overdueCapaCount},Overdue\n` +
      `Bad Actor Assets,${badActorsCount || 0},Repeat Failures\n` +
      `Active CI Projects,${activeProjectsCount},Active\n` +
      `Realized YTD Savings,$${realizedSavingsTotal.toLocaleString()},Verified\n` +
      `Projected Annual Savings,$${projectedSavingsTotal.toLocaleString()},Target\n` +
      `Open Capex Projects,${openCapexCount},Engineering\n`;

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CI_Executive_Summary_${new Date().toISOString().substring(0, 10)}.csv`;
    a.click();
    addToast("CI Executive summary exported to CSV.", "info");
  };

  // Stage-Filtered lists
  const filteredInvestigations = useMemo(() => {
    if (selectedStage === "ALL") return investigations;
    return investigations.filter((i) => (i.stage || "").toUpperCase() === selectedStage);
  }, [investigations, selectedStage]);

  const filteredLosses = useMemo(() => {
    if (selectedStage === "ALL") return lossRecords;
    return lossRecords.filter((l) => (l.stage || "").toUpperCase() === selectedStage);
  }, [lossRecords, selectedStage]);

  const stageBreakdown = useMemo(() => {
    const fromSummary = summaryData?.stageBreakdown;
    const procLossSum = lossRecords
      .filter((l) => (l.stage || "").toUpperCase() === "PROCESSING")
      .reduce((s, l) => s + (Number(l.financialImpactUSD) || 0), 0);
    const packLossSum = lossRecords
      .filter((l) => (l.stage || "").toUpperCase() !== "PROCESSING")
      .reduce((s, l) => s + (Number(l.financialImpactUSD) || 0), 0);

    return {
      processing: {
        avgMtbfHrs: fromSummary?.processing?.avgMtbfHrs || 0,
        avgMttrMin: fromSummary?.processing?.avgMttrMin || 0,
        badActorsCount: fromSummary?.processing?.badActorsCount || 0,
        totalLossUSD: fromSummary?.processing?.totalLossUSD || procLossSum
      },
      packaging: {
        avgMtbfHrs: fromSummary?.packaging?.avgMtbfHrs || 0,
        avgMttrMin: fromSummary?.packaging?.avgMttrMin || 0,
        badActorsCount: fromSummary?.packaging?.badActorsCount || 0,
        totalLossUSD: fromSummary?.packaging?.totalLossUSD || packLossSum
      }
    };
  }, [summaryData, lossRecords]);

  const openActionsCount = capaActions.filter((c) => c.status !== "Closed" && c.status !== "Verified").length;
  const completedActionsCount = capaActions.filter((c) => c.status === "Closed" || c.status === "Verified").length;
  const projectsAtRiskCount = overdueCapaCount;

  return (
    <div className="ci-dashboard-page" style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%", maxWidth: "1600px", margin: "0 auto", minWidth: 0 }}>
      {/* Top Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", width: "100%" }}>
        <div style={{ minWidth: "min(100%, 240px)", flex: 1 }}>
          <div style={{ color: "#B27E33", fontSize: "11px", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "5px" }}>CI & Engineering</div>
          <h1 style={{ fontSize: "clamp(22px, 4vw, 30px)", fontWeight: 850, color: "var(--text-primary)", letterSpacing: "-0.5px", lineHeight: 1.15, margin: 0 }}>
            Continuous Improvement Overview
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginTop: "8px", color: "var(--text-secondary)", fontSize: "12px" }}>
            <span>{currentPlant?.name || "Selected plant"}</span>
            <span style={{ color: "var(--text-muted)" }}>•</span>
            <span>{selectedStage === "ALL" ? "All plant operations" : `${selectedStage.toLowerCase()} reporting period`}</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {loading && <Badge variant="cyan">LOADING</Badge>}
          <Button variant="secondary" icon={Plus} onClick={() => setIsCreateLossOpen(true)} style={{ fontSize: "12px", padding: "7px 12px" }}>
            Log Loss
          </Button>
          <Button variant="primary" icon={Plus} onClick={() => setIsCreateRcaOpen(true)} style={{ fontSize: "12px", padding: "7px 12px" }}>
            Log Root Cause
          </Button>
        </div>
      </div>

      {loadError && <div role="status" style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 14px", borderRadius: "10px", backgroundColor: "rgba(217, 119, 6, 0.08)", color: "#92400E", fontSize: "12px" }}><AlertTriangle size={15} /><span>{loadError}</span></div>}

      {/* Compact Area Filter Bar */}
      <Card style={{ padding: "12px 18px", borderLeft: "4px solid #C89547", backgroundColor: "var(--bg-card-subtle)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Gauge size={18} color="#C89547" />
            <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>
              Filter by Plant Area
            </span>
          </div>

          <div style={{ display: "flex", gap: "4px", backgroundColor: "#FFFFFF", padding: "3px", borderRadius: "8px", border: "1px solid var(--border-subtle)" }}>
            <button
              onClick={() => setSelectedStage("ALL")}
              style={{
                ...tabBtnStyle,
                backgroundColor: selectedStage === "ALL" ? "var(--bg-card-subtle)" : "transparent",
                color: selectedStage === "ALL" ? "#C89547" : "var(--text-secondary)",
                fontWeight: selectedStage === "ALL" ? 800 : 600
              }}
            >
              All Plant Operations
            </button>
            <button
              onClick={() => setSelectedStage("PROCESSING")}
              style={{
                ...tabBtnStyle,
                backgroundColor: selectedStage === "PROCESSING" ? "rgba(2, 132, 199, 0.1)" : "transparent",
                color: selectedStage === "PROCESSING" ? "#0284C7" : "var(--text-secondary)",
                fontWeight: selectedStage === "PROCESSING" ? 800 : 600
              }}
            >
              Processing Hall
            </button>
            <button
              onClick={() => setSelectedStage("PACKAGING")}
              style={{
                ...tabBtnStyle,
                backgroundColor: selectedStage === "PACKAGING" ? "rgba(5, 150, 105, 0.1)" : "transparent",
                color: selectedStage === "PACKAGING" ? "#059669" : "var(--text-secondary)",
                fontWeight: selectedStage === "PACKAGING" ? 800 : 600
              }}
            >
              Packaging Lines
            </button>
          </div>
        </div>
      </Card>

      <SectionHeading eyebrow="Decision view" title="Improvement summary" description="Projects, actions, reviews, risk and verified performance." />
      {/* KPI Stats - Dynamic and Decision-Oriented */}
      <div
        className="kpi-grid-responsive grid-4"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
          gap: "12px",
          width: "100%",
          minWidth: 0
        }}
      >
        <StatCard
          title="Active improvement projects"
          value={activeProjectsCount || ciProjects.length}
          unit="Projects"
          trend={{ value: `${openRcaCount} RCA reviews open`, isPositive: openRcaCount === 0, text: "" }}
          icon={Briefcase}
          colorVariant="cyan"
          onClick={() => navigate("/ci/projects/list")}
        />
        <StatCard
          title="Open improvement actions"
          value={openActionsCount}
          unit="Active"
          trend={{ value: overdueCapaCount > 0 ? `${overdueCapaCount} Overdue` : "All on track", isPositive: overdueCapaCount === 0, text: "" }}
          icon={ShieldCheck}
          colorVariant={overdueCapaCount > 0 ? "amber" : "emerald"}
          onClick={() => navigate("/ci/capa/corrective")}
        />
        <StatCard
          title="Projects at risk"
          value={projectsAtRiskCount}
          unit="Overdue actions"
          trend={{ value: `${stageBreakdown.processing.badActorsCount || 0} Processing • ${stageBreakdown.packaging.badActorsCount || 0} Packaging`, isPositive: (badActorsCount || 0) === 0, text: "" }}
          icon={AlertTriangle}
          colorVariant={(projectsAtRiskCount || 0) > 0 ? "rose" : "emerald"}
          onClick={() => navigate("/ci/capa/corrective")}
        />
        <StatCard
          title="Improvement performance"
          value={`$${realizedSavingsTotal.toLocaleString()}`}
          unit="Verified YTD"
          trend={{ value: `$${projectedSavingsTotal.toLocaleString()} Target`, isPositive: true, text: "" }}
          icon={DollarSign}
          colorVariant="amber"
          onClick={() => navigate("/ci/projects/list")}
        />
        <StatCard
          title="Completed actions"
          value={completedActionsCount}
          unit="Closed / verified"
          trend={{ value: `${realizedSavingsTotal.toLocaleString()} savings verified`, isPositive: true, text: "" }}
          icon={CheckCircle}
          colorVariant="emerald"
          onClick={() => navigate("/ci/capa/corrective")}
        />
        <StatCard
          title="Pending reviews"
          value={pendingBenefitsCount || 0}
          unit="Benefits / approvals"
          trend={{ value: openRcaCount > 0 ? `${openRcaCount} RCA reviews open` : "No open RCA reviews", isPositive: openRcaCount === 0, text: "" }}
          icon={FileCheck}
          colorVariant={pendingBenefitsCount > 0 || openRcaCount > 0 ? "amber" : "emerald"}
          onClick={() => navigate("/ci/capa/corrective")}
        />
      </div>

      <SectionHeading eyebrow="Active projects" title="Improvement action queue" description="Review investigations, CAPA work and loss records for the selected plant area." />
      {/* Operational Modules Responsive Grid - Only shown when active records exist */}
      {(filteredInvestigations.length > 0 || filteredLosses.length > 0) ? (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
          gap: "14px",
          width: "100%",
          minWidth: 0
        }}
      >
        {/* Module 1: RCA Investigations */}
        <Card style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "16px", minWidth: 0, justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <h3 style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Active RCA Investigations ({selectedStage})
              </h3>
              <Badge variant="rose">{filteredInvestigations.length} PENDING</Badge>
            </div>

            <div style={{ fontSize: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
              {filteredInvestigations.length > 0 ? (
                filteredInvestigations.slice(0, 3).map((inv) => {
                  const isProcessing = (inv.stage || "").toUpperCase() === "PROCESSING";
                  return (
                    <div
                      key={inv.id}
                      onClick={() => navigate("/ci/rca/investigations")}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 10px",
                        borderRadius: "8px",
                        backgroundColor: "var(--bg-card-subtle)",
                        border: "1px solid var(--border-subtle)",
                        cursor: "pointer"
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1, paddingRight: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                          <Badge variant={isProcessing ? "cyan" : "emerald"}>
                            {isProcessing ? "PROCESSING" : "PACKAGING"}
                          </Badge>
                          <span style={{ fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {inv.id} — {inv.title}
                          </span>
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{inv.assetName} • Phase: {inv.currentPhase}</div>
                      </div>
                      <Badge variant={inv.severity === "Critical" ? "rose" : "amber"}>{inv.status?.toUpperCase() || "ACTIVE"}</Badge>
                    </div>
                  );
                })
              ) : (
                <div style={{ padding: "16px 10px", textAlign: "center", color: "var(--text-muted)", fontSize: "12px", backgroundColor: "var(--bg-card-subtle)", borderRadius: "8px" }}>
                  No active root cause investigations in this stage
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => navigate("/ci/rca/investigations")}
            style={{
              marginTop: "8px",
              padding: "8px 12px",
              borderRadius: "8px",
              fontSize: "12px",
              fontWeight: 700,
              background: "var(--bg-card-subtle)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-subtle)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px"
            }}
          >
            <span>Launch RCA Hub</span>
            <ArrowRight size={14} />
          </button>
        </Card>

        {/* Module 2: Loss Analysis */}
        <Card style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "16px", minWidth: 0, justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <h3 style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Stage Loss Tracking ({selectedStage})
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Badge variant="amber">LOSS REGISTRY</Badge>
                <button
                  onClick={() => setIsCreateLossOpen(true)}
                  style={{
                    backgroundColor: "rgba(200, 149, 71, 0.15)",
                    border: "1px solid #C89547",
                    color: "#C89547",
                    borderRadius: "4px",
                    padding: "2px 8px",
                    fontSize: "11px",
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  + Log Loss
                </button>
              </div>
            </div>

            <div style={{ fontSize: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
              {filteredLosses.length > 0 ? (
                filteredLosses.slice(0, 4).map((loss) => {
                  const isProcessing = (loss.stage || "").toUpperCase() === "PROCESSING";
                  return (
                    <div
                      key={loss.id}
                      onClick={() => navigate(isProcessing ? "/ci/loss/yield" : "/ci/loss/scrap")}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 10px",
                        borderRadius: "8px",
                        backgroundColor: "var(--bg-card-subtle)",
                        border: "1px solid var(--border-subtle)",
                        cursor: "pointer"
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1, paddingRight: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                          <Badge variant={isProcessing ? "cyan" : "emerald"}>
                            {isProcessing ? "PROCESSING YIELD" : "PACKAGING SCRAP"}
                          </Badge>
                          <span style={{ fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {loss.eventName}
                          </span>
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{loss.hoursLost} hrs lost • {loss.unitsLost} units</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <strong style={{ color: "#DC2626", fontFamily: "var(--font-mono)", fontSize: "12px" }}>
                          ${Number(loss.financialImpactUSD).toLocaleString()}
                        </strong>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteLoss(loss.id);
                          }}
                          title="Delete Loss Record"
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "var(--text-muted)",
                            cursor: "pointer",
                            padding: "2px",
                            display: "flex",
                            alignItems: "center"
                          }}
                        >
                          <Trash2 size={13} color="#EF4444" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ padding: "16px 10px", textAlign: "center", color: "var(--text-muted)", fontSize: "12px", backgroundColor: "var(--bg-card-subtle)", borderRadius: "8px" }}>
                  No loss incidents recorded in this stage
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
            <button
              onClick={() => navigate("/ci/loss/yield")}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: "8px",
                fontSize: "11px",
                fontWeight: 700,
                background: "rgba(2, 132, 199, 0.08)",
                color: "#0284C7",
                border: "1px solid rgba(2, 132, 199, 0.2)",
                cursor: "pointer",
                textAlign: "center"
              }}
            >
              Yield Losses
            </button>
            <button
              onClick={() => navigate("/ci/loss/scrap")}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: "8px",
                fontSize: "11px",
                fontWeight: 700,
                background: "rgba(5, 150, 105, 0.08)",
                color: "#059669",
                border: "1px solid rgba(5, 150, 105, 0.2)",
                cursor: "pointer",
                textAlign: "center"
              }}
            >
              Scrap Losses
            </button>
          </div>
        </Card>
      </div>
      ) : (
        <Card style={{ padding: "20px", textAlign: "center" }}>
          <div style={{ color: "var(--text-secondary)", fontSize: "13px", marginBottom: "10px" }}>
            No active investigations or loss records are available for this plant area.
          </div>
          <Button variant="secondary" onClick={() => setIsCreateRcaOpen(true)}>
            Start an improvement investigation
          </Button>
        </Card>
      )}

      {/* CREATE RCA MODAL WITH STAGE SELECTOR */}
      {isCreateRcaOpen && (
        <div className="modal-backdrop" onClick={() => setIsCreateRcaOpen(false)}>
          <div className="modal-content" style={{ maxWidth: "540px", margin: "16px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)", backgroundColor: "var(--bg-card-subtle)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <SearchCode size={18} color="#C89547" />
                <h2 style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
                  Log New Root Cause Investigation
                </h2>
              </div>
              <button onClick={() => setIsCreateRcaOpen(false)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateRca} style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px", maxHeight: "80vh", overflowY: "auto" }}>
              <div>
                <label className="form-label">Investigation Incident Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pasteurizer Holding Tube Temperature Excursion"
                  value={rcaForm.title}
                  onChange={(e) => setRcaForm({ ...rcaForm, title: e.target.value })}
                  className="form-input"
                  style={{ backgroundColor: "#FFFFFF" }}
                />
              </div>

              {/* OPERATIONAL STAGE SELECTOR */}
              <div>
                <label className="form-label">Manufacturing Operational Stage *</label>
                <select
                  className="form-select"
                  value={rcaForm.stage}
                  onChange={(e) => setRcaForm({ ...rcaForm, stage: e.target.value })}
                  style={{ backgroundColor: "#FFFFFF" }}
                >
                  <option value="PROCESSING">Processing Hall (Bulk Formulation / Thermal Kitchen)</option>
                  <option value="PACKAGING">Packaging Lines (Bottling / Filling / Canning Monobloc)</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "12px" }}>
                <div>
                  <label className="form-label">Process Area / Line</label>
                  <select
                    className="form-select"
                    value={rcaForm.lineId}
                    onChange={(e) => setRcaForm({ ...rcaForm, lineId: e.target.value })}
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="">-- Select Production Line --</option>
                    {availableLines.map((line) => (
                      <option key={line.id} value={line.id}>
                        {line.name || line.line_name || line.code || line.id}
                      </option>
                    ))}
                    {availableLines.length === 0 && (
                      <option value="Line 1 — Production">Line 1 — Production</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="form-label">Target Asset / Equipment</label>
                  <select
                    className="form-select"
                    value={rcaForm.assetId}
                    onChange={(e) => setRcaForm({ ...rcaForm, assetId: e.target.value })}
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="">-- Select Asset (Optional) --</option>
                    {availableAssets.map((ast) => (
                      <option key={ast.id} value={ast.id}>
                        {ast.name || ast.asset_name || ast.assetName || ast.id} ({ast.asset_code || ast.assetCode || ast.tag || "Asset"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">Severity Level</label>
                <select
                  className="form-select"
                  value={rcaForm.severity}
                  onChange={(e) => setRcaForm({ ...rcaForm, severity: e.target.value })}
                  style={{ backgroundColor: "#FFFFFF" }}
                >
                  <option value="Critical">Critical (CCP / Quality Impact)</option>
                  <option value="High">High (High Scrap / Downtime)</option>
                  <option value="Medium">Medium (Speed Loss)</option>
                </select>
              </div>

              <div>
                <label className="form-label">Incident Symptom & Preliminary Findings</label>
                <textarea
                  rows={3}
                  placeholder="Describe the initial non-conformance observation, affected batches, and immediate containment..."
                  value={rcaForm.description}
                  onChange={(e) => setRcaForm({ ...rcaForm, description: e.target.value })}
                  className="form-textarea"
                  style={{ backgroundColor: "#FFFFFF" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px", borderTop: "1px solid var(--border-subtle)", paddingTop: "14px" }}>
                <Button variant="secondary" onClick={() => setIsCreateRcaOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Initiate 8D Investigation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE LOSS MODAL WITH STAGE SELECTOR */}
      {isCreateLossOpen && (
        <div className="modal-backdrop" onClick={() => setIsCreateLossOpen(false)}>
          <div className="modal-content" style={{ maxWidth: "540px", margin: "16px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)", backgroundColor: "var(--bg-card-subtle)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <TrendingDown size={18} color="#C89547" />
                <h2 style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
                  Log Operational Loss Incident
                </h2>
              </div>
              <button onClick={() => setIsCreateLossOpen(false)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateLoss} style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px", maxHeight: "80vh", overflowY: "auto" }}>
              <div>
                <label className="form-label">Loss Event Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tank Bottom Heel Residual Loss / Defective Preform Rejection"
                  value={lossForm.eventName}
                  onChange={(e) => setLossForm({ ...lossForm, eventName: e.target.value })}
                  className="form-input"
                  style={{ backgroundColor: "#FFFFFF" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "12px" }}>
                <div>
                  <label className="form-label">Operational Stage *</label>
                  <select
                    className="form-select"
                    value={lossForm.stage}
                    onChange={(e) => setLossForm({ ...lossForm, stage: e.target.value })}
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="PROCESSING">Processing Hall (Mass-Balance / Kitchen)</option>
                    <option value="PACKAGING">Packaging Lines (Bottling / Filling / Capping)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Loss Category *</label>
                  <select
                    className="form-select"
                    value={lossForm.category}
                    onChange={(e) => setLossForm({ ...lossForm, category: e.target.value })}
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="Yield Loss">Yield Loss / Mass-Balance</option>
                    <option value="Scrap / Rework Loss">Scrap / Defect Loss</option>
                    <option value="Downtime Loss">Unplanned Downtime</option>
                    <option value="Quality Loss">Quality Out-of-Spec</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "12px" }}>
                <div>
                  <label className="form-label">Process Line</label>
                  <select
                    className="form-select"
                    value={lossForm.lineId}
                    onChange={(e) => setLossForm({ ...lossForm, lineId: e.target.value })}
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="">-- Select Line --</option>
                    {availableLines.map((line) => (
                      <option key={line.id} value={line.id}>
                        {line.name || line.line_name || line.code || line.id}
                      </option>
                    ))}
                    {availableLines.length === 0 && (
                      <option value="Line 1 — Production">Line 1 — Production</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="form-label">Equipment / Asset</label>
                  <select
                    className="form-select"
                    value={lossForm.assetId}
                    onChange={(e) => setLossForm({ ...lossForm, assetId: e.target.value })}
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="">-- Select Equipment --</option>
                    {availableAssets.map((ast) => (
                      <option key={ast.id} value={ast.id}>
                        {ast.name || ast.asset_name || ast.assetName || ast.id} ({ast.asset_code || ast.assetCode || ast.tag || "Asset"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: "10px" }}>
                <div>
                  <label className="form-label">Lost Time (Hrs)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="0.0"
                    value={lossForm.hoursLost}
                    onChange={(e) => setLossForm({ ...lossForm, hoursLost: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  />
                </div>

                <div>
                  <label className="form-label">Lost Quantity</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={lossForm.unitsLost}
                    onChange={(e) => setLossForm({ ...lossForm, unitsLost: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  />
                </div>

                <div>
                  <label className="form-label">Impact ($ USD) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1"
                    placeholder="0"
                    value={lossForm.financialImpactUSD}
                    onChange={(e) => setLossForm({ ...lossForm, financialImpactUSD: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px", borderTop: "1px solid var(--border-subtle)", paddingTop: "14px" }}>
                <Button variant="secondary" onClick={() => setIsCreateLossOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Record Loss Incident
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const tabBtnStyle = {
  border: "none",
  borderRadius: "6px",
  padding: "5px 12px",
  fontSize: "12px",
  cursor: "pointer",
  transition: "all 0.15s ease"
};

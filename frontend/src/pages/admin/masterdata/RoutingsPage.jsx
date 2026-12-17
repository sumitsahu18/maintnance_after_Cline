import React, { useState, useMemo, useEffect } from "react";
import {
  GitCommit,
  Plus,
  Search,
  X,
  Edit2,
  Trash2,
  Workflow,
  CheckCircle2,
  Eye,
  ArrowUp,
  ArrowDown,
  Copy
} from "lucide-react";
import { Card } from "../../../components/common/Card";
import { Badge } from "../../../components/common/Badge";
import { Button } from "../../../components/common/Button";
import { StatCard } from "../../../components/common/StatCard";
import { useMasterData } from "../../../context/MasterDataContext";
import { useApp } from "../../../context/AppContext";
import { masterDataService } from "../../../services/masterDataService";

export function RoutingsPage() {
  const { routings = [], setRoutings, skus = [], lines = [], workCenters = [] } = useMasterData();
  const { addToast } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [lineFilter, setLineFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRouting, setEditingRouting] = useState(null);
  const [viewingRouting, setViewingRouting] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchLiveRoutings = async () => {
    try {
      localStorage.removeItem("mx_master_routings");
      const res = await masterDataService.getRoutings();
      const data = res?.data?.data || res?.data || res;
      if (Array.isArray(data) && typeof setRoutings === "function") {
        setRoutings(data);
      }
    } catch (err) {
      console.warn("Routings load:", err.message);
    }
  };

  useEffect(() => {
    fetchLiveRoutings();
  }, []);

  const finishedSkus = useMemo(() => {
    return skus.filter((s) => {
      const cat = (s.category || "").toUpperCase();
      return !["RAW_MATERIAL", "PACKAGING"].includes(cat);
    });
  }, [skus]);

  const getNextRevision = (skuId, lineId) => {
    const existing = routings.filter((r) => r.skuId === skuId && r.lineId === lineId);
    const maxRev = existing.reduce((max, r) => {
      const m = String(r.revision || "").match(/(\d+)/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0);
    return `R${maxRev + 1}`;
  };

  const buildAutoRoutingCode = (skuId, lineId, rev) => {
    const sku = finishedSkus.find((s) => (s.id || s.skuId) === skuId);
    const line = lines.find((l) => (l.id || l.lineId) === lineId);
    const sCode = (sku?.skuCode || "SKU").replace(/[^A-Za-z0-9-]/g, "").toUpperCase();
    const lCode = (line?.lineCode || line?.code || "LINE").replace(/[^A-Za-z0-9-]/g, "").toUpperCase();
    return `RTG-${sCode}-${lCode}-${rev || "R1"}`;
  };

  const [formState, setFormState] = useState({
    skuId: "",
    lineId: "",
    routingCode: "",
    revision: "R1",
    stdRunRateBPH: 1000,
    setupDurationMin: 30,
    expectedYieldPct: 98.5,
    notes: "",
    approvalStatus: "Draft",
    steps: []
  });

  const handleOpenCreate = () => {
    const fg = finishedSkus[0];
    const line = lines[0];
    const skuId = fg ? (fg.id || fg.skuId) : "";
    const lineId = line ? (line.id || line.lineId) : "";
    const rev = skuId && lineId ? getNextRevision(skuId, lineId) : "R1";
    setEditingRouting(null);
    setFormState({
      skuId,
      lineId,
      routingCode: skuId && lineId ? buildAutoRoutingCode(skuId, lineId, rev) : "",
      revision: rev,
      stdRunRateBPH: 1000,
      setupDurationMin: 30,
      expectedYieldPct: 98.5,
      notes: "",
      approvalStatus: "Draft",
      steps: [{ operationName: "", workCenterId: "", stdDurationMin: "", instructions: "" }]
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rtg) => {
    setEditingRouting(rtg);
    setFormState({
      skuId: rtg.skuId,
      lineId: rtg.lineId,
      routingCode: rtg.routingCode,
      revision: rtg.revision || "R1",
      stdRunRateBPH: rtg.stdRunRateBPH || 1000,
      setupDurationMin: rtg.setupDurationMin ?? 30,
      expectedYieldPct: rtg.expectedYieldPct ?? 98.5,
      notes: rtg.notes || "",
      approvalStatus: rtg.approvalStatus || "Draft",
      steps: (rtg.steps || []).map((s) => ({
        operationName: s.operationName || "",
        workCenterId: s.workCenterId || "",
        stdDurationMin: s.stdDurationMin ?? "",
        instructions: s.instructions || "",
      })),
    });
    setIsModalOpen(true);
  };

  const handleNewRevisionFromApproved = (rtg) => {
    const rev = getNextRevision(rtg.skuId, rtg.lineId);
    setEditingRouting(null);
    setFormState({
      skuId: rtg.skuId,
      lineId: rtg.lineId,
      routingCode: buildAutoRoutingCode(rtg.skuId, rtg.lineId, rev),
      revision: rev,
      stdRunRateBPH: rtg.stdRunRateBPH || 1000,
      setupDurationMin: rtg.setupDurationMin ?? 30,
      expectedYieldPct: rtg.expectedYieldPct ?? 98.5,
      notes: rtg.notes || "",
      approvalStatus: "Draft",
      steps: (rtg.steps || []).map((s) => ({
        operationName: s.operationName || "",
        workCenterId: s.workCenterId || "",
        stdDurationMin: s.stdDurationMin ?? "",
        instructions: s.instructions || "",
      })),
    });
    setIsModalOpen(true);
  };

  const handleAddStep = () => {
    setFormState((p) => ({
      ...p,
      steps: [...p.steps, { operationName: "", workCenterId: "", stdDurationMin: "", instructions: "" }]
    }));
  };

  const handleMoveStep = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= formState.steps.length) return;
    setFormState((p) => {
      const next = [...p.steps];
      const [moved] = next.splice(index, 1);
      next.splice(targetIdx, 0, moved);
      return { ...p, steps: next };
    });
  };

  const handleRemoveStep = (index) => {
    setFormState((p) => ({ ...p, steps: p.steps.filter((_, i) => i !== index) }));
  };

  const handleSaveRouting = async (e) => {
    e.preventDefault();
    if (!formState.skuId || !formState.lineId) {
      addToast("Finished Product and Production Line are required.", "warning");
      return;
    }
    if (Number(formState.stdRunRateBPH) <= 0) {
      addToast("Standard Run Rate must be greater than 0.", "warning");
      return;
    }
    if (Number(formState.expectedYieldPct) <= 0 || Number(formState.expectedYieldPct) > 100) {
      addToast("Expected Yield % must be between 0 and 100.", "warning");
      return;
    }
    if (!formState.steps.length || formState.steps.some((s) => !String(s.operationName || "").trim())) {
      addToast("Please add at least one step and provide a Step Name for every step.", "warning");
      return;
    }

    const payload = {
      skuId: formState.skuId,
      lineId: formState.lineId,
      routingCode: formState.routingCode,
      revision: formState.revision,
      stdRunRateBPH: Number(formState.stdRunRateBPH),
      setupDurationMin: Number(formState.setupDurationMin || 0),
      expectedYieldPct: Number(formState.expectedYieldPct),
      notes: formState.notes,
      approvalStatus: formState.approvalStatus,
      status: formState.approvalStatus === "Approved" ? "Active" : "Draft",
      steps: formState.steps.map((s, idx) => ({
        sequence: (idx + 1) * 10,
        operationCode: `OP-${(idx + 1) * 10}`,
        operationName: s.operationName.trim(),
        workCenterId: s.workCenterId || null,
        stdDurationMin: s.stdDurationMin !== "" ? Number(s.stdDurationMin) : 0,
        instructions: s.instructions || "",
      })),
    };

    setSubmitting(true);
    try {
      if (editingRouting) {
        await masterDataService.updateRouting(editingRouting.id || editingRouting.routingId, payload);
        addToast(`Routing ${formState.routingCode} updated.`, "success");
      } else {
        await masterDataService.createRouting(payload);
        addToast(`Routing ${formState.routingCode} (${formState.revision}) created.`, "success");
      }
      await fetchLiveRoutings();
      setIsModalOpen(false);
    } catch (err) {
      addToast(err?.response?.data?.message || err.message || "Failed to save routing", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveRouting = async (rtg) => {
    try {
      await masterDataService.updateRoutingStatus(rtg.id || rtg.routingId, {
        approvalStatus: "Approved",
        status: "Active",
      });
      await fetchLiveRoutings();
      addToast(`Routing ${rtg.routingCode} (${rtg.revision}) approved.`, "success");
    } catch (err) {
      addToast(err?.response?.data?.message || err.message || "Failed to approve routing", "error");
    }
  };

  const handleDeleteRouting = async (rtg) => {
    if (rtg.approvalStatus === "Approved") {
      addToast("Approved routings cannot be deleted.", "warning");
      return;
    }
    try {
      await masterDataService.deleteRouting(rtg.id || rtg.routingId);
      await fetchLiveRoutings();
      addToast(`Draft routing ${rtg.routingCode} deleted.`, "info");
    } catch (err) {
      addToast(err?.response?.data?.message || err.message || "Failed to delete routing", "error");
    }
  };

  const filteredRoutings = useMemo(() => {
    return routings.filter((r) => {
      const matchesLine = lineFilter === "ALL" || r.lineId === lineFilter || r.lineCode === lineFilter;
      const matchesStatus = statusFilter === "ALL" || (r.approvalStatus || "Draft") === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (r.routingCode || "").toLowerCase().includes(q) ||
        (r.skuName || "").toLowerCase().includes(q) ||
        (r.skuCode || "").toLowerCase().includes(q) ||
        (r.lineName || "").toLowerCase().includes(q);
      return matchesLine && matchesStatus && matchesSearch;
    });
  }, [routings, lineFilter, statusFilter, searchQuery]);

  const approvedCount = routings.filter((r) => r.approvalStatus === "Approved").length;
  const draftCount = routings.filter((r) => r.approvalStatus !== "Approved").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", paddingBottom: "40px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.3px", margin: 0 }}>
            Production Routing Master
          </h1>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: "4px 0 0 0" }}>
            Define manufacturing line assignments, ordered production steps, standard run rates, and routing yields
          </p>
        </div>

        <Button variant="primary" size="md" icon={Plus} onClick={handleOpenCreate}>
          Create Routing
        </Button>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))", gap: "16px" }}>
        <StatCard title="Total Routings" value={routings.length.toString()} unit="Revisions" icon={GitCommit} colorVariant="cyan" />
        <StatCard title="Approved Routings" value={approvedCount.toString()} unit="Active" icon={CheckCircle2} colorVariant="emerald" />
        <StatCard title="Draft Routings" value={draftCount.toString()} unit="Pending" icon={Workflow} colorVariant="amber" />
      </div>

      {/* Table */}
      <Card style={{ padding: "20px", borderRadius: "16px", background: "white", border: "1px solid #E8DDCF" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
          <div style={{ position: "relative", minWidth: "min(100%, 250px)", flex: 1, maxWidth: "380px" }}>
            <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            <input
              type="text"
              placeholder="Search routing code, product, or line..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: "100%", padding: "9px 12px 9px 36px", borderRadius: "8px", border: "1px solid #E2D9CC", fontSize: "13px" }}
            />
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <select
              value={lineFilter}
              onChange={(e) => setLineFilter(e.target.value)}
              style={{ padding: "7px 10px", borderRadius: "8px", border: "1px solid #E2D9CC", fontSize: "12px" }}
            >
              <option value="ALL">All Production Lines</option>
              {lines.map((l) => (
                <option key={l.id || l.lineId} value={l.id || l.lineId}>{l.name}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: "7px 10px", borderRadius: "8px", border: "1px solid #E2D9CC", fontSize: "12px" }}
            >
              <option value="ALL">All Statuses</option>
              <option value="Approved">Approved</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: "auto", border: "1px solid var(--border-subtle)", borderRadius: "10px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "960px" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--bg-card-subtle)", borderBottom: "1.5px solid var(--border-subtle)" }}>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Routing Code</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Finished Product</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Production Line</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Number of Steps</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Run Rate</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Expected Yield</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Status</th>
                <th style={{ padding: "12px 16px", textAlign: "right", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoutings.length > 0 ? (
                filteredRoutings.map((rtg) => (
                  <tr key={rtg.id || rtg.routingId} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                    <td style={{ padding: "12px 16px", whiteSpace: "nowrap" }}>
                      <div style={{ fontSize: "12px", fontWeight: 800, fontFamily: "var(--font-mono)", color: "#0284C7" }}>{rtg.routingCode}</div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Rev {rtg.revision}</div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)" }}>{rtg.skuName}</div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{rtg.skuCode}</div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: "13px" }}>{rtg.lineName}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <Badge variant="cyan">{(rtg.steps || []).length} Steps</Badge>
                    </td>
                    <td style={{ padding: "12px 16px", fontFamily: "var(--font-mono)", fontSize: "12px", fontWeight: 700 }}>
                      {Number(rtg.stdRunRateBPH || 0).toLocaleString()} /hr
                    </td>
                    <td style={{ padding: "12px 16px", fontFamily: "var(--font-mono)", fontSize: "12px", fontWeight: 700 }}>
                      {Number(rtg.expectedYieldPct || 0).toFixed(2)}%
                    </td>
                    <td style={{ padding: "12px 16px", whiteSpace: "nowrap" }}>
                      <Badge variant={rtg.approvalStatus === "Approved" ? "emerald" : "amber"}>
                        {rtg.approvalStatus || "Draft"} ({rtg.status})
                      </Badge>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "right", whiteSpace: "nowrap" }}>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                        <Button variant="outline" size="sm" icon={Eye} onClick={() => setViewingRouting(rtg)} title="View Steps" />
                        {rtg.approvalStatus === "Approved" ? (
                          <Button variant="secondary" size="sm" icon={Copy} onClick={() => handleNewRevisionFromApproved(rtg)} title="New Revision">
                            New Rev
                          </Button>
                        ) : (
                          <>
                            <Button variant="secondary" size="sm" icon={Edit2} onClick={() => handleOpenEdit(rtg)} title="Edit Draft Routing" />
                            <Button variant="primary" size="sm" onClick={() => handleApproveRouting(rtg)}>Approve</Button>
                            <Button variant="outline" size="sm" icon={Trash2} onClick={() => handleDeleteRouting(rtg)} title="Delete Draft" />
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} style={{ padding: "28px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>
                    No production routings found. Click "Create Routing" to define a manufacturing sequence.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create / Edit Routing Modal */}
      {isModalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <form onSubmit={handleSaveRouting} style={{ background: "white", borderRadius: "16px", width: "100%", maxWidth: "840px", maxHeight: "90vh", overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 800, margin: 0 }}>
                {editingRouting ? `Edit Draft Routing — ${editingRouting.routingCode}` : "Create Production Routing"}
              </h2>
              <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} /></button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Finished Product *</label>
                <select
                  value={formState.skuId}
                  disabled={Boolean(editingRouting)}
                  onChange={(e) => {
                    const skuId = e.target.value;
                    const rev = getNextRevision(skuId, formState.lineId);
                    setFormState((p) => ({
                      ...p,
                      skuId,
                      revision: rev,
                      routingCode: buildAutoRoutingCode(skuId, p.lineId, rev),
                    }));
                  }}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                >
                  {finishedSkus.map((s) => (
                    <option key={s.id || s.skuId} value={s.id || s.skuId}>{s.skuCode} — {s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Production Line *</label>
                <select
                  value={formState.lineId}
                  onChange={(e) => {
                    const lineId = e.target.value;
                    const rev = getNextRevision(formState.skuId, lineId);
                    setFormState((p) => ({
                      ...p,
                      lineId,
                      revision: editingRouting ? p.revision : rev,
                      routingCode: editingRouting ? p.routingCode : buildAutoRoutingCode(p.skuId, lineId, rev),
                    }));
                  }}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                >
                  {lines.map((l) => (
                    <option key={l.id || l.lineId} value={l.id || l.lineId}>{l.code || l.lineCode} — {l.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Routing Code (Auto)</label>
                <input
                  type="text"
                  value={formState.routingCode}
                  onChange={(e) => setFormState((p) => ({ ...p, routingCode: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px", background: "#FAF8F5" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Revision (Auto)</label>
                <input type="text" value={formState.revision} readOnly style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px", background: "#FAF8F5" }} />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Standard Run Rate (Units/hr) *</label>
                <input
                  type="number"
                  min="1"
                  value={formState.stdRunRateBPH}
                  onChange={(e) => setFormState((p) => ({ ...p, stdRunRateBPH: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Setup Time (min)</label>
                <input
                  type="number"
                  min="0"
                  value={formState.setupDurationMin}
                  onChange={(e) => setFormState((p) => ({ ...p, setupDurationMin: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Expected Routing Yield % *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="100"
                  value={formState.expectedYieldPct}
                  onChange={(e) => setFormState((p) => ({ ...p, expectedYieldPct: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Status</label>
                <select
                  value={formState.approvalStatus}
                  onChange={(e) => setFormState((p) => ({ ...p, approvalStatus: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                >
                  <option value="Draft">Draft</option>
                  <option value="Approved">Approved</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Engineering / Quality Notes</label>
              <input
                type="text"
                placeholder="e.g. Smokehouse CCP target 74°C internal temperature"
                value={formState.notes}
                onChange={(e) => setFormState((p) => ({ ...p, notes: e.target.value }))}
                style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
              />
            </div>

            {/* Ordered Production Steps */}
            <div style={{ borderTop: "1px solid #E8DDCF", paddingTop: "14px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                <h3 style={{ fontSize: "14px", fontWeight: 700, margin: 0 }}>Ordered Production Steps</h3>
                <Button type="button" variant="secondary" size="sm" icon={Plus} onClick={handleAddStep}>
                  Add Step
                </Button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {formState.steps.map((step, idx) => (
                  <div key={idx} className="responsive-routing-row">
                    <div style={{ fontSize: "12px", fontWeight: 800, textAlign: "center", background: "#FAF8F5", padding: "7px", borderRadius: "6px" }}>
                      #{idx + 1}
                    </div>
                    <input
                      type="text"
                      placeholder="Step Name (e.g. Grinding)"
                      value={step.operationName}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          steps: p.steps.map((s, i) => (i === idx ? { ...s, operationName: e.target.value } : s)),
                        }))
                      }
                      style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                    />
                    <select
                      value={step.workCenterId}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          steps: p.steps.map((s, i) => (i === idx ? { ...s, workCenterId: e.target.value } : s)),
                        }))
                      }
                      style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                    >
                      <option value="">Station (Optional)</option>
                      {workCenters.map((wc) => (
                        <option key={wc.id} value={wc.id}>{wc.name}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0"
                      placeholder="Min"
                      value={step.stdDurationMin}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          steps: p.steps.map((s, i) => (i === idx ? { ...s, stdDurationMin: e.target.value } : s)),
                        }))
                      }
                      style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                    />
                    <input
                      type="text"
                      placeholder="Instructions (Optional)"
                      value={step.instructions}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          steps: p.steps.map((s, i) => (i === idx ? { ...s, instructions: e.target.value } : s)),
                        }))
                      }
                      style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                    />
                    <div style={{ display: "flex", gap: "4px" }}>
                      <button type="button" onClick={() => handleMoveStep(idx, -1)} disabled={idx === 0} style={{ background: "none", border: "1px solid #E2D9CC", borderRadius: "4px", padding: "4px", cursor: "pointer" }} title="Move Up">
                        <ArrowUp size={13} />
                      </button>
                      <button type="button" onClick={() => handleMoveStep(idx, 1)} disabled={idx === formState.steps.length - 1} style={{ background: "none", border: "1px solid #E2D9CC", borderRadius: "4px", padding: "4px", cursor: "pointer" }} title="Move Down">
                        <ArrowDown size={13} />
                      </button>
                      <button type="button" onClick={() => handleRemoveStep(idx)} style={{ background: "none", border: "none", color: "#DC2626", cursor: "pointer", padding: "4px" }} title="Remove Step">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", borderTop: "1px solid #E8DDCF", paddingTop: "14px" }}>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={submitting}>
                {editingRouting ? "Save Changes" : "Create Routing"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* View Routing Steps Modal */}
      {viewingRouting && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ background: "white", borderRadius: "16px", width: "100%", maxWidth: "680px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 800, margin: 0 }}>
                {viewingRouting.routingCode} ({viewingRouting.revision}) — {viewingRouting.skuName}
              </h2>
              <button onClick={() => setViewingRouting(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} /></button>
            </div>
            <div style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
              Line: <strong>{viewingRouting.lineName}</strong> • Run Rate: <strong>{viewingRouting.stdRunRateBPH}/hr</strong> • Expected Yield: <strong>{viewingRouting.expectedYieldPct}%</strong>
            </div>
            {viewingRouting.notes && (
              <div style={{ fontSize: "12px", background: "#FAF8F5", padding: "10px", borderRadius: "8px" }}>
                <strong>Notes:</strong> {viewingRouting.notes}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(viewingRouting.steps || []).map((s, idx) => (
                <div key={s.id || idx} style={{ padding: "10px 12px", border: "1px solid #E8DDCF", borderRadius: "8px", display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "13px" }}>Step {idx + 1}: {s.operationName}</div>
                    {s.instructions && <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{s.instructions}</div>}
                  </div>
                  <div style={{ fontSize: "12px", fontFamily: "var(--font-mono)" }}>{s.stdDurationMin || 0} min</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button variant="outline" onClick={() => setViewingRouting(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoutingsPage;

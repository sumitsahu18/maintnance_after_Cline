import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  FileText,
  Plus,
  CheckCircle2,
  Search,
  X,
  Edit2,
  Layers,
  FlaskConical,
  Percent,
  History,
  Trash2,
  FileCheck,
  Copy
} from "lucide-react";
import { Card } from "../../../components/common/Card";
import { Badge } from "../../../components/common/Badge";
import { Button } from "../../../components/common/Button";
import { StatCard } from "../../../components/common/StatCard";
import { RevisionHistoryModal } from "../../../components/common/RevisionHistoryModal";
import { ApprovalWorkflowModal } from "../../../components/common/ApprovalWorkflowModal";
import { useMasterData } from "../../../context/MasterDataContext";
import { useApp } from "../../../context/AppContext";
import masterDataService from "../../../services/masterDataService";

const UNIT_CONVERSIONS = {
  kg: { family: "WEIGHT", factor: 1 },
  kgs: { family: "WEIGHT", factor: 1 },
  g: { family: "WEIGHT", factor: 0.001 },
  gm: { family: "WEIGHT", factor: 0.001 },
  grams: { family: "WEIGHT", factor: 0.001 },
  mg: { family: "WEIGHT", factor: 0.000001 },
  lb: { family: "WEIGHT", factor: 0.45359237 },
  lbs: { family: "WEIGHT", factor: 0.45359237 },
  ton: { family: "WEIGHT", factor: 1000 },
  mt: { family: "WEIGHT", factor: 1000 },
  l: { family: "VOLUME", factor: 1 },
  liter: { family: "VOLUME", factor: 1 },
  liters: { family: "VOLUME", factor: 1 },
  ml: { family: "VOLUME", factor: 0.001 },
  gal: { family: "VOLUME", factor: 3.78541 },
  unit: { family: "COUNT", factor: 1 },
  units: { family: "COUNT", factor: 1 },
  pcs: { family: "COUNT", factor: 1 },
  ea: { family: "COUNT", factor: 1 },
  can: { family: "COUNT", factor: 1 },
  cans: { family: "COUNT", factor: 1 },
  bottle: { family: "COUNT", factor: 1 },
  bottles: { family: "COUNT", factor: 1 },
  case: { family: "COUNT", factor: 1 },
  cases: { family: "COUNT", factor: 1 },
};

const UOM_OPTIONS = ["Kg", "g", "lbs", "Liters", "ml", "Units", "Cases"];

function convertQty(qty, fromUom, toUom) {
  const f = UNIT_CONVERSIONS[String(fromUom || "units").trim().toLowerCase()];
  const t = UNIT_CONVERSIONS[String(toUom || "units").trim().toLowerCase()];
  if (f && t && f.family === t.family) {
    return (Number(qty || 0) * f.factor) / t.factor;
  }
  return Number(qty || 0);
}

function computeYieldMetrics(batchSizeNum, batchUom, components, skuLookup) {
  const outQty = Number(batchSizeNum) || 0;
  let totalNormalizedInput = 0;
  let totalCost = 0;

  const enrichedComponents = (components || []).map((c) => {
    const sku = skuLookup.get(c.skuId) || skuLookup.get(c.skuCode);
    const stdCost = Number(sku?.standardCost ?? c.standardCost ?? 0);
    const skuUom = sku?.uom || c.uom || "Kg";
    const qty = Number(c.quantity) || 0;
    const normToBatch = convertQty(qty, c.uom || skuUom, batchUom);
    totalNormalizedInput += normToBatch;

    const normToSkuUom = convertQty(qty, c.uom || skuUom, skuUom);
    const lineCost = Math.round(normToSkuUom * stdCost * 100) / 100;
    totalCost += lineCost;

    return {
      ...c,
      standardCost: stdCost,
      totalCost: lineCost,
    };
  });

  const yieldPct = totalNormalizedInput > 0 && outQty > 0
    ? Math.round((outQty / totalNormalizedInput) * 10000) / 100
    : 0;

  return {
    totalNormalizedInput: Math.round(totalNormalizedInput * 100) / 100,
    totalMaterialCost: Math.round(totalCost * 100) / 100,
    calculatedYieldPct: yieldPct,
    enrichedComponents,
  };
}

export function BOMRecipesPage() {
  const { boms = [], setBoms, skus = [], uoms = [] } = useMasterData();
  const { addToast } = useApp();

  const unitOptions = useMemo(() => {
    const fromMaster = uoms.map((u) => u.uomCode || u.code).filter(Boolean);
    return Array.from(new Set([...fromMaster, ...UOM_OPTIONS]));
  }, [uoms]);

  const fetchLiveBoms = async () => {
    try {
      localStorage.removeItem("mx_master_boms");
      const res = await masterDataService.getBoms();
      const data = res?.data || res;
      if (Array.isArray(data) && typeof setBoms === "function") {
        setBoms(data);
      }
    } catch (err) {
      console.warn("Live BOM fetch:", err.message);
    }
  };

  useEffect(() => {
    fetchLiveBoms();
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const tableRef = useRef(null);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBOM, setEditingBOM] = useState(null);
  const [revisionModalBOM, setRevisionModalBOM] = useState(null);
  const [approvalModalBOM, setApprovalModalBOM] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const skuLookup = useMemo(() => {
    const map = new Map();
    skus.forEach((s) => {
      if (s.id) map.set(s.id, s);
      if (s.skuId) map.set(s.skuId, s);
      if (s.skuCode) map.set(s.skuCode, s);
    });
    return map;
  }, [skus]);

  const finishedSkus = useMemo(() => {
    return skus.filter((s) => {
      const cat = (s.category || "").toUpperCase();
      return !["RAW_MATERIAL", "PACKAGING"].includes(cat);
    });
  }, [skus]);

  const eligibleIngredientSkus = useMemo(() => {
    return skus.filter((s) => {
      const cat = (s.category || "").toUpperCase();
      return !["FINISHED_GOODS", "FINISHED_GOOD"].includes(cat);
    });
  }, [skus]);

  const getNextVersionForSku = (skuId) => {
    const existing = boms.filter((b) => b.finishedSkuId === skuId);
    const maxVer = existing.reduce((max, b) => {
      const m = String(b.revision || "").match(/(\d+)/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0);
    return `v${maxVer + 1}.0`;
  };

  const buildAutoBomNumber = (skuId, version) => {
    const sku = skuLookup.get(skuId);
    const code = (sku?.skuCode || "SKU").replace(/[^A-Za-z0-9-]/g, "").toUpperCase();
    const verClean = String(version || "v1.0").toUpperCase().replace(/[^A-Z0-9]/g, "");
    return `BOM-${code}-${verClean}`;
  };

  const [newBOM, setNewBOM] = useState({
    bomNumber: "",
    finishedSkuId: "",
    revision: "v1.0",
    batchSizeNum: 960,
    batchUom: "Kg",
    expectedYieldPct: "",
    effectiveDate: new Date().toISOString().substring(0, 10),
    status: "Draft",
    components: []
  });

  useEffect(() => {
    if (!newBOM.finishedSkuId && finishedSkus.length > 0) {
      const fg = finishedSkus[0];
      const fgId = fg.id || fg.skuId;
      const ver = getNextVersionForSku(fgId);
      setNewBOM((prev) => ({
        ...prev,
        finishedSkuId: fgId,
        batchUom: fg.uom || "Kg",
        revision: ver,
        bomNumber: buildAutoBomNumber(fgId, ver),
      }));
    }
  }, [finishedSkus, boms.length]);

  const newBomMetrics = useMemo(
    () => computeYieldMetrics(newBOM.batchSizeNum, newBOM.batchUom, newBOM.components, skuLookup),
    [newBOM.batchSizeNum, newBOM.batchUom, newBOM.components, skuLookup]
  );

  const editBomMetrics = useMemo(() => {
    if (!editingBOM) return { totalNormalizedInput: 0, totalMaterialCost: 0, calculatedYieldPct: 0, enrichedComponents: [] };
    return computeYieldMetrics(editingBOM.batchSizeNum, editingBOM.batchUom, editingBOM.components, skuLookup);
  }, [editingBOM, skuLookup]);

  const filteredBOMs = useMemo(() => {
    return boms.filter((b) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "APPROVED" ? b.approvalStatus === "Approved" : b.approvalStatus !== "Approved");
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        b.bomNumber?.toLowerCase().includes(q) ||
        b.finishedSkuName?.toLowerCase().includes(q) ||
        b.finishedSkuCode?.toLowerCase().includes(q) ||
        b.revision?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [boms, statusFilter, searchQuery]);

  const handleOpenCreateModal = () => {
    const fg = finishedSkus[0];
    const fgId = fg ? (fg.id || fg.skuId) : "";
    const ver = fgId ? getNextVersionForSku(fgId) : "v1.0";
    setNewBOM({
      bomNumber: fgId ? buildAutoBomNumber(fgId, ver) : "",
      finishedSkuId: fgId,
      revision: ver,
      batchSizeNum: 960,
      batchUom: fg?.uom || "Kg",
      expectedYieldPct: "",
      effectiveDate: new Date().toISOString().substring(0, 10),
      status: "Draft",
      components: []
    });
    setIsAddModalOpen(true);
  };

  const handleCreateNewVersionFromBom = (bom) => {
    const ver = getNextVersionForSku(bom.finishedSkuId);
    setNewBOM({
      bomNumber: buildAutoBomNumber(bom.finishedSkuId, ver),
      finishedSkuId: bom.finishedSkuId,
      revision: ver,
      batchSizeNum: bom.batchSizeNum || 960,
      batchUom: bom.batchUom || "Kg",
      expectedYieldPct: bom.expectedYieldPct || "",
      effectiveDate: new Date().toISOString().substring(0, 10),
      status: "Draft",
      components: (bom.components || []).map((c, idx) => ({
        id: `c_${Date.now()}_${idx}`,
        skuId: c.skuId,
        skuCode: c.skuCode,
        name: c.name,
        quantity: c.quantity,
        uom: c.uom,
      })),
    });
    setIsAddModalOpen(true);
  };

  const handleAddComponent = (isEdit = false) => {
    const defaultIng = eligibleIngredientSkus[0];
    if (!defaultIng) {
      addToast("No eligible Raw Material, Packaging, or Semi-Finished items found in Item Master.", "warning");
      return;
    }
    const newComp = {
      id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      skuId: defaultIng.id || defaultIng.skuId,
      skuCode: defaultIng.skuCode,
      name: defaultIng.name,
      quantity: 100,
      uom: defaultIng.uom || "Kg",
    };
    if (isEdit) {
      setEditingBOM((prev) => ({ ...prev, components: [...(prev.components || []), newComp] }));
    } else {
      setNewBOM((prev) => ({ ...prev, components: [...prev.components, newComp] }));
    }
  };

  const handleCreateSubmit = async (submitStatus = "Draft") => {
    if (!newBOM.finishedSkuId) {
      addToast("Please select an existing Finished Product.", "warning");
      return;
    }
    if (!newBOM.components.length) {
      addToast("Please add at least one ingredient from Item Master.", "warning");
      return;
    }

    const yieldToSend = newBOM.expectedYieldPct !== ""
      ? Number(newBOM.expectedYieldPct)
      : newBomMetrics.calculatedYieldPct;

    setSubmitting(true);
    try {
      await masterDataService.createBom({
        bomNumber: newBOM.bomNumber,
        finishedSkuId: newBOM.finishedSkuId,
        revision: newBOM.revision,
        batchSizeNum: Number(newBOM.batchSizeNum),
        batchUom: newBOM.batchUom,
        expectedYieldPct: yieldToSend,
        effectiveDate: newBOM.effectiveDate,
        status: submitStatus === "Under Review" ? "Under Review" : "Draft",
        approvalStatus: submitStatus === "Under Review" ? "Pending Review" : "Draft",
        components: newBOM.components,
      });
      await fetchLiveBoms();
      addToast(`BOM ${newBOM.bomNumber} (${newBOM.revision}) saved as ${submitStatus}.`, "success");
      setIsAddModalOpen(false);
    } catch (e) {
      addToast(e?.response?.data?.message || e.message || "Failed to save BOM", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateSubmit = async () => {
    if (!editingBOM) return;
    if (editingBOM.approvalStatus === "Approved") {
      addToast("Approved BOMs cannot be overwritten. Create a new version instead.", "warning");
      return;
    }

    const yieldToSend = editingBOM.expectedYieldPct !== "" && editingBOM.expectedYieldPct !== undefined
      ? Number(editingBOM.expectedYieldPct)
      : editBomMetrics.calculatedYieldPct;

    setSubmitting(true);
    try {
      await masterDataService.updateBom(editingBOM.bomId || editingBOM.id, {
        batchSizeNum: Number(editingBOM.batchSizeNum),
        batchUom: editingBOM.batchUom,
        expectedYieldPct: yieldToSend,
        effectiveDate: editingBOM.effectiveDate,
        components: editingBOM.components,
      });
      await fetchLiveBoms();
      addToast(`BOM ${editingBOM.bomNumber} updated.`, "success");
      setEditingBOM(null);
    } catch (e) {
      addToast(e?.response?.data?.message || e.message || "Failed to update BOM", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBom = async (bom) => {
    if (bom.approvalStatus === "Approved") {
      addToast("Approved BOMs cannot be deleted to preserve historical audit records.", "warning");
      return;
    }
    try {
      await masterDataService.deleteBom(bom.bomId || bom.id);
      await fetchLiveBoms();
      addToast(`Draft BOM ${bom.bomNumber} deleted.`, "info");
    } catch (e) {
      addToast(e?.response?.data?.message || e.message || "Failed to delete BOM", "error");
    }
  };

  const handleApproveBom = async (bom) => {
    try {
      await masterDataService.updateBom(bom.bomId || bom.id, {
        approvalStatus: "Approved",
        status: "Active",
      });
      await fetchLiveBoms();
      addToast(`BOM ${bom.bomNumber} (${bom.revision}) approved for production.`, "success");
      setApprovalModalBOM(null);
    } catch (e) {
      addToast(e?.response?.data?.message || e.message || "Failed to approve BOM", "error");
    }
  };

  const handleRejectBom = async (bom) => {
    try {
      await masterDataService.updateBom(bom.bomId || bom.id, {
        approvalStatus: "Rejected",
        status: "Inactive",
      });
      await fetchLiveBoms();
      addToast(`BOM ${bom.bomNumber} returned to Draft/Rejected.`, "info");
      setApprovalModalBOM(null);
    } catch (e) {
      addToast(e?.response?.data?.message || e.message || "Failed to reject BOM", "error");
    }
  };

  const activeBomsCount = boms.filter((b) => b.approvalStatus === "Approved").length;
  const draftBomsCount = boms.filter((b) => b.approvalStatus !== "Approved").length;
  const avgYield = boms.length > 0
    ? (boms.reduce((s, b) => s + (Number(b.expectedYieldPct) || 0), 0) / boms.length).toFixed(2)
    : "0.00";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", paddingBottom: "40px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.3px", margin: 0 }}>
            BOM / Recipes Master
          </h1>
        </div>

        <Button variant="primary" size="md" icon={Plus} onClick={handleOpenCreateModal}>
          Create BOM
        </Button>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))", gap: "16px" }}>
        <StatCard title="Total BOM Versions" value={boms.length.toString()} unit="Recipes" icon={FileText} colorVariant="cyan" />
        <StatCard title="Approved Production BOMs" value={activeBomsCount.toString()} unit="Active" icon={CheckCircle2} colorVariant="emerald" />
        <StatCard title="Draft / Under Review" value={draftBomsCount.toString()} unit="Non-Production" icon={FlaskConical} colorVariant="amber" />
        <StatCard title="Average Expected Yield" value={`${avgYield}%`} unit="Normalized" icon={Percent} colorVariant="indigo" />
      </div>

      {/* Table Card */}
      <Card ref={tableRef} style={{ padding: "20px", borderRadius: "16px", background: "white", border: "1px solid #E8DDCF" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
          <div style={{ position: "relative", minWidth: "min(100%, 260px)", flex: 1, maxWidth: "420px" }}>
            <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            <input
              type="text"
              placeholder="Search BOM number, product, or version..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: "100%", padding: "9px 12px 9px 36px", borderRadius: "8px", border: "1px solid #E2D9CC", fontSize: "13px" }}
            />
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            {["ALL", "APPROVED", "DRAFT"].map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                style={{
                  padding: "7px 14px",
                  borderRadius: "8px",
                  border: "1px solid #E2D9CC",
                  background: statusFilter === f ? "#2B1D11" : "#FAF8F5",
                  color: statusFilter === f ? "#FFFFFF" : "var(--text-secondary)",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                {f === "ALL" ? "All" : f === "APPROVED" ? "Approved" : "Draft / Review"}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: "auto", border: "1px solid var(--border-subtle)", borderRadius: "10px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "960px" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--bg-card-subtle)", borderBottom: "1.5px solid var(--border-subtle)" }}>
                <th style={{ padding: "12px 14px", textAlign: "left", fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase" }}>BOM Number</th>
                <th style={{ padding: "12px 14px", textAlign: "left", fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase" }}>Finished Product</th>
                <th style={{ padding: "12px 14px", textAlign: "left", fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase" }}>Version</th>
                <th style={{ padding: "12px 14px", textAlign: "left", fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase" }}>Batch Size</th>
                <th style={{ padding: "12px 14px", textAlign: "left", fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase" }}>Ingredients</th>
                <th style={{ padding: "12px 14px", textAlign: "left", fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase" }}>Expected Yield</th>
                <th style={{ padding: "12px 14px", textAlign: "left", fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase" }}>Status</th>
                <th style={{ padding: "12px 14px", textAlign: "right", fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBOMs.length > 0 ? (
                filteredBOMs.map((bom) => (
                  <tr key={bom.bomId} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                    <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                      <span style={{ fontSize: "12px", fontFamily: "var(--font-mono)", fontWeight: 800, color: "#0284C7" }}>
                        {bom.bomNumber}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)" }}>{bom.finishedSkuName}</div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{bom.finishedSkuCode || "—"}</div>
                    </td>
                    <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                      <span style={{ fontSize: "11px", fontWeight: 800, fontFamily: "var(--font-mono)", padding: "2px 6px", backgroundColor: "var(--bg-card-subtle)", borderRadius: "4px" }}>
                        {bom.revision}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px", whiteSpace: "nowrap", fontSize: "12px", fontWeight: 600 }}>
                      {bom.batchSize}
                    </td>
                    <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                      <Badge variant="cyan">
                        {bom.components?.length || 0} {(bom.components?.length || 0) === 1 ? "Ingredient" : "Ingredients"}
                      </Badge>
                    </td>
                    <td style={{ padding: "12px 14px", whiteSpace: "nowrap", fontSize: "12px", fontWeight: 700, fontFamily: "var(--font-mono)" }}>
                      {bom.yieldTarget}
                    </td>
                    <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                      <button
                        onClick={() => setApprovalModalBOM(bom)}
                        style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer" }}
                        title="Manage approval status"
                      >
                        <Badge variant={bom.approvalStatus === "Approved" ? "emerald" : bom.approvalStatus === "Rejected" ? "rose" : "amber"}>
                          {bom.approvalStatus} ({bom.status})
                        </Badge>
                      </button>
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "right", whiteSpace: "nowrap" }}>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                        {bom.approvalStatus === "Approved" ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={Copy}
                            onClick={() => handleCreateNewVersionFromBom(bom)}
                            title="Create New BOM Version (Preserves Approved)"
                          >
                            New Version
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={Edit2}
                            onClick={() => setEditingBOM({ ...bom, components: (bom.components || []).map((c) => ({ ...c })) })}
                            title="Edit Draft BOM"
                          />
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          icon={History}
                          onClick={() => setRevisionModalBOM(bom)}
                          title="Version History"
                        />
                        {bom.approvalStatus !== "Approved" && (
                          <Button
                            variant="outline"
                            size="sm"
                            icon={Trash2}
                            onClick={() => handleDeleteBom(bom)}
                            title="Delete Draft BOM"
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} style={{ padding: "28px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>
                    No BOM recipes found. Click "Create BOM" to define a recipe using existing Item Master records.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create BOM Modal */}
      {isAddModalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ background: "white", borderRadius: "16px", width: "100%", maxWidth: "820px", maxHeight: "90vh", overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 800, margin: 0 }}>Create BOM / Recipe</h2>
              <button onClick={() => setIsAddModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} /></button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>BOM Number (Auto)</label>
                <input
                  type="text"
                  value={newBOM.bomNumber}
                  onChange={(e) => setNewBOM((p) => ({ ...p, bomNumber: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px", background: "#FAF8F5" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Finished Product *</label>
                <select
                  value={newBOM.finishedSkuId}
                  onChange={(e) => {
                    const skuId = e.target.value;
                    const sku = skuLookup.get(skuId);
                    const ver = getNextVersionForSku(skuId);
                    setNewBOM((p) => ({
                      ...p,
                      finishedSkuId: skuId,
                      batchUom: sku?.uom || p.batchUom,
                      revision: ver,
                      bomNumber: buildAutoBomNumber(skuId, ver),
                    }));
                  }}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                >
                  {finishedSkus.map((s) => (
                    <option key={s.id || s.skuId} value={s.id || s.skuId}>
                      {s.skuCode} — {s.name} ({s.uom})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>BOM Version (Auto)</label>
                <input
                  type="text"
                  value={newBOM.revision}
                  readOnly
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px", background: "#FAF8F5" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Batch Size (Expected Output) *</label>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={newBOM.batchSizeNum}
                  onChange={(e) => setNewBOM((p) => ({ ...p, batchSizeNum: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Batch Unit *</label>
                <select
                  value={newBOM.batchUom}
                  onChange={(e) => setNewBOM((p) => ({ ...p, batchUom: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                >
                  {unitOptions.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                  Expected Yield % (Auto: {newBomMetrics.calculatedYieldPct}%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder={`${newBomMetrics.calculatedYieldPct}`}
                  value={newBOM.expectedYieldPct}
                  onChange={(e) => setNewBOM((p) => ({ ...p, expectedYieldPct: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Effective Date</label>
                <input
                  type="date"
                  value={newBOM.effectiveDate}
                  onChange={(e) => setNewBOM((p) => ({ ...p, effectiveDate: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                />
              </div>
            </div>

            {/* Ingredients Section */}
            <div style={{ borderTop: "1px solid #E8DDCF", paddingTop: "14px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                <h3 style={{ fontSize: "14px", fontWeight: 700, margin: 0 }}>Ingredients &amp; Components (From Item Master)</h3>
                <Button variant="secondary" size="sm" icon={Plus} onClick={() => handleAddComponent(false)}>
                  Add Ingredient
                </Button>
              </div>

              {newBomMetrics.enrichedComponents.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {newBomMetrics.enrichedComponents.map((comp, idx) => (
                    <div key={comp.id || idx} className="responsive-bom-row">
                      <select
                        value={comp.skuId}
                        onChange={(e) => {
                          const ing = skuLookup.get(e.target.value);
                          setNewBOM((prev) => ({
                            ...prev,
                            components: prev.components.map((c, i) =>
                              i === idx ? { ...c, skuId: ing?.id || ing?.skuId, skuCode: ing?.skuCode, name: ing?.name, uom: ing?.uom || c.uom } : c
                            ),
                          }));
                        }}
                        style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                      >
                        {eligibleIngredientSkus.map((s) => (
                          <option key={s.id || s.skuId} value={s.id || s.skuId}>
                            {s.skuCode} — {s.name} ({s.uom})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="0.0001"
                        step="any"
                        value={comp.quantity}
                        onChange={(e) =>
                          setNewBOM((prev) => ({
                            ...prev,
                            components: prev.components.map((c, i) => (i === idx ? { ...c, quantity: e.target.value } : c)),
                          }))
                        }
                        style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                      />
                      <select
                        value={comp.uom}
                        onChange={(e) =>
                          setNewBOM((prev) => ({
                            ...prev,
                            components: prev.components.map((c, i) => (i === idx ? { ...c, uom: e.target.value } : c)),
                          }))
                        }
                        style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                      >
                        {unitOptions.map((u) => <option key={u} value={u}>{u}</option>)}
                      </select>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)" }} title="Standard Cost">${comp.standardCost.toFixed(2)}</div>
                      <div style={{ fontSize: "12px", fontWeight: 700 }} title="Total Line Cost">${comp.totalCost.toFixed(2)}</div>
                      <button
                        onClick={() => setNewBOM((p) => ({ ...p, components: p.components.filter((_, i) => i !== idx) }))}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#DC2626" }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: "14px", background: "#FAF8F5", borderRadius: "8px", fontSize: "12px", color: "var(--text-muted)", textAlign: "center" }}>
                  No ingredients added yet. Click "Add Ingredient" to select existing materials.
                </div>
              )}

              <div style={{ marginTop: "12px", padding: "12px", background: "#FAF8F5", borderRadius: "10px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", fontSize: "12px" }}>
                <span><strong>Total Normalized Input:</strong> {newBomMetrics.totalNormalizedInput} {newBOM.batchUom}</span>
                <span><strong>Expected Output:</strong> {Number(newBOM.batchSizeNum || 0)} {newBOM.batchUom}</span>
                <span><strong>Calculated Yield:</strong> {newBomMetrics.calculatedYieldPct}%</span>
                <span><strong>Total Material Cost:</strong> ${newBomMetrics.totalMaterialCost.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", borderTop: "1px solid #E8DDCF", paddingTop: "14px" }}>
              <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
              <Button variant="secondary" disabled={submitting} onClick={() => handleCreateSubmit("Draft")}>Save as Draft</Button>
              <Button variant="primary" disabled={submitting} onClick={() => handleCreateSubmit("Under Review")}>Submit for Approval</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Draft BOM Modal */}
      {editingBOM && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ background: "white", borderRadius: "16px", width: "100%", maxWidth: "820px", maxHeight: "90vh", overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 800, margin: 0 }}>Edit Draft BOM — {editingBOM.bomNumber} ({editingBOM.revision})</h2>
              <button onClick={() => setEditingBOM(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} /></button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Batch Size *</label>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={editingBOM.batchSizeNum}
                  onChange={(e) => setEditingBOM((p) => ({ ...p, batchSizeNum: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Batch Unit *</label>
                <select
                  value={editingBOM.batchUom}
                  onChange={(e) => setEditingBOM((p) => ({ ...p, batchUom: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                >
                  {unitOptions.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                  Expected Yield % (Calc: {editBomMetrics.calculatedYieldPct}%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editingBOM.expectedYieldPct}
                  onChange={(e) => setEditingBOM((p) => ({ ...p, expectedYieldPct: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Effective Date</label>
                <input
                  type="date"
                  value={editingBOM.effectiveDate || ""}
                  onChange={(e) => setEditingBOM((p) => ({ ...p, effectiveDate: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #D6CCC0", fontSize: "13px" }}
                />
              </div>
            </div>

            <div style={{ borderTop: "1px solid #E8DDCF", paddingTop: "14px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                <h3 style={{ fontSize: "14px", fontWeight: 700, margin: 0 }}>Ingredients</h3>
                <Button variant="secondary" size="sm" icon={Plus} onClick={() => handleAddComponent(true)}>
                  Add Ingredient
                </Button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {editBomMetrics.enrichedComponents.map((comp, idx) => (
                  <div key={comp.id || idx} className="responsive-bom-row">
                    <select
                      value={comp.skuId}
                      onChange={(e) => {
                        const ing = skuLookup.get(e.target.value);
                        setEditingBOM((prev) => ({
                          ...prev,
                          components: prev.components.map((c, i) =>
                            i === idx ? { ...c, skuId: ing?.id || ing?.skuId, skuCode: ing?.skuCode, name: ing?.name, uom: ing?.uom || c.uom } : c
                          ),
                        }));
                      }}
                      style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                    >
                      {eligibleIngredientSkus.map((s) => (
                        <option key={s.id || s.skuId} value={s.id || s.skuId}>
                          {s.skuCode} — {s.name} ({s.uom})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0.0001"
                      step="any"
                      value={comp.quantity}
                      onChange={(e) =>
                        setEditingBOM((prev) => ({
                          ...prev,
                          components: prev.components.map((c, i) => (i === idx ? { ...c, quantity: e.target.value } : c)),
                        }))
                      }
                      style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                    />
                    <select
                      value={comp.uom}
                      onChange={(e) =>
                        setEditingBOM((prev) => ({
                          ...prev,
                          components: prev.components.map((c, i) => (i === idx ? { ...c, uom: e.target.value } : c)),
                        }))
                      }
                      style={{ padding: "7px 8px", borderRadius: "6px", border: "1px solid #D6CCC0", fontSize: "12px" }}
                    >
                      {unitOptions.map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                    <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>${comp.standardCost.toFixed(2)}</div>
                    <div style={{ fontSize: "12px", fontWeight: 700 }}>${comp.totalCost.toFixed(2)}</div>
                    <button
                      onClick={() => setEditingBOM((p) => ({ ...p, components: p.components.filter((_, i) => i !== idx) }))}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "#DC2626" }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: "12px", padding: "12px", background: "#FAF8F5", borderRadius: "10px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", fontSize: "12px" }}>
                <span><strong>Total Normalized Input:</strong> {editBomMetrics.totalNormalizedInput} {editingBOM.batchUom}</span>
                <span><strong>Calculated Yield:</strong> {editBomMetrics.calculatedYieldPct}%</span>
                <span><strong>Total Material Cost:</strong> ${editBomMetrics.totalMaterialCost.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", borderTop: "1px solid #E8DDCF", paddingTop: "14px" }}>
              <Button variant="outline" onClick={() => setEditingBOM(null)}>Cancel</Button>
              <Button variant="primary" disabled={submitting} onClick={handleUpdateSubmit}>Save Changes</Button>
            </div>
          </div>
        </div>
      )}

      {revisionModalBOM && (
        <RevisionHistoryModal
          isOpen={true}
          onClose={() => setRevisionModalBOM(null)}
          title={`BOM Version History — ${revisionModalBOM.finishedSkuName}`}
          revisions={revisionModalBOM.revisionHistory || []}
        />
      )}

      {approvalModalBOM && (
        <ApprovalWorkflowModal
          isOpen={true}
          onClose={() => setApprovalModalBOM(null)}
          item={approvalModalBOM}
          title={`BOM Approval — ${approvalModalBOM.bomNumber} (${approvalModalBOM.revision})`}
          onApprove={() => handleApproveBom(approvalModalBOM)}
          onReject={() => handleRejectBom(approvalModalBOM)}
        />
      )}
    </div>
  );
}

export default BOMRecipesPage;

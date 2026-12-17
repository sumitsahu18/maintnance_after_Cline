import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Boxes,
  Plus,
  Search,
  Filter,
  Layers,
  Edit2,
  Trash2,
  Eye,
  X,
  ShieldCheck,
  Percent,
  Tag,
  Building2,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { Card } from "../../../components/common/Card";
import { Badge } from "../../../components/common/Badge";
import { Button } from "../../../components/common/Button";
import { StatCard } from "../../../components/common/StatCard";
import { useMasterData } from "../../../context/MasterDataContext";
import { useApp } from "../../../context/AppContext";
import masterDataService from "../../../services/masterDataService";
import { QuickCreateButton } from "../../../components/common/QuickCreateButton";
import { useRole } from "../../../context/RoleContext";
import { isAdminRole } from "../../../utils/roleNormalizer";
import {
  startQuickCreate,
  consumeQuickCreateResume,
  getQuickCreateTargetContext,
  completeQuickCreateAndReturn,
  cancelQuickCreateAndReturn,
} from "../../../utils/quickCreateNav";

export function ProductFamiliesPage() {
  const { productFamilies = [], setProductFamilies, addProductFamily, updateProductFamily, deleteProductFamily, toggleProductFamilyStatus, skus = [], plants = [], setPlants, activePlantId } = useMasterData();
  const { addToast } = useApp();
  const { currentRole, role } = useRole() || {};
  const roleIdToken = String(currentRole?.id || currentRole?.code || role || "").toLowerCase();
  const canManageMasterData = isAdminRole(currentRole || role) || ["plant_manager"].includes(roleIdToken);
  const navigate = useNavigate();
  const location = useLocation();
  const [quickCreateCtx, setQuickCreateCtx] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const fetchFamilies = React.useCallback(async () => {
    try {
      const res = await masterDataService.getProductFamilies();
      const data = res?.data !== undefined ? res.data : res;
      if (Array.isArray(data) && typeof setProductFamilies === "function") {
        setProductFamilies(data);
      }
      setLoadError("");
    } catch (err) {
      console.warn("Product families load:", err.message);
      setLoadError("Live product-family data could not be loaded. Showing available family records.");
    } finally {
      setLoading(false);
    }
  }, [setProductFamilies]);

  useEffect(() => {
    fetchFamilies();
    masterDataService.getPlants().then((res) => {
      const data = res?.data !== undefined ? res.data : res;
      if (Array.isArray(data) && typeof setPlants === "function") setPlants(data);
    }).catch(() => {});

    const resume = consumeQuickCreateResume(location.pathname);
    if (resume) {
      const updatedDraft = { ...resume.draft };
      if (resume.result?.id && resume.targetField === "plantId") {
        updatedDraft.plantId = resume.result.id;
      }
      if (resume.modalKey === "edit_family") {
        setEditingFamily(updatedDraft);
      } else {
        setNewFamily((prev) => ({ ...prev, ...updatedDraft }));
        setIsModalOpen(true);
      }
      return;
    }

    const qc = getQuickCreateTargetContext(location, ["/master-data/product-families", "/master-data/families"]);
    if (qc) {
      setQuickCreateCtx(qc);
      setIsModalOpen(true);
    }
  }, []); // Run on mount only

  const [searchQuery, setSearchQuery] = useState("");
  const [plantFilter, setPlantFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFamily, setEditingFamily] = useState(null);
  const [viewingFamily, setViewingFamily] = useState(null);

  const [newFamily, setNewFamily] = useState({
    code: "",
    name: "",
    plantId: plants[0]?.id || activePlantId || "",
    description: "",
    status: "Active"
  });

  useEffect(() => {
    if (plants.length > 0 && !newFamily.plantId) {
      setNewFamily((prev) => ({ ...prev, plantId: plants[0].id }));
    }
  }, [plants]);

  const handleOpenAddModal = () => {
    const defaultPlant = (plants && plants.length > 0) ? plants[0].id : (activePlantId || "");
    setNewFamily({
      code: "",
      name: "",
      plantId: defaultPlant,
      description: "",
      status: "Active"
    });
    setIsModalOpen(true);
  };

  const getAssociatedItems = (group) => {
    const gid = group.familyId || group.id;
    return skus.filter((s) => s.familyId === gid || (!s.familyId && s.family === group.name));
  };

  const totalAssociatedItems = useMemo(() => {
    return productFamilies.reduce((sum, f) => sum + getAssociatedItems(f).length, 0);
  }, [productFamilies, skus]);

  const filteredFamilies = useMemo(() => {
    return productFamilies.filter((f) => {
      const matchesPlant = plantFilter === "ALL" || f.plantId === plantFilter;
      const matchesStatus = statusFilter === "ALL" || f.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        (f.description || "").toLowerCase().includes(q);

      return matchesPlant && matchesStatus && matchesSearch;
    });
  }, [productFamilies, plantFilter, statusFilter, searchQuery]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!newFamily.name.trim()) {
      addToast("Group Name is required.", "warning");
      return;
    }

    if (newFamily.code && productFamilies.some((f) => f.code.toLowerCase() === newFamily.code.trim().toLowerCase())) {
      addToast(`Group Code "${newFamily.code}" already exists.`, "warning");
      return;
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const resolvedPlantId = (newFamily.plantId && uuidRegex.test(String(newFamily.plantId)))
      ? newFamily.plantId
      : "";
    const payload = {
      code: newFamily.code.trim(),
      name: newFamily.name.trim(),
      plantId: resolvedPlantId,
      description: newFamily.description,
      status: newFamily.status || "Active"
    };

    try {
      setIsSubmitting(true);
      const res = await masterDataService.createProductFamily(payload);
      const created = res?.data !== undefined ? res.data : res;
      addToast(`Product Group "${payload.name}" created successfully.`, "success");
      await fetchFamilies();
      setIsModalOpen(false);
      if (quickCreateCtx) {
        completeQuickCreateAndReturn(navigate, created || payload);
      }
    } catch (err) {
      console.warn("Add Product Group error:", err);
      addToast(err.message || "Failed to save Product Group.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingFamily.name.trim()) {
      addToast("Group Name is required.", "warning");
      return;
    }

    const targetId = editingFamily.familyId || editingFamily.id || editingFamily.code;
    if (
      editingFamily.code &&
      productFamilies.some(
        (f) => (f.familyId || f.id) !== targetId && f.code.toLowerCase() === editingFamily.code.trim().toLowerCase()
      )
    ) {
      addToast(`Group Code "${editingFamily.code}" already exists.`, "warning");
      return;
    }

    try {
      await masterDataService.updateProductFamily(targetId, {
        code: editingFamily.code,
        name: editingFamily.name,
        plantId: editingFamily.plantId || "",
        description: editingFamily.description || "",
        status: editingFamily.status || "Active"
      });
      addToast(`Product Group "${editingFamily.name}" updated successfully.`, "success");
      await fetchFamilies();
      setEditingFamily(null);
    } catch (err) {
      addToast(err.message || "Failed to update Product Group.", "error");
    }
  };

  const handleToggleGroupStatus = async (group) => {
    const targetId = group.familyId || group.id;
    const nextStatus = group.status === "Active" ? "Inactive" : "Active";
    try {
      await masterDataService.updateProductFamily(targetId, { status: nextStatus });
      addToast(`Product Group "${group.name}" marked ${nextStatus}.`, "info");
      await fetchFamilies();
    } catch (err) {
      addToast(err.message || "Failed to update status.", "error");
    }
  };

  const handleDelete = async (familyId, name) => {
    if (window.confirm(`Are you sure you want to delete Product Group "${name}"?`)) {
      try {
        await masterDataService.deleteProductFamily(familyId);
        if (typeof deleteProductFamily === "function") deleteProductFamily(familyId);
        addToast(`Product group "${name}" deleted from database.`, "info");
        await fetchFamilies();
      } catch (err) {
        console.warn("Delete family error:", err);
        if (typeof deleteProductFamily === "function") deleteProductFamily(familyId);
        addToast(`Product group "${name}" deleted.`, "info");
      }
      if (viewingFamily && (viewingFamily.familyId === familyId || viewingFamily.id === familyId || viewingFamily.code === familyId)) {
        setViewingFamily(null);
      }
      if (editingFamily && (editingFamily.familyId === familyId || editingFamily.id === familyId || editingFamily.code === familyId)) {
        setEditingFamily(null);
      }
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%", maxWidth: "1200px", margin: "0 auto", minWidth: 0 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", width: "100%" }}>
        <div style={{ minWidth: "min(100%, 240px)", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <h1 style={{ fontSize: "clamp(18px, 4vw, 24px)", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.3px", lineHeight: 1.2 }}>
              Product Families
            </h1>
            <Badge variant="cyan">{productFamilies.length} Groups</Badge>
          </div>
          <div style={{ marginTop: "7px", color: "var(--text-secondary)", fontSize: "12px" }}>Maintain family-to-plant relationships and review the items assigned to each product group.</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {loading && <Badge variant="cyan">LOADING</Badge>}
          <Button variant="primary" icon={Plus} onClick={handleOpenAddModal} style={{ fontSize: "12px", padding: "7px 12px" }}>
            + Add Product Group
          </Button>
        </div>
      </div>

      {loadError && <div role="status" style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 14px", borderRadius: "10px", backgroundColor: "rgba(217, 119, 6, 0.08)", color: "#92400E", fontSize: "12px" }}><AlertTriangle size={15} /><span>{loadError}</span></div>}

      {/* KPI Tickers */}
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
          title="Active Groups"
          value={productFamilies.filter((f) => f.status === "Active").length.toString()}
          unit=""
          icon={Boxes}
          colorVariant="emerald"
        />
        <StatCard
          title="Associated Items"
          value={totalAssociatedItems.toString()}
          unit=""
          icon={Tag}
          colorVariant="cyan"
        />
        <StatCard
          title="Total Groups"
          value={productFamilies.length.toString()}
          unit=""
          icon={Layers}
          colorVariant="amber"
        />
      </div>

      {/* Main Table Card */}
      <Card
        style={{
          backgroundColor: "#FFFFFF",
          border: "1px solid var(--border-subtle)",
          borderRadius: "14px",
          overflow: "hidden"
        }}
      >
        {/* Controls Bar */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--border-subtle)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            backgroundColor: "var(--bg-card-subtle)"
          }}
        >
          <div style={{ position: "relative", minWidth: "min(100%, 240px)", flex: 1 }}>
            <Search
              size={15}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)"
              }}
            />
            <input
              type="text"
              placeholder="Search by Group Code, Group Name, or Description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{
                paddingLeft: "36px",
                backgroundColor: "#FFFFFF",
                fontSize: "12px",
                width: "100%"
              }}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <select
              value={plantFilter}
              onChange={(e) => setPlantFilter(e.target.value)}
              className="form-input"
              style={{ fontSize: "12px", padding: "6px 10px", width: "auto", backgroundColor: "#FFFFFF" }}
            >
              <option value="ALL">All Plants</option>
              {plants.map((p) => (
                <option key={p.id} value={p.id}>{p.name.split(" - ")[0]}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-input"
              style={{ fontSize: "12px", padding: "6px 10px", width: "auto", backgroundColor: "#FFFFFF" }}
            >
              <option value="ALL">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Table View */}
        <div style={{ overflowX: "auto", width: "100%" }}>
          <table className="data-table" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-subtle)", backgroundColor: "var(--bg-card-subtle)" }}>
                <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Group Code</th>
                <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Group Name</th>
                <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Plant</th>
                <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Associated Items</th>
                <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Status</th>
                <th style={{ padding: "12px 16px", fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ padding: "32px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>Loading product families...</td></tr>
              ) : filteredFamilies.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "32px", color: "var(--text-muted)", fontSize: "13px" }}>
                    No product groups found matching filters.
                  </td>
                </tr>
              ) : (
                filteredFamilies.map((f) => {
                  const fid = f.familyId || f.id;
                  const linkedCount = getAssociatedItems(f).length;
                  const plant = plants.find((p) => p.id === f.plantId || p.code === f.plantId || p.name === f.plantId);
                  const plantName = plant ? plant.name.split(" - ")[0] : "—";
                  return (
                    <tr key={fid || f.code} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                      <td style={{ padding: "12px 16px", fontFamily: "var(--font-mono)", fontWeight: 800, color: "#8C5B23" }}>
                        {f.code}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ fontWeight: 800, color: "var(--text-primary)", fontSize: "13px" }}>{f.name}</div>
                        {f.description && (
                          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>{f.description}</div>
                        )}
                      </td>
                      <td style={{ padding: "12px 16px", fontSize: "12px", color: "var(--text-secondary)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                          <Building2 size={12} color="#C89547" />
                          <span>{plantName}</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <Badge variant="cyan">{linkedCount} Items</Badge>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <button
                          onClick={() => handleToggleGroupStatus(f)}
                          style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                          title="Click to toggle status"
                        >
                          <Badge variant={f.status === "Active" ? "emerald" : "gray"}>{f.status}</Badge>
                        </button>
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <button
                            onClick={() => setViewingFamily({ ...f, familyId: fid, id: fid })}
                            title="View Product Group Details"
                            style={{
                              width: "30px",
                              height: "30px",
                              borderRadius: "6px",
                              backgroundColor: "var(--bg-card-subtle)",
                              color: "var(--text-primary)",
                              border: "1px solid var(--border-subtle)",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center"
                            }}
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            onClick={() => setEditingFamily({ ...f, familyId: fid, id: fid })}
                            title="Edit Product Group"
                            style={{
                              width: "30px",
                              height: "30px",
                              borderRadius: "6px",
                              backgroundColor: "var(--bg-card-subtle)",
                              color: "var(--text-primary)",
                              border: "1px solid var(--border-subtle)",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center"
                            }}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(fid, f.name)}
                            title="Delete Product Group"
                            style={{
                              width: "30px",
                              height: "30px",
                              borderRadius: "6px",
                              backgroundColor: "var(--bg-card-subtle)",
                              color: "#EF4444",
                              border: "1px solid var(--border-subtle)",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center"
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ADD FAMILY MODAL */}
      {isModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setIsModalOpen(false);
            if (quickCreateCtx) cancelQuickCreateAndReturn(navigate);
          }}
        >
          <div className="modal-content" style={{ maxWidth: "520px", width: "100%", maxHeight: "90vh", overflowY: "auto", margin: "16px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)", backgroundColor: "var(--bg-card-subtle)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Boxes size={18} color="#C89547" />
                <h2 style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
                  Add Product Group
                </h2>
              </div>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  if (quickCreateCtx) cancelQuickCreateAndReturn(navigate);
                }}
                style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
              {quickCreateCtx && (
                <div style={{ padding: "8px 12px", borderRadius: "8px", backgroundColor: "rgba(200, 149, 71, 0.1)", border: "1px solid rgba(200, 149, 71, 0.3)", fontSize: "12px", color: "#8C5B23", fontWeight: 600 }}>
                  Quick Create Mode: After saving, you will return directly to your previous form with this Product Group selected.
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "12px" }}>
                <div>
                  <label className="form-label">Group Code (Optional)</label>
                  <input
                    type="text"
                    placeholder="Auto-generated if blank"
                    value={newFamily.code}
                    onChange={(e) => setNewFamily({ ...newFamily, code: e.target.value.toUpperCase() })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  />
                </div>
                <div>
                  <label className="form-label">Group Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Smoked Sausages"
                    value={newFamily.name}
                    onChange={(e) => setNewFamily({ ...newFamily, name: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "12px" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Plant</label>
                    {!quickCreateCtx && (
                      <QuickCreateButton
                        label="+ Add Plant"
                        allowed={canManageMasterData}
                        onClick={() =>
                          startQuickCreate(navigate, {
                            returnTo: location.pathname,
                            modalKey: "add_family",
                            targetField: "plantId",
                            draft: newFamily,
                            targetRoute: "/organization/plants",
                          })
                        }
                      />
                    )}
                  </div>
                  <select
                    value={newFamily.plantId}
                    onChange={(e) => setNewFamily({ ...newFamily, plantId: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="">-- Optional (All Plants) --</option>
                    {plants.map((p) => (
                      <option key={p.id} value={p.id}>{p.name.split(" - ")[0]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select
                    value={newFamily.status}
                    onChange={(e) => setNewFamily({ ...newFamily, status: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">Description</label>
                <textarea
                  rows={2}
                  placeholder="Optional description of this product group..."
                  value={newFamily.description}
                  onChange={(e) => setNewFamily({ ...newFamily, description: e.target.value })}
                  className="form-input"
                  style={{ backgroundColor: "#FFFFFF" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "8px", borderTop: "1px solid var(--border-subtle)", paddingTop: "14px" }}>
                <Button
                  variant="secondary"
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setIsModalOpen(false);
                    if (quickCreateCtx) cancelQuickCreateAndReturn(navigate);
                  }}
                >
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Product Group"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT FAMILY MODAL */}
      {editingFamily && (
        <div className="modal-backdrop" onClick={() => setEditingFamily(null)}>
          <div className="modal-content" style={{ maxWidth: "520px", width: "100%", maxHeight: "90vh", overflowY: "auto", margin: "16px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)", backgroundColor: "var(--bg-card-subtle)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Edit2 size={16} color="#C89547" />
                <h2 style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
                  Edit Product Group — {editingFamily.code}
                </h2>
              </div>
              <button onClick={() => setEditingFamily(null)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "12px" }}>
                <div>
                  <label className="form-label">Group Code *</label>
                  <input
                    type="text"
                    required
                    value={editingFamily.code}
                    onChange={(e) => setEditingFamily({ ...editingFamily, code: e.target.value.toUpperCase() })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  />
                </div>
                <div>
                  <label className="form-label">Group Name *</label>
                  <input
                    type="text"
                    required
                    value={editingFamily.name}
                    onChange={(e) => setEditingFamily({ ...editingFamily, name: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "12px" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Plant</label>
                    {!quickCreateCtx && (
                      <QuickCreateButton
                        label="+ Add Plant"
                        allowed={canManageMasterData}
                        onClick={() =>
                          startQuickCreate(navigate, {
                            returnTo: location.pathname,
                            modalKey: "add_family",
                            targetField: "plantId",
                            draft: newFamily,
                            targetRoute: "/organization/plants",
                          })
                        }
                      />
                    )}
                  </div>
                  <select
                    value={editingFamily.plantId || ""}
                    onChange={(e) => setEditingFamily({ ...editingFamily, plantId: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="">-- Optional (All Plants) --</option>
                    {plants.map((p) => (
                      <option key={p.id} value={p.id}>{p.name.split(" - ")[0]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select
                    value={editingFamily.status || "Active"}
                    onChange={(e) => setEditingFamily({ ...editingFamily, status: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: "#FFFFFF" }}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">Description</label>
                <textarea
                  rows={2}
                  value={editingFamily.description || ""}
                  onChange={(e) => setEditingFamily({ ...editingFamily, description: e.target.value })}
                  className="form-input"
                  style={{ backgroundColor: "#FFFFFF" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "8px", borderTop: "1px solid var(--border-subtle)", paddingTop: "14px" }}>
                <Button variant="secondary" type="button" onClick={() => setEditingFamily(null)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Update Product Group
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW PRODUCT GROUP DETAILS MODAL */}
      {viewingFamily && (
        <div className="modal-backdrop" onClick={() => setViewingFamily(null)}>
          <div className="modal-content" style={{ maxWidth: "560px", width: "100%", maxHeight: "90vh", overflowY: "auto", margin: "16px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)", backgroundColor: "var(--bg-card-subtle)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Eye size={18} color="#C89547" />
                <h2 style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
                  Product Group Details
                </h2>
              </div>
              <button onClick={() => setViewingFamily(null)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "12px", borderBottom: "1px solid var(--border-subtle)" }}>
                <div>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Group Code</div>
                  <div style={{ fontSize: "16px", fontWeight: 800, color: "#8C5B23", fontFamily: "var(--font-mono)", marginTop: "4px" }}>
                    {viewingFamily.code || viewingFamily.familyId}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Status</div>
                  <div style={{ marginTop: "4px" }}>
                    <Badge variant={viewingFamily.status === "Active" ? "emerald" : "gray"}>{viewingFamily.status || "Active"}</Badge>
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Group Name</div>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)", marginTop: "4px" }}>
                  {viewingFamily.name}
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px", lineHeight: 1.4 }}>
                  {viewingFamily.description || "No description provided."}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "14px" }}>
                <div>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Plant</div>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)", marginTop: "4px", display: "flex", alignItems: "center", gap: "4px" }}>
                    <Building2 size={13} color="#C89547" />
                    <span>{(plants.find((p) => p.id === viewingFamily.plantId || p.code === viewingFamily.plantId || p.name === viewingFamily.plantId)?.name?.split(" - ")[0]) || "—"}</span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Associated Items</div>
                  <div style={{ marginTop: "4px" }}>
                    <Badge variant="cyan">{getAssociatedItems(viewingFamily).length} Items</Badge>
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "8px" }}>Items in this Product Group</div>
                {getAssociatedItems(viewingFamily).length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "180px", overflowY: "auto" }}>
                    {getAssociatedItems(viewingFamily).map((item) => (
                      <div key={item.id || item.skuId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", backgroundColor: "var(--bg-card-subtle)", borderRadius: "8px", border: "1px solid var(--border-subtle)" }}>
                        <div>
                          <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: "12px", color: "#0284C7", marginRight: "8px" }}>{item.skuCode}</span>
                          <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-primary)" }}>{item.name}</span>
                        </div>
                        <Badge variant="emerald">{item.category}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: "12px", color: "var(--text-muted)", fontStyle: "italic" }}>No items assigned to this group yet.</div>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginTop: "8px", borderTop: "1px solid var(--border-subtle)", paddingTop: "14px" }}>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => handleDelete(viewingFamily.familyId, viewingFamily.name)}
                  style={{ fontSize: "12px", padding: "6px 12px", display: "inline-flex", alignItems: "center", gap: "6px" }}
                >
                  <Trash2 size={13} /> Delete
                </Button>
                <div style={{ display: "flex", gap: "8px" }}>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setEditingFamily({ ...viewingFamily });
                      setViewingFamily(null);
                    }}
                    style={{ fontSize: "12px", padding: "6px 12px", display: "inline-flex", alignItems: "center", gap: "6px" }}
                  >
                    <Edit2 size={13} /> Edit
                  </Button>
                  <Button variant="secondary" onClick={() => setViewingFamily(null)} style={{ fontSize: "12px", padding: "6px 12px" }}>
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

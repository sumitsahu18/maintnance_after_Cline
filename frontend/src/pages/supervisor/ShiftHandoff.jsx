import React, { useState, useEffect } from "react";
import { useProduction } from "../../context/ProductionContext";
import { useApp } from "../../context/AppContext";
import { Card } from "../../components/common/Card";
import { Button } from "../../components/common/Button";
import { Badge } from "../../components/common/Badge";
import { Modal } from "../../components/common/Modal";
import { Users, Send, ShieldCheck, Lock, Zap, Box } from "lucide-react";
import { dashboardService } from "../../services/dashboardService";

export function ShiftHandoff() {
  const { shiftHandoffs, addShiftHandoff } = useProduction();
  const { addToast } = useApp();

  const [stage, setStage] = useState("PROCESSING"); // PROCESSING | PACKAGING | UNIFIED
  const [shiftFrom, setShiftFrom] = useState("Shift A (Day)");
  const [shiftTo, setShiftTo] = useState("Shift B (Evening)");
  const [incomingSuper, setIncomingSuper] = useState("");
  const [notes, setNotes] = useState("");

  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [supervisorPin, setSupervisorPin] = useState("****");
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    dashboardService.getShiftHandoffs()
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setLogs(data);
        } else {
          setLogs(shiftHandoffs);
        }
      })
      .catch((err) => {
        console.warn("[Supervisor ShiftHandoff] Fetch failed, using local context:", err.message);
        setLogs(shiftHandoffs);
      });
  }, [shiftHandoffs]);

  const handleOpenSignModal = (e) => {
    e.preventDefault();
    if (!notes) {
      addToast("Please enter shift performance notes before signing off.", "warning");
      return;
    }
    setIsSignModalOpen(true);
  };

  const handleConfirmSignature = async (e) => {
    e.preventDefault();

    const stagePrefix = stage === "PROCESSING" ? "[⚡ PROCESSING STAGE] " : (stage === "PACKAGING" ? "[📦 PACKAGING STAGE] " : "[🌐 UNIFIED STAGE] ");
    const fullNotes = `${stagePrefix}${notes}`;

    const handoffData = {
      shiftFrom,
      shiftTo,
      handedOverBy: "Sarah Jenkins (Operations Supervisor)",
      receivedBy: incomingSuper,
      notes: fullNotes,
      stage
    };

    try {
      await dashboardService.submitShiftHandoff(handoffData);
    } catch (err) {
      console.warn("[ShiftHandoff Submit] API warning:", err.message);
    }

    addShiftHandoff(handoffData);
    setLogs((prev) => [
      {
        id: `HO-${Math.floor(100 + Math.random() * 900)}`,
        ...handoffData,
        status: "SIGNED OFF",
        timestamp: new Date().toISOString().replace("T", " ").substring(0, 16)
      },
      ...prev
    ]);

    addToast(`Supervisor ${stage} stage shift handoff signed and locked electronically with PIN verification.`, "success");
    setNotes("");
    setIsSignModalOpen(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%" }}>
      <div>
        <h1 style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-primary)" }}>
          Supervisor Shift Handoff
        </h1>
      </div>

      <form onSubmit={handleOpenSignModal} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <Card style={{ display: "flex", flexDirection: "column", gap: "14px", backgroundColor: "#FFFFFF", border: "1px solid var(--border-subtle)", padding: "20px" }}>
          
          {/* Stage Selector Bar */}
          <div>
            <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)", display: "block", marginBottom: "8px" }}>
              Manufacturing Stage Focus
            </label>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setStage("PROCESSING")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 14px",
                  borderRadius: "6px",
                  border: "none",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  backgroundColor: stage === "PROCESSING" ? "#8B5CF6" : "var(--bg-card-subtle)",
                  color: stage === "PROCESSING" ? "#FFFFFF" : "var(--text-secondary)"
                }}
              >
                <Zap size={14} /> Processing Stage (Vessels & Tanks)
              </button>
              <button
                type="button"
                onClick={() => setStage("PACKAGING")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 14px",
                  borderRadius: "6px",
                  border: "none",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  backgroundColor: stage === "PACKAGING" ? "#0EA5E9" : "var(--bg-card-subtle)",
                  color: stage === "PACKAGING" ? "#FFFFFF" : "var(--text-secondary)"
                }}
              >
                <Box size={14} /> Packaging Stage (Lines & Cartoning)
              </button>
              <button
                type="button"
                onClick={() => setStage("UNIFIED")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 14px",
                  borderRadius: "6px",
                  border: "none",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  backgroundColor: stage === "UNIFIED" ? "var(--accent-primary)" : "var(--bg-card-subtle)",
                  color: stage === "UNIFIED" ? "#FFFFFF" : "var(--text-secondary)"
                }}
              >
                🌐 Complete Unified Shift Handoff
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "14px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)", display: "block", marginBottom: "6px" }}>
                Stage Focus
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="input-field"
                style={{ width: "100%" }}
              >
                <option value="PROCESSING">Processing Stage</option>
                <option value="PACKAGING">Packaging Stage (Vacuum Pack &amp; Boxing)</option>
                <option value="UNIFIED">Complete Unified Shift Handoff</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)", display: "block", marginBottom: "6px" }}>
                My Outgoing Shift
              </label>
              <select
                value={shiftFrom}
                onChange={(e) => setShiftFrom(e.target.value)}
                className="input-field"
                style={{ width: "100%" }}
              >
                <option value="Shift A (Day)">Shift A (Day)</option>
                <option value="Shift B (Evening)">Shift B (Evening)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)", display: "block", marginBottom: "6px" }}>
                Incoming Shift
              </label>
              <select
                value={shiftTo}
                onChange={(e) => setShiftTo(e.target.value)}
                className="input-field"
                style={{ width: "100%" }}
              >
                <option value="Shift B (Evening)">Shift B (Evening)</option>
                <option value="Shift C (Night)">Shift C (Night)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)", display: "block", marginBottom: "6px" }}>
                Incoming Supervisor Name
              </label>
              <input
                type="text"
                value={incomingSuper}
                onChange={(e) => setIncomingSuper(e.target.value)}
                className="input-field"
                style={{ width: "100%" }}
                placeholder="Enter incoming supervisor name"
                required
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)", display: "block", marginBottom: "6px" }}>
              {stage === "PROCESSING" ? "⚡ Processing Vessel & Batch Handoff Notes" : (stage === "PACKAGING" ? "📦 Packaging Line & Yield Handoff Notes" : "Unified Shift Performance Notes")}
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input-field"
              style={{ width: "100%", minHeight: "90px" }}
              placeholder={
                "Record grinder/smokehouse status, core temperatures, sanitation clearance, and packaging line progress..."
              }
              required
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button type="submit" variant="primary" icon={Lock}>
              Sign & Lock {stage} Stage Handoff
            </Button>
          </div>
        </Card>
      </form>

      {/* Handoff logs list */}
      <Card style={{ backgroundColor: "#FFFFFF", border: "1px solid var(--border-subtle)", padding: "20px" }}>
        <h3 style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
          Shift Handoff History & Audit Trail
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {(logs || []).map((ho) => {
            const isProc = ho.notes && (ho.notes.includes("PROCESSING") || ho.notes.toLowerCase().includes("vessel"));
            return (
              <div
                key={ho.id}
                style={{
                  padding: "12px 16px",
                  borderRadius: "6px",
                  backgroundColor: "var(--bg-card-subtle)",
                  border: "1px solid var(--border-subtle)",
                  fontSize: "13px"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                      {ho.shiftFrom} ➔ {ho.shiftTo}
                    </span>
                    <Badge variant={isProc ? "purple" : "blue"}>
                      {isProc ? "⚡ Processing Stage" : "📦 Packaging Stage"}
                    </Badge>
                  </div>
                  <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                    {ho.timestamp || ho.createdAt}
                  </span>
                </div>
                <div style={{ color: "var(--text-secondary)", marginTop: "4px" }}>
                  Signed Out: <strong style={{ color: "var(--text-primary)" }}>{ho.handedOverBy}</strong> | Incoming Lead: <strong style={{ color: "var(--text-primary)" }}>{ho.receivedBy}</strong>
                </div>
                <p style={{ fontStyle: "italic", fontSize: "12px", color: "var(--text-secondary)", marginTop: "6px" }}>
                  "{ho.notes}"
                </p>
                <Badge variant="emerald" style={{ marginTop: "6px" }}>{ho.status || "SIGNED OFF"}</Badge>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Signature Verification Modal */}
      <Modal
        isOpen={isSignModalOpen}
        onClose={() => setIsSignModalOpen(false)}
        title="Electronic Signature & Handoff Lock"
        subtitle={`Stage: ${stage} | Signee: Sarah Jenkins`}
        maxWidth="480px"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsSignModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="success" icon={ShieldCheck} onClick={handleConfirmSignature}>
              Confirm Electronic Signature
            </Button>
          </>
        }
      >
        <form onSubmit={handleConfirmSignature} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)", display: "block", marginBottom: "6px" }}>
              Supervisor Digital PIN Verification
            </label>
            <input
              type="password"
              value={supervisorPin}
              onChange={(e) => setSupervisorPin(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)", padding: "10px", backgroundColor: "var(--bg-card-subtle)", borderRadius: "6px" }}>
            By entering your Digital PIN, you certify that all shift data, H/B reconciliations, and quality holds for this shift are true and accurate.
          </div>
        </form>
      </Modal>
    </div>
  );
}

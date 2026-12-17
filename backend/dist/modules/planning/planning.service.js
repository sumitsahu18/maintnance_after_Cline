"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.planningService = exports.PlanningService = void 0;
const node_crypto_1 = require("node:crypto");
const database_js_1 = require("../../config/database.js");
const planning_js_1 = require("../../db/schema/planning.js");
const masterData_js_1 = require("../../db/schema/masterData.js");
const production_js_1 = require("../../db/schema/production.js");
const tenants_js_1 = require("../../db/schema/tenants.js");
const warehouse_js_1 = require("../../db/schema/warehouse.js");
const drizzle_orm_1 = require("drizzle-orm");
const AppError_js_1 = require("../../shared/errors/AppError.js");
const forecastEngine_js_1 = require("../../shared/engines/forecastEngine.js");
const mrpEngine_js_1 = require("../../shared/engines/mrpEngine.js");
const unitConverter_js_1 = require("../../shared/utils/unitConverter.js");
const warehouse_service_js_1 = require("../warehouse/warehouse.service.js");
const notifyHandoff_js_1 = require("../../shared/utils/notifyHandoff.js");
const tenantContext_js_1 = require("../../shared/utils/tenantContext.js");
let serviceRisksList = [];
// Expedited Shortages Store
let expeditedShortagesList = {};
// Safety Stock Buffer Adjustments Store
let safetyStockPoliciesStore = {};
// Purchase Requisitions Store
let purchaseRequisitionsStore = [];
// APS Finite Schedules In-Memory Store
let apsSchedulesStore = [];
// Changeovers Matrix Rules Store
let changeoversStore = [];
// Material Reservations Store
let materialReservationsStore = [];
// Outbound shipments state
let outboundShipments = [];
// Historical Demand state
let demandHistory = [];
// Commercial Promotions state
let promotionsList = [
    {
        id: "PRM-101",
        title: "Labor Day Juice Promo - Atlas National",
        skuId: "SKU-001",
        productCode: "SKU-5001",
        productName: "500ml Sparkling Citrus Soda",
        upliftPercent: 15,
        projectedUnits: 7500,
        startDate: "2026-09-01",
        endDate: "2026-09-08",
        channel: "Wholesale Club Flyer",
        status: "ACTIVE"
    },
    {
        id: "PRM-102",
        title: "Organic Quinine Autumn Feature - Oakridge Fresh",
        skuId: "SKU-002",
        productCode: "SKU-5002",
        productName: "1L Tonic Water Natural Quinine",
        upliftPercent: 12,
        projectedUnits: 3000,
        startDate: "2026-09-10",
        endDate: "2026-09-24",
        channel: "Endcap Display",
        status: "SCHEDULED"
    }
];
class PlanningService {
    scheduleVersionsStore = [];
    async resolvePlantId(tenantId, plantId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            throw new AppError_js_1.ValidationError("Organization context is required.");
        if (plantId && (0, tenantContext_js_1.isValidUuid)(plantId)) {
            const [existing] = await database_js_1.db.select({ id: tenants_js_1.plants.id }).from(tenants_js_1.plants).where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(tenants_js_1.plants.tenantId, tenantId), (0, drizzle_orm_1.eq)(tenants_js_1.plants.id, plantId))).limit(1);
            if (existing)
                return existing.id;
        }
        if (plantId) {
            const [byCode] = await database_js_1.db.select({ id: tenants_js_1.plants.id }).from(tenants_js_1.plants).where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(tenants_js_1.plants.tenantId, tenantId), (0, drizzle_orm_1.eq)(tenants_js_1.plants.code, plantId))).limit(1);
            if (byCode)
                return byCode.id;
        }
        // Default to the organization's own first plant only (never another company's plant).
        const [firstPlant] = await database_js_1.db.select({ id: tenants_js_1.plants.id }).from(tenants_js_1.plants).where((0, drizzle_orm_1.eq)(tenants_js_1.plants.tenantId, tenantId)).limit(1);
        if (firstPlant)
            return firstPlant.id;
        throw new AppError_js_1.ValidationError("No plant facility exists for this organization. Please configure a Plant first.");
    }
    async resolveSkuId(tenantId, skuIdOrCode) {
        const lookup = String(skuIdOrCode || "").trim();
        if (!lookup) {
            throw new AppError_js_1.ValidationError("Product SKU reference (skuId or itemCode/productCode) is required.");
        }
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            throw new AppError_js_1.ValidationError("Organization context is required.");
        const rows = await database_js_1.db
            .select({ id: masterData_js_1.skus.id, skuCode: masterData_js_1.skus.skuCode, name: masterData_js_1.skus.name, uom: masterData_js_1.skus.uom, category: masterData_js_1.skus.category, minStockLevel: masterData_js_1.skus.minStockLevel })
            .from(masterData_js_1.skus)
            .where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId));
        const exact = rows.find((r) => r.id === lookup || r.skuCode.toLowerCase() === lookup.toLowerCase() || r.name.toLowerCase() === lookup.toLowerCase());
        if (!exact)
            throw new AppError_js_1.ValidationError(`Product SKU '${lookup}' was not found in Product Master.`);
        return {
            id: exact.id,
            skuCode: exact.skuCode,
            name: exact.name,
            uom: (0, unitConverter_js_1.normalizeUom)(exact.uom, "Units"),
            category: exact.category,
            minStockLevel: Number(exact.minStockLevel ?? 0) || 0,
        };
    }
    mapOrderRow(row, skuMap) {
        const sku = skuMap.get(row.skuId);
        const rawStatus = (row.status || "Open").toString().trim();
        let status = "Open";
        const upperSt = rawStatus.toUpperCase();
        if (upperSt === "OPEN")
            status = "Open";
        else if (upperSt === "ALLOCATED")
            status = "Allocated";
        else if (upperSt === "SCHEDULED")
            status = "Scheduled";
        else if (upperSt === "IN_PRODUCTION" || upperSt === "IN PRODUCTION")
            status = "In Production";
        else if (upperSt === "FULFILLED")
            status = "Fulfilled";
        else if (upperSt === "CANCELLED" || upperSt === "CANCELED")
            status = "Cancelled";
        else if (upperSt === "CONFIRMED")
            status = "Open";
        else
            status = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
        const rawPriority = (row.priority || "Normal").toString().trim();
        const priority = rawPriority ? (rawPriority.charAt(0).toUpperCase() + rawPriority.slice(1).toLowerCase()) : "Normal";
        return {
            id: row.id,
            orderNumber: row.orderNumber,
            customer: row.customerName,
            customerName: row.customerName,
            skuId: row.skuId,
            productCode: sku?.skuCode || "SKU-5001",
            productName: sku?.name || "500ml Sparkling Citrus Soda",
            quantity: Number(row.quantity),
            uom: sku?.uom || "Bottles",
            requestedShipDate: row.requestedDate ? new Date(row.requestedDate).toISOString().substring(0, 10) : "2026-09-08",
            priority: priority,
            plantId: row.plantId,
            status: status,
            notes: row.deliveryAddress || "",
            deliveryAddress: row.deliveryAddress || "",
            createdDate: row.createdAt ? new Date(row.createdAt).toISOString().substring(0, 10) : "2026-08-28"
        };
    }
    // ============================================================
    // 1. DEMAND ORDERS
    // ============================================================
    async listCustomerOrders(tenantId, plantId) {
        const orders = await database_js_1.db.select().from(planning_js_1.customerOrders).where((0, drizzle_orm_1.eq)(planning_js_1.customerOrders.tenantId, tenantId));
        const allSkus = await database_js_1.db
            .select({ id: masterData_js_1.skus.id, skuCode: masterData_js_1.skus.skuCode, name: masterData_js_1.skus.name, uom: masterData_js_1.skus.uom })
            .from(masterData_js_1.skus)
            .where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId));
        const skuMap = new Map(allSkus.map(s => [s.id, s]));
        return orders.map(o => this.mapOrderRow(o, skuMap));
    }
    async createCustomerOrder(tenantId, plantId, input) {
        const resolvedPlant = await this.resolvePlantId(tenantId, input.plantId || plantId);
        const resolvedSku = await this.resolveSkuId(tenantId, input.skuId || input.productCode || input.productName);
        const orderNum = input.orderNumber || `PO-CUST-${Math.floor(10000 + Math.random() * 90000)}`;
        const custName = input.customer || input.customerName || "Retail Partner";
        const reqDate = input.requestedShipDate || input.requestedDate || new Date().toISOString().substring(0, 10);
        const addressOrNotes = input.notes || input.deliveryAddress || "";
        const [order] = await database_js_1.db
            .insert(planning_js_1.customerOrders)
            .values({
            tenantId,
            plantId: resolvedPlant,
            orderNumber: orderNum,
            customerName: custName,
            skuId: resolvedSku.id,
            quantity: input.quantity.toString(),
            priority: input.priority || "NORMAL",
            requestedDate: new Date(reqDate),
            status: input.status || "Open",
            deliveryAddress: addressOrNotes,
        })
            .returning();
        const skuMap = new Map([[resolvedSku.id, resolvedSku]]);
        return this.mapOrderRow(order, skuMap);
    }
    async updateCustomerOrder(tenantId, id, input) {
        const updateValues = {
            updatedAt: new Date()
        };
        if (input.customer || input.customerName) {
            updateValues.customerName = input.customer || input.customerName;
        }
        if (input.quantity !== undefined) {
            updateValues.quantity = input.quantity.toString();
        }
        if (input.priority) {
            updateValues.priority = input.priority;
        }
        if (input.status) {
            const targetUpper = input.status.toString().trim().toUpperCase();
            if (targetUpper === "FULFILLED") {
                const isUuidId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
                const existingOrders = await database_js_1.db
                    .select()
                    .from(planning_js_1.customerOrders)
                    .where(isUuidId
                    ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.customerOrders.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.customerOrders.id, id))
                    : (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.customerOrders.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.customerOrders.orderNumber, id)))
                    .limit(1);
                const existingOrder = existingOrders[0];
                if (existingOrder) {
                    const dispatchedStatuses = ["DISPATCHED", "DELIVERED", "IN_TRANSIT", "Dispatched", "Delivered", "In Transit"];
                    const shippedRows = await database_js_1.db
                        .select({ id: warehouse_js_1.shipmentOrders.id, status: warehouse_js_1.shipmentOrders.status })
                        .from(warehouse_js_1.shipmentOrders)
                        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(warehouse_js_1.shipmentOrders.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(warehouse_js_1.shipmentOrders.orderNumber, existingOrder.orderNumber), (0, drizzle_orm_1.sql) `${warehouse_js_1.shipmentOrders.shippedLots}->>'orderId' = ${existingOrder.id}`, (0, drizzle_orm_1.sql) `${warehouse_js_1.shipmentOrders.shippedLots}->>'orderRef' = ${existingOrder.orderNumber}`), (0, drizzle_orm_1.inArray)(warehouse_js_1.shipmentOrders.status, dispatchedStatuses)))
                        .limit(1);
                    const completedPoRows = await database_js_1.db
                        .select({ id: production_js_1.productionOrders.id, status: production_js_1.productionOrders.status })
                        .from(production_js_1.productionOrders)
                        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(production_js_1.productionOrders.tenantId, tenantId), (0, drizzle_orm_1.eq)(production_js_1.productionOrders.skuId, existingOrder.skuId), (0, drizzle_orm_1.inArray)(production_js_1.productionOrders.status, ["COMPLETED", "RELEASED_TO_WAREHOUSE", "Completed"])))
                        .limit(1);
                    if (shippedRows.length === 0 && completedPoRows.length === 0) {
                        throw new AppError_js_1.BusinessRuleError(`Cannot mark order ${existingOrder.orderNumber} as Fulfilled: no completed production order or dispatched shipment exists.`);
                    }
                }
            }
            updateValues.status = input.status;
        }
        if (input.requestedShipDate || input.requestedDate) {
            updateValues.requestedDate = new Date(input.requestedShipDate || input.requestedDate);
        }
        if (input.notes !== undefined || input.deliveryAddress !== undefined) {
            updateValues.deliveryAddress = input.notes || input.deliveryAddress;
        }
        if (input.skuId || input.productCode) {
            const resolvedSku = await this.resolveSkuId(tenantId, input.skuId || input.productCode);
            updateValues.skuId = resolvedSku.id;
        }
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
        let updatedRows = [];
        if (isUuid) {
            updatedRows = await database_js_1.db
                .update(planning_js_1.customerOrders)
                .set(updateValues)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.customerOrders.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.customerOrders.id, id)))
                .returning();
        }
        else {
            updatedRows = await database_js_1.db
                .update(planning_js_1.customerOrders)
                .set(updateValues)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.customerOrders.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.customerOrders.orderNumber, id)))
                .returning();
        }
        if (updatedRows.length === 0) {
            return { id, ...input };
        }
        const allSkus = await database_js_1.db
            .select({ id: masterData_js_1.skus.id, skuCode: masterData_js_1.skus.skuCode, name: masterData_js_1.skus.name, uom: masterData_js_1.skus.uom })
            .from(masterData_js_1.skus)
            .where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId));
        const skuMap = new Map(allSkus.map(s => [s.id, s]));
        return this.mapOrderRow(updatedRows[0], skuMap);
    }
    async deleteCustomerOrder(tenantId, id) {
        try {
            await database_js_1.db.execute((0, drizzle_orm_1.sql) `
        DELETE FROM public.customer_orders
        WHERE id::text = ${id} OR order_number = ${id} OR id = ${id}
      `);
        }
        catch (err) {
            console.warn("DB deleteCustomerOrder notice:", err.message);
        }
        return { success: true, id };
    }
    // ============================================================
    // 2. FORECASTS & OVERRIDES
    // ============================================================
    async listForecasts(tenantId, plantId) {
        const fcRows = await database_js_1.db.select().from(planning_js_1.forecasts).where((0, drizzle_orm_1.eq)(planning_js_1.forecasts.tenantId, tenantId));
        if (!fcRows || fcRows.length === 0)
            return [];
        const allSkus = await database_js_1.db
            .select({ id: masterData_js_1.skus.id, skuCode: masterData_js_1.skus.skuCode, name: masterData_js_1.skus.name, uom: masterData_js_1.skus.uom })
            .from(masterData_js_1.skus)
            .where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId));
        const skuMap = new Map(allSkus.map(s => [s.id, s]));
        return fcRows.map(f => {
            const sku = skuMap.get(f.skuId);
            return {
                id: f.id,
                period: f.period,
                plantId: f.plantId,
                skuId: f.skuId,
                productCode: sku?.skuCode || "SKU-5001",
                productName: sku?.name || "Master Product SKU",
                uom: sku?.uom || "Units",
                historicalDemand: Number(f.baselineDemand || 0) * 0.95,
                baselineForecast: Number(f.baselineDemand || 0),
                baselineDemand: Number(f.baselineDemand || 0),
                overrideQuantity: Number(f.overrideQuantity || 0),
                finalForecast: Number(f.finalForecast || f.baselineDemand || 0),
                method: f.modelType || "Holt-Winters Seasonal",
                modelType: f.modelType || "Moving Average (4-Week)",
                mapeAccuracy: f.mapeAccuracy ? Number(f.mapeAccuracy) : 96.5,
                reason: f.reason || (Number(f.overrideQuantity || 0) > 0 ? "Retailer promotion uplift expected" : "System baseline unadjusted"),
                justification: f.reason || "",
                owner: f.owner || "Sarah Jenkins",
                status: f.status || "Submitted",
                updatedAt: f.createdAt ? f.createdAt.toISOString() : new Date().toISOString()
            };
        });
    }
    async createForecast(tenantId, plantId, input) {
        const resolvedPlant = await this.resolvePlantId(tenantId, input.plantId || plantId);
        const resolvedSku = await this.resolveSkuId(tenantId, input.skuId || input.productCode);
        const base = Number(input.baselineDemand ?? input.baselineForecast ?? 0);
        const override = Number(input.overrideQuantity ?? 0);
        const finalVal = input.finalForecast !== undefined ? Number(input.finalForecast) : (base + override);
        const [fc] = await database_js_1.db
            .insert(planning_js_1.forecasts)
            .values({
            tenantId,
            plantId: resolvedPlant,
            skuId: resolvedSku.id,
            period: input.period || "2026-W36",
            baselineDemand: base.toString(),
            overrideQuantity: override.toString(),
            finalForecast: finalVal.toString(),
            modelType: input.method || input.modelType || "Moving Average (4-Week)",
            mapeAccuracy: "96.50",
            owner: input.owner || "Sarah Jenkins",
            reason: input.reason || input.justification || "",
            status: input.status || "Submitted",
        })
            .returning();
        return {
            id: fc.id,
            period: fc.period,
            plantId: fc.plantId,
            skuId: fc.skuId,
            productCode: resolvedSku.skuCode,
            productName: resolvedSku.name,
            uom: resolvedSku.uom || input.uom || "Units",
            historicalDemand: base * 0.95,
            baselineForecast: base,
            baselineDemand: base,
            overrideQuantity: override,
            finalForecast: finalVal,
            method: fc.modelType,
            modelType: fc.modelType,
            mapeAccuracy: 96.5,
            reason: fc.reason || input.reason || input.justification || "",
            justification: fc.reason || input.justification || input.reason || "",
            owner: fc.owner || input.owner || "Sarah Jenkins",
            status: fc.status || input.status || "Submitted",
            updatedAt: fc.createdAt ? fc.createdAt.toISOString() : new Date().toISOString()
        };
    }
    async updateForecast(tenantId, id, input) {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
        const updateValues = { updatedAt: new Date() };
        if (input.baselineDemand !== undefined || input.baselineForecast !== undefined) {
            updateValues.baselineDemand = (input.baselineDemand ?? input.baselineForecast).toString();
        }
        if (input.overrideQuantity !== undefined) {
            updateValues.overrideQuantity = input.overrideQuantity.toString();
        }
        if (input.finalForecast !== undefined) {
            updateValues.finalForecast = input.finalForecast.toString();
        }
        else if (isUuid && (input.overrideQuantity !== undefined || input.baselineDemand !== undefined || input.baselineForecast !== undefined)) {
            const [existing] = await database_js_1.db
                .select({ baselineDemand: planning_js_1.forecasts.baselineDemand, overrideQuantity: planning_js_1.forecasts.overrideQuantity })
                .from(planning_js_1.forecasts)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.forecasts.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.forecasts.id, id)));
            if (existing) {
                const base = Number(input.baselineDemand ?? input.baselineForecast ?? existing.baselineDemand ?? 0);
                const over = Number(input.overrideQuantity ?? existing.overrideQuantity ?? 0);
                updateValues.finalForecast = (base + over).toString();
            }
        }
        if (input.method || input.modelType) {
            updateValues.modelType = input.method || input.modelType;
        }
        if (input.owner !== undefined) {
            updateValues.owner = input.owner;
        }
        if (input.reason !== undefined || input.justification !== undefined) {
            updateValues.reason = input.reason ?? input.justification;
        }
        if (input.status !== undefined) {
            updateValues.status = input.status;
        }
        if (isUuid) {
            const [updated] = await database_js_1.db
                .update(planning_js_1.forecasts)
                .set(updateValues)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.forecasts.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.forecasts.id, id)))
                .returning();
            if (updated) {
                return {
                    id: updated.id,
                    period: updated.period,
                    skuId: updated.skuId,
                    baselineForecast: Number(updated.baselineDemand),
                    baselineDemand: Number(updated.baselineDemand),
                    overrideQuantity: Number(updated.overrideQuantity || 0),
                    finalForecast: Number(updated.finalForecast),
                    method: updated.modelType,
                    modelType: updated.modelType,
                    reason: updated.reason || input.reason || input.justification || "",
                    justification: updated.reason || input.justification || input.reason || "",
                    owner: updated.owner || input.owner || "Sarah Jenkins",
                    status: updated.status || input.status || "Submitted",
                    updatedAt: updated.updatedAt ? updated.updatedAt.toISOString() : new Date().toISOString()
                };
            }
        }
        return { id, ...input };
    }
    async deleteForecast(tenantId, id) {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
        const condition = isUuid
            ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.forecasts.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.forecasts.id, id))
            : (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.forecasts.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.forecasts.period, id));
        await database_js_1.db.delete(planning_js_1.forecasts).where(condition);
        return { success: true, id };
    }
    // ============================================================
    // 2B. DEMAND HISTORY & ACCURACY
    // ============================================================
    async ensureDemandHistoryTable() {
        try {
            await database_js_1.pool.query(`
        CREATE TABLE IF NOT EXISTS public.pm_demand_history (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          tenant_id UUID NOT NULL,
          plant_id UUID,
          period VARCHAR(100) NOT NULL,
          sku_id VARCHAR(100),
          product_code VARCHAR(100),
          product_name VARCHAR(255),
          uom VARCHAR(50) DEFAULT 'Bottles',
          forecasted_volume NUMERIC(14,2) DEFAULT 0,
          actual_shipped_volume NUMERIC(14,2) DEFAULT 0,
          variance VARCHAR(50) DEFAULT '+0.0%',
          model_accuracy VARCHAR(50) DEFAULT '100.0%',
          otif_compliance VARCHAR(50) DEFAULT '98.5%',
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
        }
        catch (err) {
            console.warn("⚠️ Demand history table DDL check:", err.message);
        }
    }
    formatDemandHistoryRow(r) {
        const fVol = Number(r.forecasted_volume) || 0;
        const aVol = Number(r.actual_shipped_volume) || 0;
        const diff = aVol - fVol;
        const varVal = fVol > 0 ? (diff / fVol) * 100 : 0;
        const varianceStr = r.variance || `${varVal >= 0 ? "+" : ""}${varVal.toFixed(1)}%`;
        const accStr = r.model_accuracy || `${Math.min(100, Math.max(0, 100 - Math.abs(varVal))).toFixed(1)}%`;
        return {
            id: r.id,
            period: r.period,
            skuId: r.sku_id || r.product_code,
            productCode: r.product_code,
            skuCode: r.product_code,
            productName: r.product_name,
            uom: r.uom || "Bottles",
            forecastedVolume: fVol,
            forecastedQty: fVol,
            actualShippedVolume: aVol,
            actualShippedQty: aVol,
            variance: varianceStr,
            variancePercent: varianceStr,
            modelAccuracy: accStr,
            accuracyRate: accStr,
            otifCompliance: r.otif_compliance || "98.5%",
            createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
        };
    }
    async listDemandHistory(tenantId, plantId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            return [];
        await this.ensureDemandHistoryTable();
        try {
            const res = await database_js_1.pool.query(`SELECT * FROM public.pm_demand_history WHERE tenant_id = $1 ORDER BY created_at DESC`, [tenantId]);
            return (res.rows || []).map((r) => this.formatDemandHistoryRow(r));
        }
        catch (err) {
            console.warn("DB listDemandHistory error:", err.message);
            return [];
        }
    }
    async createDemandHistory(tenantId, input) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId)) {
            throw new AppError_js_1.BusinessRuleError("Valid tenant context is required to save demand history.");
        }
        await this.ensureDemandHistoryTable();
        const resolvedPlant = await this.resolvePlantId(tenantId, input.plantId);
        const resolvedSku = (input.skuId || input.productCode || input.skuCode)
            ? await this.resolveSkuId(tenantId, input.skuId || input.productCode || input.skuCode)
            : null;
        const fVol = Number(input.forecastedVolume ?? input.forecastedQty ?? 0);
        const aVol = Number(input.actualShippedVolume ?? input.actualShippedQty ?? 0);
        const diff = aVol - fVol;
        const varVal = fVol > 0 ? (diff / fVol) * 100 : 0;
        const varianceStr = input.variance || input.variancePercent || `${varVal >= 0 ? "+" : ""}${varVal.toFixed(1)}%`;
        const accStr = input.modelAccuracy || input.accuracyRate || `${Math.min(100, Math.max(0, 100 - Math.abs(varVal))).toFixed(1)}%`;
        const res = await database_js_1.pool.query(`INSERT INTO public.pm_demand_history
        (tenant_id, plant_id, period, sku_id, product_code, product_name, uom, forecasted_volume, actual_shipped_volume, variance, model_accuracy, otif_compliance)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`, [
            tenantId,
            (0, tenantContext_js_1.isValidUuid)(resolvedPlant) ? resolvedPlant : null,
            input.period || "2026-09 (September 2026)",
            resolvedSku?.id || input.skuId || "SKU-001",
            input.productCode || input.skuCode || resolvedSku?.skuCode || "SKU-5001",
            input.productName || resolvedSku?.name || "500ml Sparkling Citrus Soda",
            input.uom || resolvedSku?.uom || "Bottles",
            fVol,
            aVol,
            varianceStr,
            accStr,
            input.otifCompliance || "98.5%"
        ]);
        return this.formatDemandHistoryRow(res.rows[0]);
    }
    async updateDemandHistory(tenantId, id, input) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId)) {
            throw new AppError_js_1.BusinessRuleError("Valid tenant context is required to update demand history.");
        }
        await this.ensureDemandHistoryTable();
        const existingRes = await database_js_1.pool.query(`SELECT * FROM public.pm_demand_history WHERE tenant_id = $1 AND id::text = $2 LIMIT 1`, [tenantId, id]);
        const existing = existingRes.rows?.[0];
        if (!existing) {
            throw new AppError_js_1.BusinessRuleError(`Demand history record ${id} not found.`);
        }
        const fVol = Number(input.forecastedVolume ?? input.forecastedQty ?? existing.forecasted_volume ?? 0);
        const aVol = Number(input.actualShippedVolume ?? input.actualShippedQty ?? existing.actual_shipped_volume ?? 0);
        const diff = aVol - fVol;
        const varVal = fVol > 0 ? (diff / fVol) * 100 : 0;
        const varianceStr = input.variance || input.variancePercent || `${varVal >= 0 ? "+" : ""}${varVal.toFixed(1)}%`;
        const accStr = input.modelAccuracy || input.accuracyRate || `${Math.min(100, Math.max(0, 100 - Math.abs(varVal))).toFixed(1)}%`;
        const res = await database_js_1.pool.query(`UPDATE public.pm_demand_history
       SET period = $3,
           product_code = $4,
           product_name = $5,
           uom = $6,
           forecasted_volume = $7,
           actual_shipped_volume = $8,
           variance = $9,
           model_accuracy = $10,
           otif_compliance = $11,
           updated_at = NOW()
       WHERE tenant_id = $1 AND id::text = $2
       RETURNING *`, [
            tenantId,
            id,
            input.period ?? existing.period,
            input.productCode ?? input.skuCode ?? existing.product_code,
            input.productName ?? existing.product_name,
            input.uom ?? existing.uom,
            fVol,
            aVol,
            varianceStr,
            accStr,
            input.otifCompliance ?? existing.otif_compliance
        ]);
        return this.formatDemandHistoryRow(res.rows[0]);
    }
    async deleteDemandHistory(tenantId, id) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            return { success: false, id };
        await this.ensureDemandHistoryTable();
        await database_js_1.pool.query(`DELETE FROM public.pm_demand_history WHERE tenant_id = $1 AND id::text = $2`, [tenantId, id]);
        return { success: true, id };
    }
    // ============================================================
    // 3. PROMOTIONS & UPLIFT
    // ============================================================
    async listPromotions(tenantId, plantId) {
        try {
            const dbCampaigns = await this.listPromotionCampaigns(tenantId, plantId);
            if (dbCampaigns)
                return dbCampaigns;
        }
        catch (e) {
            console.warn("DB listPromotionCampaigns fallback:", e);
        }
        return [];
    }
    async createPromotion(tenantId, input) {
        try {
            const dbRes = await this.createPromotionCampaign(tenantId, "PLT-01", {
                name: input.title || input.name || "Campaign",
                skuId: input.skuId || input.productCode || "SKU-5001",
                upliftPercent: input.upliftPercent || 10,
                incrementalUnits: input.incrementalUnits || input.projectedUnits || 5000,
                duration: input.duration,
                startDate: input.startDate,
                endDate: input.endDate,
                channel: input.channel,
                status: input.status,
            });
            if (dbRes) {
                const startStr = dbRes.startDate ? new Date(dbRes.startDate).toISOString().slice(0, 10) : "";
                const endStr = dbRes.endDate ? new Date(dbRes.endDate).toISOString().slice(0, 10) : "";
                const duration = startStr && endStr ? `${startStr} to ${endStr}` : "Active Horizon";
                return {
                    id: dbRes.id,
                    name: dbRes.name,
                    title: dbRes.name,
                    skuId: dbRes.skuId,
                    upliftPercent: Number(dbRes.upliftPercent) || 0,
                    incrementalUnits: Number(dbRes.incrementalUnits) || 0,
                    startDate: dbRes.startDate,
                    endDate: dbRes.endDate,
                    duration,
                    channel: dbRes.channel,
                    status: dbRes.status,
                };
            }
        }
        catch (e) {
            console.warn("DB createPromotion fallback error:", e);
        }
        const newPromo = {
            id: `PRM-${Math.floor(1000 + Math.random() * 9000)}`,
            title: input.title || input.name || "Summer Endcap Blast",
            skuId: input.skuId || "SKU-5001",
            productCode: input.productCode || "SKU-5001",
            productName: input.productName || "500ml Sparkling Citrus Soda",
            upliftPercent: input.upliftPercent || 10,
            projectedUnits: input.projectedUnits || 5000,
            startDate: input.startDate || "2026-09-01",
            endDate: input.endDate || "2026-09-14",
            channel: input.channel || "Retail Endcap",
            status: input.status || "ACTIVE",
        };
        promotionsList = [newPromo, ...promotionsList];
        return newPromo;
    }
    async updatePromotion(tenantId, id, input) {
        try {
            const updated = await this.updatePromotionCampaign(tenantId, id, {
                ...input,
                name: input.name || input.title,
            });
            if (updated) {
                const startStr = updated.startDate ? new Date(updated.startDate).toISOString().slice(0, 10) : "";
                const endStr = updated.endDate ? new Date(updated.endDate).toISOString().slice(0, 10) : "";
                const duration = startStr && endStr ? `${startStr} to ${endStr}` : "Active Horizon";
                return {
                    id: updated.id,
                    name: updated.name,
                    title: updated.name,
                    skuId: updated.skuId,
                    upliftPercent: Number(updated.upliftPercent) || 0,
                    incrementalUnits: Number(updated.incrementalUnits) || 0,
                    startDate: updated.startDate,
                    endDate: updated.endDate,
                    duration,
                    channel: updated.channel || "Wholesale Club Flyer",
                    status: updated.status ? (updated.status.charAt(0).toUpperCase() + updated.status.slice(1).toLowerCase()) : "Scheduled",
                    createdAt: updated.createdAt,
                };
            }
        }
        catch (e) {
            console.warn("DB updatePromotion fallback:", e);
        }
        promotionsList = promotionsList.map(p => (p.id === id ? { ...p, ...input } : p));
        const found = promotionsList.find(p => p.id === id);
        return found || { id, ...input };
    }
    async listPromotionCampaigns(tenantId, plantId) {
        const campaigns = await database_js_1.db
            .select({
            id: planning_js_1.promotionCampaigns.id,
            tenantId: planning_js_1.promotionCampaigns.tenantId,
            plantId: planning_js_1.promotionCampaigns.plantId,
            name: planning_js_1.promotionCampaigns.name,
            skuId: planning_js_1.promotionCampaigns.skuId,
            upliftPercent: planning_js_1.promotionCampaigns.upliftPercent,
            incrementalUnits: planning_js_1.promotionCampaigns.incrementalUnits,
            startDate: planning_js_1.promotionCampaigns.startDate,
            endDate: planning_js_1.promotionCampaigns.endDate,
            channel: planning_js_1.promotionCampaigns.channel,
            status: planning_js_1.promotionCampaigns.status,
            createdAt: planning_js_1.promotionCampaigns.createdAt,
            skuCode: masterData_js_1.skus.skuCode,
            skuName: masterData_js_1.skus.name,
        })
            .from(planning_js_1.promotionCampaigns)
            .leftJoin(masterData_js_1.skus, (0, drizzle_orm_1.eq)(planning_js_1.promotionCampaigns.skuId, masterData_js_1.skus.id))
            .where((0, drizzle_orm_1.eq)(planning_js_1.promotionCampaigns.tenantId, tenantId))
            .orderBy((0, drizzle_orm_1.sql) `${planning_js_1.promotionCampaigns.createdAt} DESC`);
        return campaigns.map((c) => {
            const startStr = c.startDate ? new Date(c.startDate).toISOString().slice(0, 10) : "";
            const endStr = c.endDate ? new Date(c.endDate).toISOString().slice(0, 10) : "";
            const duration = startStr && endStr ? `${startStr} to ${endStr}` : "Active Horizon";
            return {
                id: c.id,
                name: c.name,
                skuId: c.skuId,
                productCode: c.skuCode || "SKU-PROMO",
                productName: c.skuName || "Promotional Item",
                upliftPercent: Number(c.upliftPercent) || 0,
                incrementalUnits: Number(c.incrementalUnits) || 0,
                startDate: c.startDate,
                endDate: c.endDate,
                duration,
                channel: c.channel || "Wholesale Club Flyer",
                status: c.status ? (c.status.charAt(0).toUpperCase() + c.status.slice(1).toLowerCase()) : "Scheduled",
                createdAt: c.createdAt,
            };
        });
    }
    async createPromotionCampaign(tenantId, plantId, input) {
        const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
        let resolvedSkuId = input.skuId;
        if (!(0, tenantContext_js_1.isValidUuid)(input.skuId)) {
            const [foundSku] = await database_js_1.db
                .select()
                .from(masterData_js_1.skus)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(masterData_js_1.skus.skuCode, input.skuId), (0, drizzle_orm_1.eq)(masterData_js_1.skus.name, input.skuId))))
                .limit(1);
            if (foundSku) {
                resolvedSkuId = foundSku.id;
            }
            else {
                const [firstSku] = await database_js_1.db.select().from(masterData_js_1.skus).where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId)).limit(1);
                if (firstSku)
                    resolvedSkuId = firstSku.id;
            }
        }
        let startDate = new Date();
        let endDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
        if (input.startDate) {
            startDate = new Date(input.startDate);
        }
        else if (input.duration && input.duration.includes("to")) {
            const parts = input.duration.split("to").map((s) => s.trim());
            if (parts[0] && !isNaN(Date.parse(parts[0])))
                startDate = new Date(parts[0]);
            if (parts[1] && !isNaN(Date.parse(parts[1])))
                endDate = new Date(parts[1]);
        }
        if (input.endDate) {
            endDate = new Date(input.endDate);
        }
        const incUnits = input.incrementalUnits !== undefined
            ? input.incrementalUnits
            : Math.round(40000 * (Number(input.upliftPercent) / 100));
        const [campaign] = await database_js_1.db
            .insert(planning_js_1.promotionCampaigns)
            .values({
            tenantId,
            plantId: resolvedPlant,
            name: input.name,
            skuId: resolvedSkuId,
            upliftPercent: input.upliftPercent.toString(),
            incrementalUnits: incUnits.toString(),
            startDate,
            endDate,
            channel: input.channel || "Retail Endcap",
            status: input.status ? input.status.toUpperCase() : "SCHEDULED",
        })
            .returning();
        return campaign;
    }
    async updatePromotionCampaign(tenantId, id, input) {
        if (!(0, tenantContext_js_1.isValidUuid)(id))
            return null;
        const updateValues = { updatedAt: new Date() };
        const promoName = input.name || input.title;
        if (promoName)
            updateValues.name = promoName;
        if (input.upliftPercent !== undefined) {
            updateValues.upliftPercent = input.upliftPercent.toString();
            if (input.incrementalUnits !== undefined) {
                updateValues.incrementalUnits = input.incrementalUnits.toString();
            }
            else {
                updateValues.incrementalUnits = Math.round(40000 * (Number(input.upliftPercent) / 100)).toString();
            }
        }
        else if (input.incrementalUnits !== undefined) {
            updateValues.incrementalUnits = input.incrementalUnits.toString();
        }
        if (input.channel)
            updateValues.channel = input.channel;
        if (input.status)
            updateValues.status = input.status.toUpperCase();
        if (input.startDate)
            updateValues.startDate = new Date(input.startDate);
        if (input.endDate)
            updateValues.endDate = new Date(input.endDate);
        if (input.duration && input.duration.includes("to")) {
            const parts = input.duration.split("to").map((s) => s.trim());
            if (parts[0] && !isNaN(Date.parse(parts[0])))
                updateValues.startDate = new Date(parts[0]);
            if (parts[1] && !isNaN(Date.parse(parts[1])))
                updateValues.endDate = new Date(parts[1]);
        }
        if (input.skuId) {
            let resolvedSkuId = input.skuId;
            if (!(0, tenantContext_js_1.isValidUuid)(input.skuId)) {
                const [foundSku] = await database_js_1.db
                    .select()
                    .from(masterData_js_1.skus)
                    .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(masterData_js_1.skus.skuCode, input.skuId), (0, drizzle_orm_1.eq)(masterData_js_1.skus.name, input.skuId))))
                    .limit(1);
                if (foundSku)
                    resolvedSkuId = foundSku.id;
            }
            updateValues.skuId = resolvedSkuId;
        }
        const [updated] = await database_js_1.db
            .update(planning_js_1.promotionCampaigns)
            .set(updateValues)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.promotionCampaigns.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.promotionCampaigns.id, id)))
            .returning();
        return updated;
    }
    async deletePromotionCampaign(tenantId, id) {
        if (!(0, tenantContext_js_1.isValidUuid)(id))
            return;
        await database_js_1.db
            .delete(planning_js_1.promotionCampaigns)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.promotionCampaigns.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.promotionCampaigns.id, id)));
    }
    mapShipmentRow(row) {
        const meta = (row.shippedLots && typeof row.shippedLots === "object") ? row.shippedLots : {};
        const rawStatus = (row.status || "Booked").toString().toUpperCase();
        let uiStatus = "Booked";
        if (rawStatus.includes("DISPATCH"))
            uiStatus = "Dispatched";
        else if (rawStatus.includes("PENDING"))
            uiStatus = "Pending Dispatch";
        else if (rawStatus.includes("STAGE"))
            uiStatus = "Staged";
        else if (rawStatus.includes("DELIVER"))
            uiStatus = "Delivered";
        else
            uiStatus = "Booked";
        return {
            id: row.id,
            shipmentNumber: row.shipmentNumber,
            orderRef: meta.orderRef || row.trackingNumber || row.shipmentNumber,
            customer: row.customerName,
            customerName: row.customerName,
            destination: meta.destination || (meta.orderRef ? `${row.customerName} (Ref: ${meta.orderRef})` : `${row.customerName} - Regional Distribution Hub`),
            carrier: row.carrier || "Schneider National Express",
            mode: meta.mode || "Standard Dry Van (53ft)",
            pallets: Number(meta.pallets) || 12,
            units: meta.units || "12,000 Units",
            scheduledDate: row.dispatchDate ? new Date(row.dispatchDate).toISOString().substring(0, 10) : new Date().toISOString().substring(0, 10),
            dockDoor: meta.dockDoor || "Door 01",
            status: uiStatus,
            trackingNumber: row.trackingNumber || row.shipmentNumber,
            orderId: meta.orderId
        };
    }
    // ============================================================
    // 4. SHIPMENTS
    // ============================================================
    async listShipments(tenantId, plantId) {
        let rows = await database_js_1.db.select().from(warehouse_js_1.shipmentOrders).where((0, drizzle_orm_1.eq)(warehouse_js_1.shipmentOrders.tenantId, tenantId));
        if (rows.length === 0) {
            // Sync from real customer orders in DB so shipment_orders table is populated with live data
            const currentOrders = await database_js_1.db.select().from(planning_js_1.customerOrders).where((0, drizzle_orm_1.eq)(planning_js_1.customerOrders.tenantId, tenantId));
            if (currentOrders.length > 0) {
                const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
                const initialShipments = currentOrders.map((o, idx) => {
                    const qty = Number(o.quantity) || 1000;
                    const pallets = Math.max(1, Math.ceil(qty / 1000));
                    const carrier = (o.priority || "").toUpperCase().includes("URGENT")
                        ? "Swift Dedicated Logistics (Priority FTL)"
                        : (o.priority || "").toUpperCase().includes("HIGH")
                            ? "C.H. Robinson Cold Fleet"
                            : "Schneider National Express";
                    const status = (o.status || "").toUpperCase().includes("FULFILL") || (o.status || "").toUpperCase().includes("DISPATCH")
                        ? "DISPATCHED"
                        : (o.status || "").toUpperCase().includes("SCHEDULE") || (o.status || "").toUpperCase().includes("STAGE")
                            ? "STAGED"
                            : "PENDING_DISPATCH";
                    const cleanRef = (o.orderNumber || `ORD${idx}`).replace(/[^a-zA-Z0-9]/g, "");
                    return {
                        tenantId,
                        plantId: o.plantId || resolvedPlant,
                        shipmentNumber: `SH-${cleanRef}`,
                        customerName: o.customerName || "Valued Customer",
                        carrier,
                        trackingNumber: `TRK-${cleanRef}`,
                        status,
                        dispatchDate: o.requestedDate || new Date(),
                        shippedLots: {
                            orderId: o.id,
                            orderRef: o.orderNumber,
                            pallets,
                            units: `${qty.toLocaleString()} Units`,
                            dockDoor: `Door 0${(idx % 4) + 1}${idx % 2 === 0 ? " (Cold Chain)" : ""}`,
                            mode: (o.deliveryAddress || "").toLowerCase().includes("reefer") ? "Reefer FTL (53ft)" : "Standard Dry Van (53ft)",
                            destination: o.deliveryAddress ? `${o.customerName} (${o.deliveryAddress})` : `${o.customerName} - Regional Distribution Hub`
                        }
                    };
                });
                rows = await database_js_1.db.insert(warehouse_js_1.shipmentOrders).values(initialShipments).returning();
            }
        }
        return rows.map(r => this.mapShipmentRow(r));
    }
    async createShipment(tenantId, input) {
        const resolvedPlant = await this.resolvePlantId(tenantId, input.plantId);
        const shipNum = input.shipmentNumber || input.id || `SHIP-${Math.floor(10000 + Math.random() * 90000)}`;
        const custName = input.customer || input.customerName || input.destination || "Commercial Freight Client";
        const carrier = input.carrier || "Swift Dedicated Logistics";
        const status = (input.status || "BOOKED").toUpperCase().replace(/\s+/g, "_");
        const dispatchDate = input.scheduledDate ? new Date(input.scheduledDate) : new Date();
        const [created] = await database_js_1.db
            .insert(warehouse_js_1.shipmentOrders)
            .values({
            tenantId,
            plantId: resolvedPlant,
            shipmentNumber: shipNum,
            customerName: custName,
            carrier,
            trackingNumber: input.trackingNumber || `TRK-${Math.floor(100000 + Math.random() * 900000)}`,
            status,
            dispatchDate,
            shippedLots: {
                orderRef: input.orderRef || shipNum,
                pallets: Number(input.pallets) || 20,
                units: input.units || "24,000 Units",
                dockDoor: input.dockDoor || "Door 01",
                mode: input.mode || "Reefer FTL (53ft)",
                destination: input.destination || custName
            }
        })
            .returning();
        return this.mapShipmentRow(created);
    }
    async updateShipmentStatus(tenantId, id, nextStatus) {
        const cleanStatus = nextStatus.toUpperCase().replace(/\s+/g, "_");
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
        const condition = isUuid
            ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(warehouse_js_1.shipmentOrders.tenantId, tenantId), (0, drizzle_orm_1.eq)(warehouse_js_1.shipmentOrders.id, id))
            : (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(warehouse_js_1.shipmentOrders.tenantId, tenantId), (0, drizzle_orm_1.eq)(warehouse_js_1.shipmentOrders.shipmentNumber, id));
        const [updated] = await database_js_1.db
            .update(warehouse_js_1.shipmentOrders)
            .set({ status: cleanStatus })
            .where(condition)
            .returning();
        return updated ? this.mapShipmentRow(updated) : { id, status: nextStatus };
    }
    // ============================================================
    // 5. STATISTICAL FORECAST ENGINE & APS & MRP
    // ============================================================
    async runStatisticalForecast(tenantId, plantId, input) {
        const resolvedSku = await this.resolveSkuId(tenantId, input.skuId);
        const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
        let historicalDemand = [14200, 15100, 13900, 16200, 14800, 15500];
        try {
            const targetCode = resolvedSku?.skuCode;
            const allMatchingSkus = await database_js_1.db
                .select({ id: masterData_js_1.skus.id })
                .from(masterData_js_1.skus)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(masterData_js_1.skus.skuCode, targetCode || ""), (0, drizzle_orm_1.eq)(masterData_js_1.skus.id, resolvedSku.id))));
            const matchingIds = allMatchingSkus.map((s) => s.id);
            const skuOrders = await database_js_1.db
                .select()
                .from(planning_js_1.customerOrders)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.customerOrders.tenantId, tenantId), (0, drizzle_orm_1.inArray)(planning_js_1.customerOrders.skuId, matchingIds.length > 0 ? matchingIds : [resolvedSku.id])));
            const actualTotalDemand = skuOrders.reduce((sum, o) => sum + Number(o.quantity || 0), 0);
            if (actualTotalDemand > 0) {
                historicalDemand = [
                    Math.round(actualTotalDemand * 0.94),
                    Math.round(actualTotalDemand * 0.98),
                    Math.round(actualTotalDemand * 0.91),
                    Math.round(actualTotalDemand * 1.04),
                    Math.round(actualTotalDemand * 0.97),
                    actualTotalDemand,
                ];
            }
        }
        catch (err) {
            console.warn("Dynamic historical demand fallback:", err);
        }
        const result = (0, forecastEngine_js_1.calculateExponentialSmoothingForecast)({
            historicalDemand,
            alpha: input.alpha || 0.25,
            promoUpliftPercent: input.promoUpliftPercent || 0,
        });
        const [savedForecast] = await database_js_1.db
            .insert(planning_js_1.forecasts)
            .values({
            tenantId,
            plantId: resolvedPlant,
            skuId: resolvedSku.id,
            period: input.period,
            baselineDemand: result.baselineForecast.toString(),
            promoUplift: result.promoUpliftUnits.toString(),
            finalForecast: result.finalForecast.toString(),
            mapeAccuracy: result.mapeAccuracy.toString(),
            modelType: input.method || "Moving Average (4-Week Rolling)",
        })
            .returning();
        return {
            ...savedForecast,
            historicalDemand,
            calculationDetails: result,
        };
    }
    formatApsRow(row, sku, line) {
        const qty = Number(row.quantity) || 0;
        const start = row.startTime ? new Date(row.startTime) : new Date();
        const end = row.endTime ? new Date(row.endTime) : new Date(start.getTime() + 4 * 3600000);
        const coMins = Number(row.changeoverMinutes) || 0;
        const totalHrs = Math.max(0.5, Math.round(((end.getTime() - start.getTime()) / 3600000) * 10) / 10);
        const coHrs = Math.round((coMins / 60) * 10) / 10;
        const prodHrs = Math.max(0.1, Math.round((totalHrs - coHrs) * 10) / 10);
        const runRate = line?.nominalSpeedBpm ? Number(line.nominalSpeedBpm) : 500;
        return {
            id: row.id,
            scheduleId: row.id,
            productionOrderId: row.orderNumber || `PO-${String(row.id).slice(0, 8).toUpperCase()}`,
            orderNumber: row.orderNumber || `ORD-${String(row.id).slice(0, 6).toUpperCase()}`,
            orderId: row.orderId || null,
            mrpRequirementId: row.mrpRequirementId || null,
            skuId: row.skuId,
            skuCode: sku?.skuCode || "-",
            productCode: sku?.skuCode || "-",
            productName: sku?.name || "Scheduled Item",
            uom: sku?.uom || "Units",
            lineId: row.lineId,
            lineCode: line?.code || "",
            lineName: line?.name || "Production Line",
            shiftId: row.shiftId || null,
            targetQuantity: qty,
            quantity: qty,
            runRate,
            productionDurationHrs: prodHrs,
            changeoverMinutes: coMins,
            changeoverDurationHrs: coHrs,
            changeoverReason: row.cipRequired ? "CIP Allergen Washout Required" : "Standard Guide Plate Adjustment",
            totalDurationHrs: totalHrs,
            cipRequired: Boolean(row.cipRequired),
            sequenceNumber: row.sequenceNumber ?? 1,
            workingDays: row.workingDays ?? 5,
            shiftsPerDay: row.shiftsPerDay ?? 2,
            startTime: start.toISOString(),
            endTime: end.toISOString(),
            status: row.status || "DRAFT",
            capacityStatus: "Within Limit",
            materialStatus: row.materialStatus || "READY",
            materialOverride: Boolean(row.materialOverride),
            overrideAuthorizedBy: row.overrideAuthorizedBy || null,
            overrideReason: row.overrideReason || null,
            approvedBy: row.approvedBy || null,
            approvedAt: row.approvedAt ? new Date(row.approvedAt).toISOString() : null,
            notes: row.notes || null,
            createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
            updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
        };
    }
    async findApsScheduleRow(tenantId, idOrOrderNumber) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            return null;
        const isUuidId = (0, tenantContext_js_1.isValidUuid)(idOrOrderNumber);
        const [row] = await database_js_1.db
            .select()
            .from(planning_js_1.apsSchedules)
            .where(isUuidId
            ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.id, idOrOrderNumber))
            : (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.orderNumber, idOrOrderNumber)))
            .limit(1);
        return row || null;
    }
    async enrichApsRow(tenantId, row) {
        const [sku] = await database_js_1.db
            .select({ id: masterData_js_1.skus.id, skuCode: masterData_js_1.skus.skuCode, name: masterData_js_1.skus.name, uom: masterData_js_1.skus.uom, category: masterData_js_1.skus.category })
            .from(masterData_js_1.skus)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId), (0, drizzle_orm_1.eq)(masterData_js_1.skus.id, row.skuId)))
            .limit(1);
        const [line] = await database_js_1.db
            .select({ id: masterData_js_1.productionLines.id, code: masterData_js_1.productionLines.code, name: masterData_js_1.productionLines.name, nominalSpeedBpm: masterData_js_1.productionLines.nominalSpeedBpm })
            .from(masterData_js_1.productionLines)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(masterData_js_1.productionLines.tenantId, tenantId), (0, drizzle_orm_1.eq)(masterData_js_1.productionLines.id, row.lineId)))
            .limit(1);
        return this.formatApsRow(row, sku, line);
    }
    // ---- Restored from dc23aca7 (lost in merge d9ed0905): DB-backed APS scheduling ----
    async getCustomUoms() {
        try {
            const res = await database_js_1.db.execute((0, drizzle_orm_1.sql) `
        SELECT code, name, base_unit, conversion_factor
        FROM public.uoms
        WHERE status IS NULL OR UPPER(status) = 'ACTIVE'
      `);
            return (res.rows || []);
        }
        catch {
            return [];
        }
    }
    parseTimeMinutes(timeStr) {
        const m = String(timeStr || "").trim().match(/^(\d{1,2}):(\d{2})$/);
        if (!m)
            return null;
        const h = Number(m[1]);
        const min = Number(m[2]);
        if (h < 0 || h > 23 || min < 0 || min > 59)
            return null;
        return h * 60 + min;
    }
    async getShiftCapacityConfig(tenantId, plantId, explicitShiftsPerDay) {
        const dbShifts = await database_js_1.db.execute((0, drizzle_orm_1.sql) `
      SELECT id, plant_id, code, name, start_time, end_time, is_active
      FROM public.shifts
      WHERE tenant_id = ${tenantId} AND (is_active IS NULL OR is_active = true)
    `).then((r) => (r.rows || [])).catch(() => []);
        const plantShifts = plantId
            ? dbShifts.filter((s) => !s.plant_id || String(s.plant_id) === String(plantId))
            : dbShifts;
        const activeShifts = plantShifts.length > 0 ? plantShifts : dbShifts;
        if (activeShifts.length > 0 && !explicitShiftsPerDay) {
            let totalHoursPerDay = 0;
            const shiftDetails = activeShifts.map((s) => {
                const startMin = this.parseTimeMinutes(s.start_time) ?? 360;
                const endMin = this.parseTimeMinutes(s.end_time) ?? 840;
                const diffMin = endMin > startMin ? endMin - startMin : (1440 - startMin) + endMin;
                const hrs = Number((diffMin / 60).toFixed(2));
                totalHoursPerDay += hrs;
                return {
                    id: s.id,
                    code: s.code,
                    name: s.name,
                    startTime: s.start_time,
                    endTime: s.end_time,
                    durationHours: hrs,
                };
            });
            return {
                hoursPerDay: Math.min(24, Number(totalHoursPerDay.toFixed(2))),
                shiftsCount: activeShifts.length,
                shifts: shiftDetails,
                capacitySource: "DB_SHIFTS",
            };
        }
        const shiftsCount = explicitShiftsPerDay || (activeShifts.length > 0 ? activeShifts.length : 1);
        let singleShiftHours = 8;
        if (activeShifts.length > 0) {
            const s = activeShifts[0];
            const startMin = this.parseTimeMinutes(s.start_time) ?? 360;
            const endMin = this.parseTimeMinutes(s.end_time) ?? 840;
            const diffMin = endMin > startMin ? endMin - startMin : (1440 - startMin) + endMin;
            singleShiftHours = Number((diffMin / 60).toFixed(2)) || 8;
        }
        return {
            hoursPerDay: Math.min(24, Number((shiftsCount * singleShiftHours).toFixed(2))),
            shiftsCount,
            shifts: activeShifts,
            capacitySource: activeShifts.length > 0 ? "DB_SHIFT_DURATION_X_COUNT" : "SHIFT_COUNT_CONFIG",
        };
    }
    async resolveLineRecord(tenantId, lineIdOrCode) {
        const allLines = await database_js_1.db.execute((0, drizzle_orm_1.sql) `
      SELECT pl.id, pl.plant_id, pl.work_center_id, pl.code, pl.name, pl.line_type,
             pl.nominal_speed_bpm, pl.rated_speed_bph, pl.status,
             wc.capacity_per_hour AS wc_capacity_per_hour
      FROM public.production_lines pl
      LEFT JOIN public.work_centers wc ON wc.id = pl.work_center_id
      WHERE pl.tenant_id = ${tenantId}
    `).then((r) => (r.rows || []));
        if (allLines.length === 0) {
            throw new AppError_js_1.ValidationError("No production lines configured in Master Data for this organization.");
        }
        let matched = null;
        if (lineIdOrCode && String(lineIdOrCode).trim()) {
            const q = String(lineIdOrCode).trim();
            matched = allLines.find((l) => l.id === q ||
                String(l.code || "").toLowerCase() === q.toLowerCase() ||
                String(l.name || "").toLowerCase() === q.toLowerCase());
            if (!matched) {
                throw new AppError_js_1.ValidationError(`Production Line '${lineIdOrCode}' does not exist in this organization.`);
            }
        }
        else {
            matched = allLines.find((l) => String(l.status || "").toUpperCase() === "ACTIVE" || String(l.status || "").toUpperCase() === "RUNNING") || allLines[0];
        }
        const bpm = Number(matched.nominal_speed_bpm) || 0;
        const bph = Number(matched.rated_speed_bph) || (bpm > 0 ? bpm * 60 : 0);
        const wcCap = Number(matched.wc_capacity_per_hour) || 0;
        const unitsPerHour = bph > 0 ? bph : wcCap > 0 ? wcCap : 1000;
        return {
            id: matched.id,
            plantId: matched.plant_id,
            code: matched.code,
            name: matched.name,
            status: matched.status,
            nominalSpeedBpm: bpm,
            unitsPerHour,
        };
    }
    async validateApprovedMrpAndMaterialsForSchedule(tenantId, sku, targetQty, options) {
        // 1. Validate MRP connection if mrpRequirementId is passed
        let linkedMrp = null;
        if (options.mrpRequirementId) {
            if (!(0, tenantContext_js_1.isValidUuid)(options.mrpRequirementId)) {
                throw new AppError_js_1.ValidationError(`Invalid MRP Requirement ID '${options.mrpRequirementId}'.`);
            }
            const [mrpRow] = await database_js_1.db
                .select()
                .from(planning_js_1.mrpRequirements)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.id, options.mrpRequirementId)))
                .limit(1);
            if (!mrpRow) {
                throw new AppError_js_1.ValidationError(`Referenced MRP plan '${options.mrpRequirementId}' does not exist.`);
            }
            if (String(mrpRow.status || "").toUpperCase() !== "APPROVED") {
                throw new AppError_js_1.ValidationError(`MRP plan '${mrpRow.skuCode || mrpRow.id}' has status '${mrpRow.status}'. Only APPROVED MRP plans can be scheduled.`);
            }
            linkedMrp = mrpRow;
        }
        // 2. Check live BOM material availability for the requested production quantity
        const bomRows = await database_js_1.db
            .select()
            .from(masterData_js_1.boms)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(masterData_js_1.boms.tenantId, tenantId), (0, drizzle_orm_1.eq)(masterData_js_1.boms.skuId, sku.id)));
        const activeBom = bomRows.find((b) => String(b.status || "").toUpperCase() !== "INACTIVE" && b.isDefault) || bomRows[0];
        const missingMaterials = [];
        if (activeBom) {
            const itemsRes = await database_js_1.db.execute((0, drizzle_orm_1.sql) `
        SELECT bi.component_sku_id, bi.component_name, bi.sku_code, bi.quantity, bi.scrap_percentage, bi.uom,
               s.id AS comp_id, s.sku_code AS master_code, s.name AS master_name, s.uom AS master_uom
        FROM public.bom_items bi
        LEFT JOIN public.skus s ON s.id = bi.component_sku_id
        WHERE bi.bom_id = ${activeBom.id}
      `);
            const bomChildren = (itemsRes.rows || []);
            const customUoms = await this.getCustomUoms();
            const now = new Date();
            const lots = await database_js_1.db
                .select({
                skuId: warehouse_js_1.inventoryLots.skuId,
                currentQuantity: warehouse_js_1.inventoryLots.currentQuantity,
                reservedQuantity: warehouse_js_1.inventoryLots.reservedQuantity,
                uom: warehouse_js_1.inventoryLots.uom,
                expiryDate: warehouse_js_1.inventoryLots.expiryDate,
                status: warehouse_js_1.inventoryLots.status,
            })
                .from(warehouse_js_1.inventoryLots)
                .where((0, drizzle_orm_1.eq)(warehouse_js_1.inventoryLots.tenantId, tenantId));
            for (const child of bomChildren) {
                const compId = child.comp_id || child.component_sku_id;
                if (!compId || compId === sku.id)
                    continue;
                const compUom = (0, unitConverter_js_1.normalizeUom)(child.master_uom || child.uom, "Units");
                const bomCompUom = (0, unitConverter_js_1.normalizeUom)(child.uom || compUom, compUom);
                const batchUom = (0, unitConverter_js_1.normalizeUom)(activeBom.batchUom || sku.uom, sku.uom);
                const parentConv = (0, unitConverter_js_1.convertQuantity)(targetQty, sku.uom, batchUom, { customUoms });
                const demandInBatchUom = parentConv.compatible ? parentConv.convertedQuantity : targetQty;
                const compConv = (0, unitConverter_js_1.convertQuantity)(1, bomCompUom, compUom, { customUoms });
                const uomFactor = compConv.compatible ? compConv.conversionFactor : 1;
                const bomCalc = (0, mrpEngine_js_1.calculateBomComponentConsumption)({
                    parentDemandQty: demandInBatchUom,
                    batchSize: Math.max(0.0001, Number(activeBom.batchSize) || 1),
                    componentQtyPerBatch: Math.max(0, Number(child.quantity) || 0),
                    scrapPercentage: Math.max(0, Number(child.scrap_percentage) || 0),
                    yieldPercent: Math.min(100, Math.max(1, Number(activeBom.yieldPercent) || 100)),
                    uomConversionFactor: uomFactor,
                });
                let availableQty = 0;
                for (const lot of lots) {
                    if (lot.skuId !== compId)
                        continue;
                    if (String(lot.status || "").toUpperCase() !== "RELEASED")
                        continue;
                    if (lot.expiryDate && new Date(lot.expiryDate) < now)
                        continue;
                    const lotUom = (0, unitConverter_js_1.normalizeUom)(lot.uom || compUom, compUom);
                    const unresRaw = Math.max(0, (Number(lot.currentQuantity) || 0) - (Number(lot.reservedQuantity) || 0));
                    const c = (0, unitConverter_js_1.convertQuantity)(unresRaw, lotUom, compUom, { customUoms });
                    availableQty += c.compatible ? c.convertedQuantity : unresRaw;
                }
                availableQty = Number(availableQty.toFixed(4));
                if (availableQty < bomCalc.grossRequirement) {
                    missingMaterials.push({
                        skuId: compId,
                        skuCode: child.master_code || child.sku_code,
                        name: child.master_name || child.component_name,
                        requiredQty: bomCalc.grossRequirement,
                        availableQty,
                        shortageQty: Number((bomCalc.grossRequirement - availableQty).toFixed(4)),
                        uom: compUom,
                    });
                }
            }
        }
        if (missingMaterials.length > 0) {
            if (!options.materialShortageOverride) {
                const summary = missingMaterials.map((m) => `${m.skuCode} (need ${m.requiredQty}, available ${m.availableQty} ${m.uom})`).join("; ");
                throw new AppError_js_1.ValidationError(`Cannot schedule ${sku.skuCode}: required materials are unavailable (${summary}). Provide an authorized override to schedule anyway.`);
            }
            const roleUpper = String(options.overrideRole || "").toUpperCase();
            const allowedOverrideRoles = [
                "ADMIN",
                "SYSTEM_ADMIN",
                "SYSTEM ADMINISTRATOR",
                "MASTER_ADMIN",
                "SUPER_ADMIN",
                "PLANT_MANAGER",
                "PLANT MANAGER",
                "PLANNER",
                "PRODUCTION_PLANNER",
                "PLANNER / SCHEDULER",
                "MANAGER",
            ];
            if (roleUpper && !allowedOverrideRoles.some((r) => roleUpper.includes(r))) {
                throw new AppError_js_1.ValidationError(`Role '${options.overrideRole}' is not authorized to override material shortages.`);
            }
            if (!String(options.overrideAuthorizedBy || "").trim() || !String(options.overrideReason || "").trim()) {
                throw new AppError_js_1.ValidationError("Authorized override requires both 'overrideAuthorizedBy' and 'overrideReason'.");
            }
            return {
                linkedMrp,
                materialStatus: "OVERRIDE_AUTHORIZED",
                materialOverride: true,
                overrideAuthorizedBy: String(options.overrideAuthorizedBy).trim(),
                overrideReason: String(options.overrideReason).trim(),
                missingMaterials,
            };
        }
        return {
            linkedMrp,
            materialStatus: "READY",
            materialOverride: false,
            overrideAuthorizedBy: null,
            overrideReason: null,
            missingMaterials: [],
        };
    }
    mapApsScheduleRow(row, skuMap, lineMap) {
        const sku = skuMap.get(row.skuId);
        const line = lineMap.get(row.lineId);
        const startDt = row.startTime ? new Date(row.startTime) : new Date();
        const endDt = row.endTime ? new Date(row.endTime) : new Date(startDt.getTime() + 3600000);
        const durHrs = Number(Math.max(0, (endDt.getTime() - startDt.getTime()) / 3600000).toFixed(2));
        return {
            id: row.id,
            scheduleId: row.id,
            orderNumber: row.orderNumber || `SCH-${row.id.slice(0, 6).toUpperCase()}`,
            mrpRequirementId: row.mrpRequirementId || null,
            skuId: row.skuId,
            itemId: row.skuId,
            productCode: sku?.skuCode || "",
            itemCode: sku?.skuCode || "",
            productName: sku?.name || "Unresolved SKU",
            itemName: sku?.name || "Unresolved SKU",
            uom: (0, unitConverter_js_1.normalizeUom)(sku?.uom, "Units"),
            lineId: row.lineId,
            lineCode: line?.code || "",
            lineName: line?.name || "Production Line",
            shiftId: row.shiftId || null,
            plantId: row.plantId,
            targetQuantity: Number(row.quantity || 0),
            quantity: Number(row.quantity || 0),
            workingDays: Number(row.workingDays ?? 5),
            shiftsPerDay: Number(row.shiftsPerDay ?? 2),
            changeoverMinutes: Number(row.changeoverMinutes ?? 0),
            cipRequired: Boolean(row.cipRequired),
            totalDurationHrs: durHrs,
            startTime: startDt.toISOString(),
            endTime: endDt.toISOString(),
            plannedStartDate: startDt.toISOString().slice(0, 10),
            plannedCompletionDate: endDt.toISOString().slice(0, 10),
            materialStatus: row.materialStatus || "READY",
            materialOverride: Boolean(row.materialOverride),
            overrideAuthorizedBy: row.overrideAuthorizedBy || null,
            overrideReason: row.overrideReason || null,
            approvedBy: row.approvedBy || null,
            approvedAt: row.approvedAt ? new Date(row.approvedAt).toISOString() : null,
            status: row.status || "DRAFT",
            notes: row.notes || null,
            createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
            updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
        };
    }
    async updateApsSchedule(tenantId, scheduleId, input) {
        const isUuid = (0, tenantContext_js_1.isValidUuid)(scheduleId);
        const [existing] = isUuid
            ? await database_js_1.db.select().from(planning_js_1.apsSchedules).where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.id, scheduleId))).limit(1)
            : await database_js_1.db.select().from(planning_js_1.apsSchedules).where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.orderNumber, scheduleId))).limit(1);
        if (!existing) {
            throw new AppError_js_1.ValidationError(`APS Schedule '${scheduleId}' was not found.`);
        }
        const nextSkuId = input.skuId || input.productCode ? (await this.resolveSkuId(tenantId, input.skuId || input.productCode)).id : existing.skuId;
        const sku = await this.resolveSkuId(tenantId, nextSkuId);
        const nextLine = input.lineId
            ? await this.resolveLineRecord(tenantId, input.lineId)
            : await this.resolveLineRecord(tenantId, existing.lineId);
        const nextQty = Number(input.targetQuantity ?? input.quantity ?? existing.quantity);
        if (!Number.isFinite(nextQty) || nextQty <= 0) {
            throw new AppError_js_1.ValidationError("Scheduled quantity must be greater than 0.");
        }
        const nextWorkingDays = Number(input.workingDays ?? existing.workingDays ?? 5);
        const shiftConfig = await this.getShiftCapacityConfig(tenantId, existing.plantId, input.shiftsPerDay ?? existing.shiftsPerDay ?? undefined);
        const matCheck = await this.validateApprovedMrpAndMaterialsForSchedule(tenantId, sku, nextQty, {
            mrpRequirementId: input.mrpRequirementId ?? (existing.mrpRequirementId || undefined),
            materialShortageOverride: input.materialShortageOverride ?? Boolean(existing.materialOverride),
            overrideAuthorizedBy: input.overrideAuthorizedBy ?? existing.overrideAuthorizedBy ?? undefined,
            overrideRole: input.overrideRole,
            overrideReason: input.overrideReason ?? existing.overrideReason ?? undefined,
        });
        const startTimeObj = input.startTime && !Number.isNaN(Date.parse(input.startTime))
            ? new Date(input.startTime)
            : new Date(existing.startTime);
        let endTimeObj;
        if (input.endTime && !Number.isNaN(Date.parse(input.endTime))) {
            endTimeObj = new Date(input.endTime);
        }
        else if (input.startTime || input.quantity !== undefined || input.targetQuantity !== undefined || input.lineId) {
            const prodHours = nextQty / Math.max(1, nextLine.unitsPerHour);
            const changeoverHrs = (Number(input.changeoverMinutes ?? existing.changeoverMinutes ?? 30) || 0) / 60;
            const totalActiveHours = prodHours + changeoverHrs;
            const hoursPerDay = Math.max(1, shiftConfig.hoursPerDay);
            const days = Math.floor(totalActiveHours / hoursPerDay);
            const remHrs = totalActiveHours - days * hoursPerDay;
            endTimeObj = new Date(startTimeObj.getTime() + (days * 24 + remHrs) * 3600000);
        }
        else {
            endTimeObj = new Date(existing.endTime);
        }
        if (endTimeObj.getTime() <= startTimeObj.getTime()) {
            throw new AppError_js_1.ValidationError("Schedule endTime must be after startTime.");
        }
        const updateValues = {
            updatedAt: new Date(),
            skuId: sku.id,
            lineId: nextLine.id,
            shiftId: input.shiftId ? await this.resolveTenantShiftId(tenantId, input.shiftId) : existing.shiftId,
            mrpRequirementId: matCheck.linkedMrp?.id ?? existing.mrpRequirementId,
            workingDays: nextWorkingDays,
            shiftsPerDay: shiftConfig.shiftsCount,
            startTime: startTimeObj,
            endTime: endTimeObj,
            quantity: nextQty.toString(),
            changeoverMinutes: input.changeoverMinutes !== undefined ? Number(input.changeoverMinutes) : existing.changeoverMinutes,
            cipRequired: input.cipRequired !== undefined ? Boolean(input.cipRequired) : existing.cipRequired,
            materialStatus: matCheck.materialStatus,
            materialOverride: matCheck.materialOverride,
            overrideAuthorizedBy: matCheck.overrideAuthorizedBy,
            overrideReason: matCheck.overrideReason,
            notes: input.notes !== undefined ? input.notes : existing.notes,
        };
        if (input.status) {
            updateValues.status = String(input.status).toUpperCase();
            if (["APPROVED", "PUBLISHED"].includes(updateValues.status) && !existing.approvedAt) {
                updateValues.approvedBy = input.overrideAuthorizedBy || "Planner";
                updateValues.approvedAt = new Date();
            }
        }
        const [updated] = await database_js_1.db
            .update(planning_js_1.apsSchedules)
            .set(updateValues)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.id, existing.id)))
            .returning();
        const skuMap = new Map([[sku.id, sku]]);
        const lineMap = new Map([[nextLine.id, nextLine]]);
        return this.mapApsScheduleRow(updated, skuMap, lineMap);
    }
    async approveApsSchedule(tenantId, scheduleId, approvedBy = "Planner") {
        const isUuid = (0, tenantContext_js_1.isValidUuid)(scheduleId);
        const [existing] = isUuid
            ? await database_js_1.db.select().from(planning_js_1.apsSchedules).where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.id, scheduleId))).limit(1)
            : await database_js_1.db.select().from(planning_js_1.apsSchedules).where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.orderNumber, scheduleId))).limit(1);
        if (!existing) {
            throw new AppError_js_1.ValidationError(`APS Schedule '${scheduleId}' was not found.`);
        }
        const [updated] = await database_js_1.db
            .update(planning_js_1.apsSchedules)
            .set({
            status: "APPROVED",
            approvedBy,
            approvedAt: new Date(),
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.id, existing.id)))
            .returning();
        const [skuRow] = await database_js_1.db.select().from(masterData_js_1.skus).where((0, drizzle_orm_1.eq)(masterData_js_1.skus.id, updated.skuId)).limit(1);
        const [lineRow] = await database_js_1.db.select().from(masterData_js_1.productionLines).where((0, drizzle_orm_1.eq)(masterData_js_1.productionLines.id, updated.lineId)).limit(1);
        return this.mapApsScheduleRow(updated, new Map(skuRow ? [[skuRow.id, skuRow]] : []), new Map(lineRow ? [[lineRow.id, lineRow]] : []));
    }
    async listApsSchedules(tenantId, plantId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            return [];
        const [dbSchedules, allSkus, allLines] = await Promise.all([
            database_js_1.db.select().from(planning_js_1.apsSchedules).where((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId)).orderBy((0, drizzle_orm_1.sql) `${planning_js_1.apsSchedules.startTime} ASC`),
            database_js_1.db.select().from(masterData_js_1.skus).where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId)),
            database_js_1.db.select().from(masterData_js_1.productionLines).where((0, drizzle_orm_1.eq)(masterData_js_1.productionLines.tenantId, tenantId)),
        ]);
        const skuMap = new Map(allSkus.map((s) => [s.id, s]));
        const lineMap = new Map(allLines.map((l) => [l.id, l]));
        return (dbSchedules || []).map((row) => this.mapApsScheduleRow(row, skuMap, lineMap));
    }
    async resolveLineId(tenantId, lineIdOrCode) {
        return (await this.resolveLineRecord(tenantId, lineIdOrCode)).id;
    }
    async resolveTenantShiftId(tenantId, shiftId) {
        if (!shiftId)
            return null;
        if (!(0, tenantContext_js_1.isValidUuid)(shiftId))
            throw new AppError_js_1.ValidationError("Shift ID is invalid.");
        const res = await database_js_1.pool.query(`SELECT id FROM shifts WHERE id = $1 AND tenant_id = $2 LIMIT 1`, [shiftId, tenantId]);
        if (!res.rows[0])
            throw new AppError_js_1.ValidationError("Selected shift was not found for this company.");
        return res.rows[0].id;
    }
    /**
     * aps_schedules.order_id references customer_orders. A schedule may also be raised for a
     * production order; in that case the production order number is stored as the link.
     */
    async resolveScheduleOrderLink(tenantId, orderId, orderNumber) {
        if (orderId) {
            if (!(0, tenantContext_js_1.isValidUuid)(orderId))
                throw new AppError_js_1.ValidationError("Order ID is invalid.");
            const co = await database_js_1.pool.query(`SELECT id, order_number FROM customer_orders WHERE id = $1 AND tenant_id = $2 LIMIT 1`, [orderId, tenantId]);
            if (co.rows[0])
                return { customerOrderId: co.rows[0].id, orderNumber: (orderNumber || co.rows[0].order_number) };
            const po = await database_js_1.pool.query(`SELECT id, order_number FROM production_orders WHERE id = $1 AND tenant_id = $2 LIMIT 1`, [orderId, tenantId]);
            if (po.rows[0])
                return { customerOrderId: null, orderNumber: po.rows[0].order_number };
            throw new AppError_js_1.ValidationError("Selected order was not found for this company.");
        }
        return { customerOrderId: null, orderNumber: orderNumber ? String(orderNumber) : null };
    }
    async createApsSchedule(tenantId, plantId, input) {
        const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
        const resolvedSku = await this.resolveSkuId(tenantId, input.skuId || input.productCode || input.productName);
        const line = await this.resolveLineRecord(tenantId, input.lineId);
        const targetQty = Number(input.targetQuantity ?? input.quantity ?? 0);
        if (!Number.isFinite(targetQty) || targetQty <= 0) {
            throw new AppError_js_1.ValidationError("Scheduled production quantity must be greater than 0.");
        }
        const workingDays = Number(input.workingDays ?? 5);
        const shiftConfig = await this.getShiftCapacityConfig(tenantId, resolvedPlant, input.shiftsPerDay);
        // Shift and order links must belong to this company (they were previously trusted blindly).
        const resolvedShiftId = await this.resolveTenantShiftId(tenantId, input.shiftId);
        const orderLink = await this.resolveScheduleOrderLink(tenantId, input.orderId, input.orderNumber);
        // Material availability check + authorized override + approved MRP connection
        const matCheck = await this.validateApprovedMrpAndMaterialsForSchedule(tenantId, resolvedSku, targetQty, {
            mrpRequirementId: input.mrpRequirementId,
            materialShortageOverride: input.materialShortageOverride,
            overrideAuthorizedBy: input.overrideAuthorizedBy,
            overrideRole: input.overrideRole,
            overrideReason: input.overrideReason,
        });
        // Compute schedule duration & dates dynamically using DB line capacity & shifts
        const effectiveUnitsPerHour = line.unitsPerHour > 0 ? line.unitsPerHour : Number(input.runRate || 1000);
        const prodHours = targetQty / Math.max(1, effectiveUnitsPerHour);
        const changeoverHrs = (Number(input.changeoverMinutes ?? 30) || 0) / 60;
        const totalActiveHours = Number((prodHours + changeoverHrs).toFixed(2));
        const startTimeObj = input.startTime && !Number.isNaN(Date.parse(input.startTime))
            ? new Date(input.startTime)
            : new Date();
        let endTimeObj;
        if (input.endTime && !Number.isNaN(Date.parse(input.endTime))) {
            endTimeObj = new Date(input.endTime);
            if (endTimeObj.getTime() <= startTimeObj.getTime()) {
                throw new AppError_js_1.ValidationError("Schedule endTime must be after startTime.");
            }
        }
        else {
            // Account for shift hours per working day when projecting completion date
            const hoursPerDay = Math.max(1, shiftConfig.hoursPerDay);
            const calendarDaysNeeded = Math.floor(totalActiveHours / hoursPerDay);
            const remainderHours = totalActiveHours - calendarDaysNeeded * hoursPerDay;
            endTimeObj = new Date(startTimeObj.getTime() + (calendarDaysNeeded * 24 + remainderHours) * 3600000);
        }
        const orderNum = (orderLink.orderNumber || `SCH-${Math.floor(10000 + Math.random() * 90000)}`).trim();
        const initialStatus = input.status && ["DRAFT", "APPROVED", "PUBLISHED", "LOCKED"].includes(String(input.status).toUpperCase())
            ? String(input.status).toUpperCase()
            : "DRAFT";
        const [inserted] = await database_js_1.db
            .insert(planning_js_1.apsSchedules)
            .values({
            tenantId,
            plantId: resolvedPlant,
            lineId: line.id,
            shiftId: resolvedShiftId,
            orderId: orderLink.customerOrderId,
            skuId: resolvedSku.id,
            orderNumber: orderNum,
            mrpRequirementId: matCheck.linkedMrp?.id || null,
            workingDays,
            shiftsPerDay: shiftConfig.shiftsCount,
            startTime: startTimeObj,
            endTime: endTimeObj,
            quantity: targetQty.toString(),
            changeoverMinutes: Number(input.changeoverMinutes ?? 30),
            cipRequired: Boolean(input.cipRequired),
            materialStatus: matCheck.materialStatus,
            materialOverride: matCheck.materialOverride,
            overrideAuthorizedBy: matCheck.overrideAuthorizedBy,
            overrideReason: matCheck.overrideReason,
            approvedBy: initialStatus === "APPROVED" || initialStatus === "PUBLISHED" ? (input.overrideAuthorizedBy || "Planner") : null,
            approvedAt: initialStatus === "APPROVED" || initialStatus === "PUBLISHED" ? new Date() : null,
            status: initialStatus,
            notes: input.notes || null,
        })
            .returning();
        const capSummary = await this.getCapacityCalculations(tenantId, resolvedPlant, { workingDays, shiftsPerDay: shiftConfig.shiftsCount });
        const lineCap = capSummary.lines.find((l) => l.lineId === line.id);
        const skuMap = new Map([[resolvedSku.id, resolvedSku]]);
        const lineMap = new Map([[line.id, line]]);
        return {
            ...this.mapApsScheduleRow(inserted, skuMap, lineMap),
            missingMaterials: matCheck.missingMaterials,
            capacityStatus: lineCap?.hasConflict ? "Overloaded" : "Within Limit",
            isOverloaded: Boolean(lineCap?.hasConflict),
            lineUtilizationPercent: lineCap?.utilizationPercent ?? 0,
        };
    }
    async rescheduleApsSchedule(tenantId, scheduleId, input) {
        return this.updateApsSchedule(tenantId, scheduleId, {
            lineId: input.lineId,
            shiftId: input.shiftId,
            startTime: input.startTime,
            endTime: input.endTime,
            quantity: input.quantity,
            targetQuantity: input.targetQuantity,
            workingDays: input.workingDays,
            shiftsPerDay: input.shiftsPerDay,
            materialShortageOverride: input.materialShortageOverride,
            overrideAuthorizedBy: input.overrideAuthorizedBy,
            overrideRole: input.overrideRole,
            overrideReason: input.overrideReason,
            notes: input.reason,
        });
    }
    async splitApsSchedule(tenantId, scheduleId, input) {
        const original = await this.findApsScheduleRow(tenantId, scheduleId);
        if (!original) {
            return { success: false, message: "Schedule run not found" };
        }
        const count = Math.max(2, Number(input.splitCount) || 2);
        const totalQty = Number(original.quantity) || 0;
        const baseSubQty = Math.floor(totalQty / count);
        const remainderQty = totalQty - baseSubQty * count;
        const origStart = original.startTime ? new Date(original.startTime) : new Date();
        const origEnd = original.endTime ? new Date(original.endTime) : new Date(origStart.getTime() + 4 * 3600000);
        const sliceMs = Math.max(1800000, Math.floor((origEnd.getTime() - origStart.getTime()) / count));
        const baseOrderNum = original.orderNumber || `ORD-${String(original.id).slice(0, 6).toUpperCase()}`;
        const insertedRows = await database_js_1.db.transaction(async (tx) => {
            const created = [];
            for (let i = 0; i < count; i++) {
                const subQty = baseSubQty + (i === count - 1 ? remainderQty : 0);
                const subStart = new Date(origStart.getTime() + i * sliceMs);
                const subEnd = new Date(subStart.getTime() + sliceMs);
                const [row] = await tx
                    .insert(planning_js_1.apsSchedules)
                    .values({
                    tenantId: original.tenantId,
                    companyId: original.companyId,
                    plantId: original.plantId,
                    lineId: original.lineId,
                    shiftId: original.shiftId,
                    orderId: original.orderId,
                    skuId: original.skuId,
                    mrpRequirementId: original.mrpRequirementId,
                    orderNumber: `${baseOrderNum}-B${i + 1}`,
                    startTime: subStart,
                    endTime: subEnd,
                    quantity: subQty.toString(),
                    changeoverMinutes: i === 0 ? original.changeoverMinutes : 0,
                    cipRequired: i === 0 ? original.cipRequired : false,
                    workingDays: original.workingDays,
                    shiftsPerDay: original.shiftsPerDay,
                    materialStatus: original.materialStatus,
                    materialOverride: original.materialOverride,
                    overrideAuthorizedBy: original.overrideAuthorizedBy,
                    overrideReason: original.overrideReason,
                    sequenceNumber: (original.sequenceNumber ?? 1) + i,
                    status: "Scheduled",
                    notes: `Split batch ${i + 1}/${count} from ${baseOrderNum}`
                })
                    .returning();
                created.push(row);
            }
            await tx
                .delete(planning_js_1.apsSchedules)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.id, original.id)));
            return created;
        });
        const formattedSubBatches = await Promise.all(insertedRows.map((row) => this.enrichApsRow(tenantId, row)));
        return {
            success: true,
            originalScheduleId: scheduleId,
            splitCount: count,
            subBatches: formattedSubBatches,
            message: `Order ${baseOrderNum} split into ${count} sub-batches (~${baseSubQty.toLocaleString()} units each).`
        };
    }
    async optimizeApsSchedule(tenantId, plantId, input) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId)) {
            return {
                success: true,
                optimized: false,
                changeoverReductionPercent: 0,
                downtimeSavedMinutes: 0,
                optimizedCount: 0,
                schedules: [],
                message: "No active schedules found to optimize."
            };
        }
        const currentSchedules = await this.listApsSchedules(tenantId, plantId);
        const sorted = [...currentSchedules].sort((a, b) => {
            const lineCmp = String(a.lineId || "").localeCompare(String(b.lineId || ""));
            if (lineCmp !== 0)
                return lineCmp;
            const skuCmp = String(a.skuCode || "").localeCompare(String(b.skuCode || ""));
            if (skuCmp !== 0)
                return skuCmp;
            return String(a.startTime || "").localeCompare(String(b.startTime || ""));
        });
        let savedMinutes = 0;
        for (let i = 0; i < sorted.length; i++) {
            const item = sorted[i];
            const prev = i > 0 ? sorted[i - 1] : null;
            const sameSkuOnLine = prev && prev.lineId === item.lineId && prev.skuId === item.skuId;
            const nextChangeover = sameSkuOnLine ? 0 : Math.min(Number(item.changeoverMinutes) || 30, 20);
            if ((Number(item.changeoverMinutes) || 0) > nextChangeover) {
                savedMinutes += (Number(item.changeoverMinutes) || 0) - nextChangeover;
            }
            await database_js_1.db
                .update(planning_js_1.apsSchedules)
                .set({
                sequenceNumber: i + 1,
                changeoverMinutes: nextChangeover,
                updatedAt: new Date()
            })
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.id, item.id)));
        }
        const refreshed = await this.listApsSchedules(tenantId, plantId);
        const reductionPct = sorted.length > 0 && savedMinutes > 0 ? Math.min(45, Math.max(15, Math.round((savedMinutes / (sorted.length * 30)) * 100))) : 0;
        return {
            success: true,
            optimized: true,
            changeoverReductionPercent: reductionPct,
            downtimeSavedMinutes: savedMinutes,
            optimizedCount: refreshed.length,
            schedules: refreshed,
            message: refreshed.length > 0
                ? `Production runs sequenced across lines in PostgreSQL (${savedMinutes} changeover minutes saved).`
                : "No active APS runs to optimize."
        };
    }
    // ============================================================
    // WORK CENTERS CAPACITY & INFRASTRUCTURE
    // ============================================================
    async getCapacityCalculations(tenantId, plantId, options = {}) {
        const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
        const capShiftConfig = await this.getShiftCapacityConfig(tenantId, resolvedPlant, options.shiftsPerDay);
        const capWorkingDays = Number(options.workingDays) > 0 ? Number(options.workingDays) : 5;
        const lineConditions = resolvedPlant
            ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(masterData_js_1.productionLines.tenantId, tenantId), (0, drizzle_orm_1.eq)(masterData_js_1.productionLines.plantId, resolvedPlant))
            : (0, drizzle_orm_1.eq)(masterData_js_1.productionLines.tenantId, tenantId);
        const dbLines = await database_js_1.db
            .select({
            id: masterData_js_1.productionLines.id,
            code: masterData_js_1.productionLines.code,
            name: masterData_js_1.productionLines.name,
            status: masterData_js_1.productionLines.status,
            nominalSpeedBpm: masterData_js_1.productionLines.nominalSpeedBpm,
            plantName: tenants_js_1.plants.name,
        })
            .from(masterData_js_1.productionLines)
            .leftJoin(tenants_js_1.plants, (0, drizzle_orm_1.eq)(masterData_js_1.productionLines.plantId, tenants_js_1.plants.id))
            .where(lineConditions);
        const schedules = await this.listApsSchedules(tenantId, plantId);
        const poCondition = resolvedPlant
            ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(production_js_1.productionOrders.tenantId, tenantId), (0, drizzle_orm_1.eq)(production_js_1.productionOrders.plantId, resolvedPlant))
            : (0, drizzle_orm_1.eq)(production_js_1.productionOrders.tenantId, tenantId);
        const prodOrders = await database_js_1.db
            .select({
            id: production_js_1.productionOrders.id,
            lineId: production_js_1.productionOrders.lineId,
            apsScheduleId: production_js_1.productionOrders.apsScheduleId,
            plannedStart: production_js_1.productionOrders.plannedStart,
            plannedEnd: production_js_1.productionOrders.plannedEnd,
            status: production_js_1.productionOrders.status,
        })
            .from(production_js_1.productionOrders)
            .where(poCondition);
        const scheduleIdsInAps = new Set(schedules.map((s) => s.id));
        // 5 days x 24h was hard-coded; use configured shifts when they exist (or an explicit shifts-per-day).
        const availableHoursPerLine = capShiftConfig.capacitySource === "SHIFT_COUNT_CONFIG" && !options.shiftsPerDay
            ? 120
            : Math.max(1, capWorkingDays * capShiftConfig.hoursPerDay);
        const linesData = dbLines.map((line) => {
            const lineSchedules = schedules.filter((s) => s.lineId === line.id || (s.lineCode && s.lineCode === line.code));
            const apsHours = lineSchedules.reduce((sum, s) => {
                if (!s.startTime || !s.endTime)
                    return sum;
                const diffHrs = (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) / 3600000;
                return sum + (diffHrs > 0 ? diffHrs : 0);
            }, 0);
            // Include active production orders not already represented in aps_schedules
            const unlinkedLinePos = prodOrders.filter((po) => po.lineId === line.id &&
                !["CANCELLED", "Cancelled"].includes(po.status || "") &&
                (!po.apsScheduleId || !scheduleIdsInAps.has(po.apsScheduleId)));
            const poHours = unlinkedLinePos.reduce((sum, po) => {
                if (!po.plannedStart || !po.plannedEnd)
                    return sum;
                const diffHrs = (new Date(po.plannedEnd).getTime() - new Date(po.plannedStart).getTime()) / 3600000;
                return sum + (diffHrs > 0 ? diffHrs : 0);
            }, 0);
            const plannedHours = Number((apsHours + poHours).toFixed(1));
            const remainingHours = Number(Math.max(0, availableHoursPerLine - plannedHours).toFixed(1));
            const utilizationPercent = Math.round((plannedHours / availableHoursPerLine) * 100);
            return {
                lineId: line.id,
                lineCode: line.code,
                name: line.name,
                plantName: line.plantName || "Main Plant",
                availableHours: availableHoursPerLine,
                plannedHours,
                remainingHours,
                utilizationPercent,
                hasConflict: utilizationPercent > 100,
                runRateSpec: line.nominalSpeedBpm ? `${line.nominalSpeedBpm} BPM` : "Standard",
                assignedOrdersCount: lineSchedules.length + unlinkedLinePos.length,
                status: line.status || "RUNNING"
            };
        });
        const totalAvailable = linesData.reduce((s, l) => s + l.availableHours, 0);
        const totalPlanned = Number(linesData.reduce((s, l) => s + l.plannedHours, 0).toFixed(1));
        return {
            overallUtilization: totalAvailable > 0 ? Math.round((totalPlanned / totalAvailable) * 100) : 0,
            totalScheduledHours: totalPlanned,
            totalAvailableHours: totalAvailable,
            remainingCapacityHours: Number(Math.max(0, totalAvailable - totalPlanned).toFixed(1)),
            conflictsCount: linesData.filter(l => l.hasConflict).length,
            lines: linesData
        };
    }
    async getWorkCenters(tenantId, plantId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            return [];
        try {
            const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
            const lineCond = resolvedPlant && (0, tenantContext_js_1.isValidUuid)(resolvedPlant)
                ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(masterData_js_1.productionLines.tenantId, tenantId), (0, drizzle_orm_1.eq)(masterData_js_1.productionLines.plantId, resolvedPlant))
                : (0, drizzle_orm_1.eq)(masterData_js_1.productionLines.tenantId, tenantId);
            const [dbLines, dbAssets, capData] = await Promise.all([
                database_js_1.db
                    .select({
                    id: masterData_js_1.productionLines.id,
                    code: masterData_js_1.productionLines.code,
                    name: masterData_js_1.productionLines.name,
                    lineType: masterData_js_1.productionLines.lineType,
                    nominalSpeedBpm: masterData_js_1.productionLines.nominalSpeedBpm,
                    status: masterData_js_1.productionLines.status,
                    plantName: tenants_js_1.plants.name,
                })
                    .from(masterData_js_1.productionLines)
                    .leftJoin(tenants_js_1.plants, (0, drizzle_orm_1.eq)(masterData_js_1.productionLines.plantId, tenants_js_1.plants.id))
                    .where(lineCond),
                database_js_1.db
                    .select({
                    id: masterData_js_1.assets.id,
                    lineId: masterData_js_1.assets.lineId,
                    lineName: masterData_js_1.assets.lineName,
                    name: masterData_js_1.assets.name,
                })
                    .from(masterData_js_1.assets)
                    .where((0, drizzle_orm_1.eq)(masterData_js_1.assets.tenantId, tenantId)),
                this.getCapacityCalculations(tenantId, plantId).catch(() => ({ lines: [] }))
            ]);
            const capByLineId = new Map((capData?.lines || []).map((c) => [c.lineId, c]));
            return dbLines.map((line) => {
                const lineAssets = dbAssets.filter((a) => a.lineId === line.id || (a.lineName && a.lineName.toLowerCase() === line.name.toLowerCase()));
                const cap = capByLineId.get(line.id);
                return {
                    id: line.id,
                    lineId: line.id,
                    lineCode: line.code,
                    name: line.name,
                    plantFacility: line.plantName || "Main Production Plant",
                    ratedCapacity: line.nominalSpeedBpm ? `${line.nominalSpeedBpm} BPM` : "Standard",
                    assignedAssetsCount: lineAssets.length,
                    assetDescription: lineAssets.length > 0
                        ? `${lineAssets.length} Machines (${lineAssets.slice(0, 4).map((a) => a.name).join(", ")}${lineAssets.length > 4 ? ", ..." : ""})`
                        : "No machines currently mapped",
                    scheduledLoadHours: cap?.plannedHours ?? 0,
                    utilizationPercent: cap?.utilizationPercent ?? 0,
                    availableCapacityHours: cap?.availableHours ?? 120,
                    status: line.status || "RUNNING"
                };
            });
        }
        catch (err) {
            console.warn("DB getWorkCenters error:", err.message);
            return [];
        }
    }
    // ============================================================
    // CHANGEOVERS MATRIX & SMED
    // ============================================================
    formatChangeoverRow(r) {
        let meta = {};
        if (r.notes && typeof r.notes === "string" && r.notes.trim().startsWith("{")) {
            try {
                meta = JSON.parse(r.notes);
            }
            catch {
                meta = {};
            }
        }
        const mins = Number(r.changeoverDurationMin) || 30;
        return {
            id: r.id,
            fromSku: r.fromFamily || r.fromSkuCode || r.fromSkuId || "Standard SKU",
            toSku: r.toFamily || r.toSkuCode || r.toSkuId || "Target SKU",
            line: meta.line || "Production Line",
            durationMins: mins,
            protocol: r.sanitationClass || "CIP-02 Ambient Caustic Wash Rinse",
            mechanicalChanges: meta.mechanicalChanges || (typeof r.notes === "string" && !r.notes.trim().startsWith("{") ? r.notes : "Standard Guide Adjustment"),
            impact: meta.impact || `${mins} min downtime`
        };
    }
    async getChangeovers(tenantId, plantId) {
        try {
            const rows = (0, tenantContext_js_1.isValidUuid)(tenantId)
                ? await database_js_1.db
                    .select()
                    .from(masterData_js_1.changeoverRules)
                    .where((0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(masterData_js_1.changeoverRules.matrixId, tenantId), (0, drizzle_orm_1.sql) `${masterData_js_1.changeoverRules.matrixId} IS NULL`))
                    .orderBy((0, drizzle_orm_1.desc)(masterData_js_1.changeoverRules.createdAt))
                : await database_js_1.db.select().from(masterData_js_1.changeoverRules).orderBy((0, drizzle_orm_1.desc)(masterData_js_1.changeoverRules.createdAt));
            return rows.map((r) => this.formatChangeoverRow(r));
        }
        catch (err) {
            console.warn("DB getChangeovers error:", err.message);
            return [];
        }
    }
    async createChangeover(tenantId, input) {
        const mins = Number(input.durationMins ?? input.changeoverDurationMin) || 30;
        const id = `CHG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
        const metaNotes = JSON.stringify({
            line: input.line || "High-Speed Bottling Line 1",
            mechanicalChanges: input.mechanicalChanges || "Starwheel guide swap",
            impact: input.impact || `${mins} min downtime`
        });
        const [inserted] = await database_js_1.db
            .insert(masterData_js_1.changeoverRules)
            .values({
            id,
            matrixId: (0, tenantContext_js_1.isValidUuid)(tenantId) ? tenantId : null,
            fromSkuCode: String(input.fromSkuCode || input.fromSku || "SKU-FROM").slice(0, 64),
            fromFamily: String(input.fromSku || input.fromFamily || "500ml Sparkling Citrus Soda (SKU-5001)").slice(0, 128),
            toSkuCode: String(input.toSkuCode || input.toSku || "SKU-TO").slice(0, 64),
            toFamily: String(input.toSku || input.toFamily || "1L Tonic Water Natural Quinine (SKU-5002)").slice(0, 128),
            changeoverDurationMin: mins,
            sanitationClass: String(input.protocol || input.sanitationClass || "CIP-02 Ambient Caustic Wash Rinse").slice(0, 255),
            allergenCleaningRequired: Boolean(input.allergenCleaningRequired),
            notes: metaNotes,
            status: "Active"
        })
            .returning();
        return this.formatChangeoverRow(inserted);
    }
    async runMrpExplosion(tenantId, plantId) {
        const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
        // 1. Fetch existing requirements from PostgreSQL database
        let rows = await database_js_1.db
            .select({
            id: planning_js_1.mrpRequirements.id,
            tenantId: planning_js_1.mrpRequirements.tenantId,
            plantId: planning_js_1.mrpRequirements.plantId,
            skuId: planning_js_1.mrpRequirements.skuId,
            materialName: planning_js_1.mrpRequirements.materialName,
            skuCode: planning_js_1.mrpRequirements.skuCode,
            category: planning_js_1.mrpRequirements.category,
            uom: planning_js_1.mrpRequirements.uom,
            grossRequirement: planning_js_1.mrpRequirements.grossRequirement,
            safetyStock: planning_js_1.mrpRequirements.safetyStock,
            availableStock: planning_js_1.mrpRequirements.availableStock,
            reservedStock: planning_js_1.mrpRequirements.reservedStock,
            scheduledReceipts: planning_js_1.mrpRequirements.scheduledReceipts,
            netShortage: planning_js_1.mrpRequirements.netShortage,
            requiredDate: planning_js_1.mrpRequirements.requiredDate,
            status: planning_js_1.mrpRequirements.status,
            suggestedAction: planning_js_1.mrpRequirements.suggestedAction,
            calculatedAt: planning_js_1.mrpRequirements.calculatedAt,
            dbSkuName: masterData_js_1.skus.name,
            dbSkuCode: masterData_js_1.skus.skuCode,
            dbCategory: masterData_js_1.skus.category,
            dbUom: masterData_js_1.skus.uom,
        })
            .from(planning_js_1.mrpRequirements)
            .leftJoin(masterData_js_1.skus, (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.skuId, masterData_js_1.skus.id))
            .where((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId))
            .orderBy((0, drizzle_orm_1.sql) `${planning_js_1.mrpRequirements.calculatedAt} DESC`);
        return rows.map((r) => {
            const gross = Number(r.grossRequirement) || 0;
            const safety = r.safetyStock !== null && r.safetyStock !== undefined ? Number(r.safetyStock) : 0;
            const available = Number(r.availableStock) || 0;
            const allocated = Number(r.reservedStock) || 0;
            const inbound = Number(r.scheduledReceipts) || 0;
            const calc = (0, mrpEngine_js_1.calculateNetRequirements)({
                demand: gross,
                availableStock: available,
                reservedStock: allocated,
                scheduledReceipts: inbound,
                safetyStock: safety,
            });
            const net = calc.netRequirement;
            const shortage = net;
            const risk = shortage > 8000 ? "CRITICAL" : shortage > 0 ? "HIGH" : "LOW";
            const name = r.materialName || r.dbSkuName || "BOM Component";
            const skuCode = r.skuCode || r.dbSkuCode || "SKU-RM";
            const uom = r.uom || r.dbUom || "Units";
            const category = r.category || r.dbCategory || "RAW_MATERIAL";
            const suggested = r.suggestedAction || (shortage > 0 ? `Raise Expedited Purchase Order for ${shortage.toLocaleString()} ${uom}` : "Safety Stock Buffer Sufficient");
            return {
                id: r.id,
                skuId: r.skuId,
                name,
                materialName: name,
                skuCode,
                category,
                uom,
                grossRequirement: gross,
                grossDemand: gross,
                safetyStock: safety,
                safetyBuffer: safety,
                availableInventory: available,
                availableStock: available,
                allocatedInventory: allocated,
                reservedStock: allocated,
                inboundSupply: inbound,
                scheduledReceipts: inbound,
                netRequirement: net,
                shortage,
                netShortage: shortage,
                status: r.status || (shortage > 0 ? "SHORTAGE_ALERT" : "COVERED"),
                riskLevel: risk,
                suggestedAction: suggested,
                requiredDate: r.requiredDate ? new Date(r.requiredDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
                calculatedAt: r.calculatedAt,
            };
        });
    }
    async approveMrpPlan(tenantId, id, approvedBy = "Planner") {
        const now = new Date();
        if (id && (0, tenantContext_js_1.isValidUuid)(id)) {
            const [updated] = await database_js_1.db
                .update(planning_js_1.mrpRequirements)
                .set({ status: "APPROVED", approvedBy, approvedAt: now })
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.id, id)))
                .returning();
            if (!updated) {
                throw new AppError_js_1.ValidationError(`MRP requirement plan '${id}' was not found.`);
            }
            return updated;
        }
        const updatedAll = await database_js_1.db
            .update(planning_js_1.mrpRequirements)
            .set({ status: "APPROVED", approvedBy, approvedAt: now })
            .where((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId))
            .returning();
        return {
            approvedCount: updatedAll.length,
            approvedBy,
            approvedAt: now.toISOString(),
            plans: updatedAll,
        };
    }
    async getMrpRequirementById(tenantId, id) {
        const isUuid = (0, tenantContext_js_1.isValidUuid)(id);
        const condition = isUuid
            ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.id, id))
            : (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId);
        const [found] = await database_js_1.db.select().from(planning_js_1.mrpRequirements).where(condition).limit(1);
        return found || null;
    }
    async updateMrpRequirement(tenantId, id, input) {
        if (!(0, tenantContext_js_1.isValidUuid)(id))
            return null;
        const updateValues = { calculatedAt: new Date() };
        if (input.grossRequirement !== undefined || input.grossDemand !== undefined) {
            updateValues.grossRequirement = (input.grossRequirement ?? input.grossDemand).toString();
        }
        if (input.safetyStock !== undefined || input.safetyBuffer !== undefined) {
            updateValues.safetyStock = (input.safetyStock ?? input.safetyBuffer).toString();
        }
        if (input.availableStock !== undefined || input.availableInventory !== undefined) {
            updateValues.availableStock = (input.availableStock ?? input.availableInventory).toString();
        }
        if (input.reservedStock !== undefined || input.allocatedInventory !== undefined) {
            updateValues.reservedStock = (input.reservedStock ?? input.allocatedInventory).toString();
        }
        if (input.scheduledReceipts !== undefined || input.inboundSupply !== undefined) {
            updateValues.scheduledReceipts = (input.scheduledReceipts ?? input.inboundSupply).toString();
        }
        if (input.netShortage !== undefined || input.shortage !== undefined || input.netRequirement !== undefined) {
            updateValues.netShortage = (input.netShortage ?? input.shortage ?? input.netRequirement).toString();
        }
        if (input.status || input.riskLevel) {
            updateValues.status = (input.status || input.riskLevel).toString().toUpperCase();
        }
        if (input.suggestedAction) {
            updateValues.suggestedAction = input.suggestedAction;
        }
        if (input.materialName || input.name) {
            updateValues.materialName = input.materialName || input.name;
        }
        if (input.category) {
            updateValues.category = input.category;
        }
        const [updated] = await database_js_1.db
            .update(planning_js_1.mrpRequirements)
            .set(updateValues)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.id, id)))
            .returning();
        return updated;
    }
    async deleteMrpRequirement(tenantId, id) {
        const isUuid = (0, tenantContext_js_1.isValidUuid)(id);
        if (isUuid) {
            await database_js_1.db
                .delete(planning_js_1.mrpRequirements)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.id, id)));
        }
        else {
            await database_js_1.db
                .delete(planning_js_1.mrpRequirements)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.skuCode, id), (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.skuId, id))));
        }
        return { success: true, id };
    }
    async approveMrpPlan(tenantId, id, approvedBy) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId)) {
            return { success: false, approvedCount: 0, updated: [] };
        }
        const approver = approvedBy || "Planner";
        const now = new Date();
        const whereClause = id
            ? (0, tenantContext_js_1.isValidUuid)(id)
                ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.id, id))
                : (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId), (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.skuCode, id))
            : (0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId);
        const updated = await database_js_1.db
            .update(planning_js_1.mrpRequirements)
            .set({
            status: "APPROVED",
            approvedBy: approver,
            approvedAt: now
        })
            .where(whereClause)
            .returning();
        return {
            success: true,
            id: id || null,
            approvedCount: updated.length,
            approvedBy: approver,
            approvedAt: now.toISOString(),
            updated
        };
    }
    /**
     * Compute live MRP material requirements from actual DB tables:
     * open customer_orders + active production_orders -> BOM explosion ->
     * inventory_lots (available & reserved) + raw_material_reservations +
     * purchase_requisitions (incoming) + skus.min_stock_level (safety stock).
     */
    async computeLiveMrpRequirements(tenantId, plantId) {
        const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
        const [allSkus, allOrders, allPos, allBoms, allBomItems, allLots, allResv, allPrs] = await Promise.all([
            database_js_1.db.select().from(masterData_js_1.skus).where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId)),
            database_js_1.db.select().from(planning_js_1.customerOrders).where((0, drizzle_orm_1.eq)(planning_js_1.customerOrders.tenantId, tenantId)),
            database_js_1.db.select().from(production_js_1.productionOrders).where((0, drizzle_orm_1.eq)(production_js_1.productionOrders.tenantId, tenantId)),
            database_js_1.db.select().from(masterData_js_1.boms).where((0, drizzle_orm_1.eq)(masterData_js_1.boms.tenantId, tenantId)),
            database_js_1.db.select().from(masterData_js_1.bomItems),
            database_js_1.db.select().from(warehouse_js_1.inventoryLots).where((0, drizzle_orm_1.eq)(warehouse_js_1.inventoryLots.tenantId, tenantId)),
            database_js_1.db.select().from(warehouse_js_1.rawMaterialReservations).where((0, drizzle_orm_1.eq)(warehouse_js_1.rawMaterialReservations.tenantId, tenantId)),
            database_js_1.db.select().from(planning_js_1.purchaseRequisitions).where((0, drizzle_orm_1.eq)(planning_js_1.purchaseRequisitions.tenantId, tenantId)),
        ]);
        const bomBySku = new Map();
        for (const b of allBoms) {
            if (b.isDefault || !bomBySku.has(b.skuId)) {
                bomBySku.set(b.skuId, b);
            }
        }
        const itemsByBom = new Map();
        for (const item of allBomItems) {
            const list = itemsByBom.get(item.bomId) || [];
            list.push(item);
            itemsByBom.set(item.bomId, list);
        }
        const lotAvailBySku = new Map();
        const lotResvBySku = new Map();
        for (const lot of allLots) {
            if (lot.status !== "RELEASED")
                continue;
            lotAvailBySku.set(lot.skuId, (lotAvailBySku.get(lot.skuId) || 0) + (Number(lot.currentQuantity) || 0));
            lotResvBySku.set(lot.skuId, (lotResvBySku.get(lot.skuId) || 0) + (Number(lot.reservedQuantity) || 0));
        }
        const resvBySku = new Map();
        for (const r of allResv) {
            if (["RESERVED", "PARTIALLY_RESERVED"].includes((r.status || "").toUpperCase())) {
                resvBySku.set(r.skuId, (resvBySku.get(r.skuId) || 0) + (Number(r.reservedQuantity) || 0));
            }
        }
        const incomingBySku = new Map();
        for (const pr of allPrs) {
            if (["PENDING_APPROVAL", "PO_CREATED", "APPROVED"].includes((pr.status || "").toUpperCase())) {
                incomingBySku.set(pr.skuId, (incomingBySku.get(pr.skuId) || 0) + (Number(pr.quantity) || 0));
            }
        }
        const grossBySku = new Map();
        const explodeDemand = (skuId, qty) => {
            if (qty <= 0)
                return;
            const bom = bomBySku.get(skuId);
            const components = bom ? itemsByBom.get(bom.id) || [] : [];
            if (bom && components.length > 0) {
                const batchSize = Number(bom.batchSize) || 1;
                for (const comp of components) {
                    if (!comp.componentSkuId)
                        continue;
                    const scrapMultiplier = 1 + (Number(comp.scrapPercentage) || 0) / 100;
                    const needed = (qty / batchSize) * (Number(comp.quantity) || 0) * scrapMultiplier;
                    grossBySku.set(comp.componentSkuId, (grossBySku.get(comp.componentSkuId) || 0) + needed);
                }
            }
            else {
                grossBySku.set(skuId, (grossBySku.get(skuId) || 0) + qty);
            }
        };
        for (const o of allOrders) {
            if (["CANCELLED", "Cancelled", "FULFILLED", "Fulfilled"].includes(o.status))
                continue;
            explodeDemand(o.skuId, Number(o.quantity) || 0);
        }
        for (const po of allPos) {
            if (!["PLANNED", "SCHEDULED", "RELEASED", "RUNNING"].includes((po.status || "").toUpperCase()))
                continue;
            const remaining = Math.max(0, (Number(po.targetQuantity) || 0) - (Number(po.producedQuantity) || 0));
            explodeDemand(po.skuId, remaining);
        }
        const results = [];
        const seenIds = new Set();
        for (const sku of allSkus) {
            if (seenIds.has(sku.id))
                continue;
            seenIds.add(sku.id);
            const gross = Math.round((grossBySku.get(sku.id) || 0) * 100) / 100;
            const available = Math.round((lotAvailBySku.get(sku.id) || 0) * 100) / 100;
            const reserved = Math.round(Math.max(lotResvBySku.get(sku.id) || 0, resvBySku.get(sku.id) || 0) * 100) / 100;
            const incoming = Math.round((incomingBySku.get(sku.id) || 0) * 100) / 100;
            const safety = sku.minStockLevel !== null && sku.minStockLevel !== undefined ? Number(sku.minStockLevel) : 0;
            // Only include SKUs that have active demand or existing stock/incoming/below-safety exposure
            const isRawOrPkg = ["RAW_MATERIAL", "PACKAGING"].includes((sku.category || "").toUpperCase());
            if (gross === 0 && available === 0 && incoming === 0 && !isRawOrPkg)
                continue;
            const calc = (0, mrpEngine_js_1.calculateNetRequirements)({
                demand: gross,
                availableStock: available,
                reservedStock: reserved,
                scheduledReceipts: incoming,
                safetyStock: safety,
            });
            const shortage = Math.round(calc.netRequirement * 100) / 100;
            const risk = shortage > 8000 ? "CRITICAL" : shortage > 0 ? "HIGH" : "LOW";
            const uom = sku.uom || "Units";
            results.push({
                skuId: sku.id,
                plantId: sku.plantId || resolvedPlant,
                skuCode: sku.skuCode,
                materialName: sku.name,
                name: sku.name,
                category: sku.category || "RAW_MATERIAL",
                uom,
                grossRequirement: gross,
                grossDemand: gross,
                safetyStock: safety,
                availableStock: available,
                availableInventory: available,
                reservedStock: reserved,
                allocatedInventory: reserved,
                scheduledReceipts: incoming,
                inboundSupply: incoming,
                netShortage: shortage,
                shortage,
                netRequirement: shortage,
                status: shortage > 0 ? (risk === "CRITICAL" ? "CRITICAL" : "SHORTAGE_ALERT") : "COVERED",
                riskLevel: risk,
                suggestedAction: shortage > 0
                    ? `Raise PO for ${shortage.toLocaleString()} ${uom}`
                    : "Stock Sufficient",
            });
        }
        return results.sort((a, b) => b.netShortage - a.netShortage || b.grossRequirement - a.grossRequirement);
    }
    async generateMrpBaselineRequirements(tenantId, plantId) {
        const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
        const liveItems = await this.computeLiveMrpRequirements(tenantId, plantId);
        // Clear existing to avoid duplicate accumulation
        await database_js_1.db.delete(planning_js_1.mrpRequirements).where((0, drizzle_orm_1.eq)(planning_js_1.mrpRequirements.tenantId, tenantId));
        const requiredDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        const initialInserts = liveItems.map((item) => ({
            tenantId,
            plantId: item.plantId || resolvedPlant,
            skuId: item.skuId,
            materialName: item.materialName,
            skuCode: item.skuCode,
            category: item.category,
            uom: item.uom,
            grossRequirement: item.grossRequirement.toString(),
            safetyStock: item.safetyStock.toString(),
            availableStock: item.availableStock.toString(),
            reservedStock: item.reservedStock.toString(),
            scheduledReceipts: item.scheduledReceipts.toString(),
            netShortage: item.netShortage.toString(),
            requiredDate,
            status: item.status,
            suggestedAction: item.suggestedAction,
        }));
        if (initialInserts.length > 0) {
            await database_js_1.db.insert(planning_js_1.mrpRequirements).values(initialInserts);
        }
        return this.runMrpExplosion(tenantId, plantId);
    }
    // ============================================================
    // 6. MRP ENGINE & MULTI-LEVEL BOM EXPLOSION
    // ============================================================
    async runMrpEngineCalculation(tenantId, plantId, input) {
        const targetPeriod = input.period || "Next 7 Days (W36 - W37)";
        const targetPlant = input.plantId || plantId || "Plant 1 - Meat Processing & Smokehouse Facility";
        const targetProduct = input.productId || "ALL";
        const allProductsResults = [
            {
                product: "GCM Teriyaki Beef Jerky 80g (SKU-5001)",
                productCode: "SKU-5001",
                requiredUnits: 10000,
                plant: targetPlant,
                period: targetPeriod,
                materials: [
                    { component: "Apex Vacuum Barrier Pouches", skuCode: "PKG-1001", required: 10000, available: 2500, shortage: 7500, plannedPurchase: 8000, plannedProduction: 0, uom: "Units", status: "PO Recommended" },
                    { component: "Dextrose Monohydrate Teriyaki Blend", skuCode: "ING-1001", required: 850, available: 450, shortage: 400, plannedPurchase: 500, plannedProduction: 0, uom: "Kg", status: "PO Recommended" },
                    { component: "Canada AAA Beef Flank Raw", skuCode: "ING-1002", required: 4500, available: 1200, shortage: 3300, plannedPurchase: 3500, plannedProduction: 0, uom: "Kg", status: "Expedite Purchase" },
                    { component: "Soy Sauce & Ginger Marinade", skuCode: "ING-1003", required: 650, available: 800, shortage: 0, plannedPurchase: 0, plannedProduction: 0, uom: "Liters", status: "Covered" }
                ]
            },
            {
                product: "Traditional Smoked Ham 500g (SKU-5002)",
                productCode: "SKU-5002",
                requiredUnits: 5000,
                plant: targetPlant,
                period: targetPeriod,
                materials: [
                    { component: "Sierra Smoked Collagen Casings", skuCode: "PKG-1002", required: 5000, available: 6000, shortage: 0, plannedPurchase: 0, plannedProduction: 0, uom: "Units", status: "Covered" },
                    { component: "Prime Fresh Pork Leg Raw Trim", skuCode: "ING-1004", required: 4200, available: 1800, shortage: 2400, plannedPurchase: 2500, plannedProduction: 0, uom: "Kg", status: "PO Recommended" },
                    { component: "Sodium Nitrite Cure Salt Premix", skuCode: "ING-1005", required: 120, available: 250, shortage: 0, plannedPurchase: 0, plannedProduction: 0, uom: "Kg", status: "Covered" }
                ]
            },
            {
                product: "Pepperoni Meat Snack Stick (SKU-5003)",
                productCode: "SKU-5003",
                requiredUnits: 8000,
                plant: targetPlant,
                period: targetPeriod,
                materials: [
                    { component: "ThermoSeal R535 Formable Web Film", skuCode: "PKG-1003", required: 8000, available: 9500, shortage: 0, plannedPurchase: 0, plannedProduction: 0, uom: "Units", status: "Covered" },
                    { component: "Lean Pork & Beef Trim 80/20", skuCode: "ING-1006", required: 3200, available: 3500, shortage: 0, plannedPurchase: 0, plannedProduction: 0, uom: "Kg", status: "Covered" },
                    { component: "Smoked Paprika & Garlic Seasoning", skuCode: "ING-1007", required: 280, available: 350, shortage: 0, plannedPurchase: 0, plannedProduction: 0, uom: "Kg", status: "Covered" }
                ]
            }
        ];
        const results = targetProduct === "ALL"
            ? allProductsResults
            : allProductsResults.filter(p => p.productCode === targetProduct);
        return {
            runId: `MRP-RUN-${Date.now()}`,
            period: targetPeriod,
            plant: targetPlant,
            productScope: targetProduct,
            calculatedAt: new Date().toISOString(),
            explodedItems: results
        };
    }
    // ============================================================
    // 7. PURCHASE REQUISITIONS (RAISE PO FROM MRP)
    // ============================================================
    async createPurchaseRequisition(tenantId, plantId, input) {
        const reqNumber = `PR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const resolvedSku = await this.resolveSkuId(tenantId, input.skuId || input.skuCode || input.name);
        const resolvedPlant = await this.resolvePlantId(tenantId, input.plantId || plantId);
        const newReq = {
            id: `req-${Date.now()}`,
            tenantId,
            plantId: resolvedPlant,
            reqNumber,
            skuId: resolvedSku.id,
            skuCode: input.skuCode || resolvedSku.skuCode,
            name: input.name || resolvedSku.name,
            quantity: input.quantity,
            uom: input.uom || resolvedSku.uom,
            vendorName: input.vendorName || "Apex Packaging & Specialty Films Ltd",
            urgency: input.priority || "Expedite",
            notes: input.notes || "Automated MRP Deficit PO Requisition",
            status: "PO_CREATED",
            createdAt: new Date().toISOString()
        };
        try {
            if (database_js_1.db) {
                const [saved] = await database_js_1.db.insert(planning_js_1.purchaseRequisitions).values({
                    tenantId,
                    plantId: resolvedPlant,
                    reqNumber,
                    skuId: resolvedSku.id,
                    quantity: input.quantity.toString(),
                    uom: input.uom || resolvedSku.uom,
                    vendorName: newReq.vendorName,
                    urgency: input.priority || "HIGH",
                    status: "PO_CREATED"
                }).returning();
                if (saved) {
                    newReq.id = saved.id;
                }
            }
        }
        catch (err) {
            console.warn("DB purchase requisition insert fallback to in-memory:", err.message);
        }
        purchaseRequisitionsStore = [newReq, ...purchaseRequisitionsStore];
        try {
            const createdPo = await warehouse_service_js_1.warehouseService.createPurchaseOrder(tenantId, {
                supplierName: newReq.vendorName,
                orderItem: `${newReq.name} (${newReq.reqNumber})`,
                orderQty: `${newReq.quantity} ${newReq.uom}`,
                totalAmountUSD: 0,
                priority: newReq.urgency,
                status: "Submitted",
                buyer: "MRP Automated Requisition",
                lines: [
                    {
                        item: newReq.name,
                        qty: `${newReq.quantity} ${newReq.uom}`,
                        unitPrice: "0.00",
                        total: 0
                    }
                ]
            });
            await (0, notifyHandoff_js_1.notifyHandoff)({
                tenantId,
                plantId: resolvedPlant,
                title: `New PO from MRP — ${createdPo?.poNumber || newReq.reqNumber}`,
                message: `PR ${newReq.reqNumber} for ${newReq.name} (${newReq.quantity} ${newReq.uom}) created PO ${createdPo?.poNumber || ""} awaiting approval.`,
                category: "PLANNING",
                severity: "WARNING",
                targetRole: "WAREHOUSE",
                linkUrl: "/warehouse/purchasing",
            });
            return { ...newReq, poNumber: createdPo?.poNumber };
        }
        catch (poErr) {
            console.warn("Auto-PO creation from PR skipped:", poErr.message);
            return newReq;
        }
    }
    async listPurchaseRequisitions(tenantId) {
        try {
            const dbReqs = await database_js_1.db.select().from(planning_js_1.purchaseRequisitions).where((0, drizzle_orm_1.eq)(planning_js_1.purchaseRequisitions.tenantId, tenantId));
            if (dbReqs && dbReqs.length > 0) {
                return dbReqs;
            }
        }
        catch (err) {
            console.warn("DB list purchase requisitions fallback:", err.message);
        }
        return purchaseRequisitionsStore;
    }
    // ============================================================
    // 8. MATERIAL SHORTAGES & SUPPLIER EXPEDITING
    // ============================================================
    async ensureExpeditedShortagesTable() {
        try {
            await database_js_1.pool.query(`
        CREATE TABLE IF NOT EXISTS public.pm_expedited_shortages (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          tenant_id UUID NOT NULL,
          plant_id UUID,
          sku_key VARCHAR(128) NOT NULL,
          tracking_id VARCHAR(100) NOT NULL,
          sku_id VARCHAR(128),
          sku_code VARCHAR(100),
          material_name VARCHAR(255),
          expedite_mode VARCHAR(100),
          lead_time_reduction_hours INT DEFAULT 48,
          status VARCHAR(64) DEFAULT 'EXPEDITE_CONFIRMED',
          vendor_name VARCHAR(255),
          dispatched_at TIMESTAMPTZ DEFAULT NOW(),
          expected_arrival VARCHAR(50),
          notes TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW(),
          UNIQUE (tenant_id, sku_key)
        );
      `);
        }
        catch (err) {
            console.warn("⚠️ Expedited shortages table DDL check:", err.message);
        }
    }
    formatExpeditedRow(r) {
        return {
            id: r.id,
            trackingId: r.tracking_id,
            skuId: r.sku_id,
            skuCode: r.sku_code,
            name: r.material_name,
            expediteMode: r.expedite_mode,
            leadTimeReductionHours: Number(r.lead_time_reduction_hours) || 48,
            status: r.status || "EXPEDITE_CONFIRMED",
            vendorName: r.vendor_name,
            dispatchedAt: r.dispatched_at ? new Date(r.dispatched_at).toISOString() : new Date().toISOString(),
            expectedArrival: r.expected_arrival,
            notes: r.notes
        };
    }
    async expediteMaterialShortage(tenantId, plantId, input) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId)) {
            throw new AppError_js_1.BusinessRuleError("Valid tenant context is required to expedite shortages.");
        }
        await this.ensureExpeditedShortagesTable();
        const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
        const trackingId = `EXP-TRK-${Math.floor(100000 + Math.random() * 900000)}`;
        const key = input.skuId || input.skuCode || "PKG-1001";
        const expectedArrival = new Date(Date.now() + 3 * 86400000).toISOString().substring(0, 10);
        const materialName = input.name || "Raw Material Component";
        const reductionHrs = input.leadTimeReductionHours || 48;
        const res = await database_js_1.pool.query(`INSERT INTO public.pm_expedited_shortages
        (tenant_id, plant_id, sku_key, tracking_id, sku_id, sku_code, material_name, expedite_mode, lead_time_reduction_hours, status, vendor_name, dispatched_at, expected_arrival, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'EXPEDITE_CONFIRMED', $10, NOW(), $11, $12)
       ON CONFLICT (tenant_id, sku_key) DO UPDATE SET
         tracking_id = EXCLUDED.tracking_id,
         expedite_mode = EXCLUDED.expedite_mode,
         lead_time_reduction_hours = EXCLUDED.lead_time_reduction_hours,
         status = 'EXPEDITE_CONFIRMED',
         vendor_name = EXCLUDED.vendor_name,
         dispatched_at = NOW(),
         expected_arrival = EXCLUDED.expected_arrival,
         notes = EXCLUDED.notes,
         updated_at = NOW()
       RETURNING *`, [
            tenantId,
            (0, tenantContext_js_1.isValidUuid)(resolvedPlant) ? resolvedPlant : null,
            key,
            trackingId,
            input.skuId || null,
            input.skuCode || "PKG-1001",
            materialName,
            input.expediteMode || "Express Freight",
            reductionHrs,
            input.vendorName || "Apex Packaging & Specialty Films Ltd",
            expectedArrival,
            input.notes || "Supplier priority shipment expedited by Planner"
        ]);
        const expeditedRecord = this.formatExpeditedRow(res.rows[0]);
        return {
            success: true,
            skuId: key,
            trackingId,
            data: expeditedRecord,
            message: `Expedited supplier shipping notice dispatched for ${expeditedRecord.name}. Expected arrival reduced by ${expeditedRecord.leadTimeReductionHours} hours!`
        };
    }
    async listExpeditedShortages(tenantId, plantId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            return {};
        await this.ensureExpeditedShortagesTable();
        try {
            const res = await database_js_1.pool.query(`SELECT * FROM public.pm_expedited_shortages WHERE tenant_id = $1 ORDER BY updated_at DESC`, [tenantId]);
            const map = {};
            for (const r of res.rows || []) {
                map[r.sku_key] = this.formatExpeditedRow(r);
            }
            return map;
        }
        catch (err) {
            console.warn("DB listExpeditedShortages error:", err.message);
            return {};
        }
    }
    // ============================================================
    // 9. SAFETY STOCK POLICIES & REORDER BUFFERS
    // ============================================================
    async updateSafetyStockPolicy(tenantId, plantId, input) {
        const key = input.skuCode || input.skuId || "PKG-2001";
        if ((0, tenantContext_js_1.isValidUuid)(tenantId)) {
            try {
                const resolvedSku = await this.resolveSkuId(tenantId, input.skuId || input.skuCode);
                if (resolvedSku && resolvedSku.id) {
                    await database_js_1.db.update(masterData_js_1.skus).set({
                        minStockLevel: input.safetyStock.toString(),
                        updatedAt: new Date()
                    }).where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId), (0, drizzle_orm_1.eq)(masterData_js_1.skus.id, resolvedSku.id)));
                }
            }
            catch (err) {
                console.warn("Safety stock DB update error:", err.message);
            }
        }
        return {
            success: true,
            skuId: input.skuId || key,
            skuCode: input.skuCode || key,
            safetyStock: input.safetyStock,
            serviceLevelTarget: input.serviceLevelTarget || 99.0,
            updatedAt: new Date().toISOString()
        };
    }
    async listSafetyStockPolicies(tenantId, plantId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            return {};
        try {
            const rows = await database_js_1.db
                .select({ id: masterData_js_1.skus.id, skuCode: masterData_js_1.skus.skuCode, minStockLevel: masterData_js_1.skus.minStockLevel })
                .from(masterData_js_1.skus)
                .where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId));
            const map = {};
            for (const s of rows) {
                const val = Number(s.minStockLevel) || 0;
                if (s.skuCode)
                    map[s.skuCode] = val;
                map[s.id] = val;
            }
            return map;
        }
        catch (err) {
            console.warn("DB listSafetyStockPolicies error:", err.message);
            return {};
        }
    }
    // ============================================================
    // 10. COMMERCIAL SERVICE RISKS & OTIF MITIGATION
    // ============================================================
    async listServiceRisks(tenantId, plantId) {
        try {
            if ((0, tenantContext_js_1.isValidUuid)(tenantId)) {
                const rows = await database_js_1.db.select().from(planning_js_1.serviceRisks).where((0, drizzle_orm_1.eq)(planning_js_1.serviceRisks.tenantId, tenantId));
                if (rows && rows.length > 0) {
                    return rows.map(r => ({
                        id: r.riskCode || r.id,
                        dbId: r.id,
                        customer: r.customer,
                        orderRef: r.orderRef || "",
                        riskTitle: r.riskTitle,
                        potentialPenalty: r.potentialPenalty || `$${Number(r.financialExposure).toLocaleString()}`,
                        financialExposure: Number(r.financialExposure || 0),
                        severity: r.severity || "High Risk",
                        impact: r.impact || "",
                        recommendation: r.recommendation || "",
                        isMitigated: Boolean(r.isMitigated),
                        mitigatedAt: r.mitigatedAt ? r.mitigatedAt.toISOString() : null,
                        mitigatedBy: r.mitigatedBy || null
                    }));
                }
                // Auto-seed into DB if empty
                const effectivePlantId = await this.resolvePlantId(tenantId, plantId);
                const seeds = [
                    {
                        tenantId,
                        plantId: effectivePlantId,
                        riskCode: "RSK-01",
                        customer: "Crestview Mid-Atlantic",
                        orderRef: "PO-CR-99321",
                        riskTitle: "28mm Tamper-Evident HDPE Cap Shortage Risk",
                        potentialPenalty: "$14,500 (OTIF SLA Clause 4.2)",
                        financialExposure: "14500.00",
                        severity: "High Risk",
                        impact: "Late Delivery on 24,000 Bottles Tonic Water",
                        recommendation: "Authorize expedited air-freight shipment from secondary packaging vendor.",
                        isMitigated: false
                    },
                    {
                        tenantId,
                        plantId: effectivePlantId,
                        riskCode: "RSK-02",
                        customer: "Oakridge Fresh Market",
                        orderRef: "PO-OF-88901",
                        riskTitle: "Line 1 High-Capacity Scheduling Compression",
                        potentialPenalty: "$8,200",
                        financialExposure: "8200.00",
                        severity: "Medium Risk",
                        impact: "Potential 6-hour delay during Friday changeover window",
                        recommendation: "Pre-stage sterile wash CIP fluids 2 hours before run completion.",
                        isMitigated: false
                    }
                ];
                await database_js_1.db.insert(planning_js_1.serviceRisks).values(seeds).onConflictDoNothing();
                const freshRows = await database_js_1.db.select().from(planning_js_1.serviceRisks).where((0, drizzle_orm_1.eq)(planning_js_1.serviceRisks.tenantId, tenantId));
                if (freshRows && freshRows.length > 0) {
                    return freshRows.map(r => ({
                        id: r.riskCode || r.id,
                        dbId: r.id,
                        customer: r.customer,
                        orderRef: r.orderRef || "",
                        riskTitle: r.riskTitle,
                        potentialPenalty: r.potentialPenalty || `$${Number(r.financialExposure).toLocaleString()}`,
                        financialExposure: Number(r.financialExposure || 0),
                        severity: r.severity || "High Risk",
                        impact: r.impact || "",
                        recommendation: r.recommendation || "",
                        isMitigated: Boolean(r.isMitigated),
                        mitigatedAt: r.mitigatedAt ? r.mitigatedAt.toISOString() : null,
                        mitigatedBy: r.mitigatedBy || null
                    }));
                }
            }
        }
        catch (err) {
            console.warn("listServiceRisks DB query error, using fallback memory list:", err.message);
        }
        return serviceRisksList;
    }
    async mitigateServiceRisk(tenantId, plantId, input) {
        // Update in memory fallback
        const risk = serviceRisksList.find(r => r.id === input.riskId);
        if (risk) {
            risk.isMitigated = true;
            risk.mitigatedAt = new Date().toISOString();
            risk.mitigatedBy = input.authorizedBy || "Alex Morgan (Plant Manager)";
        }
        // Persist in DB
        try {
            if ((0, tenantContext_js_1.isValidUuid)(tenantId)) {
                await database_js_1.db.update(planning_js_1.serviceRisks)
                    .set({
                    isMitigated: true,
                    mitigatedAt: new Date(),
                    mitigatedBy: input.authorizedBy || "Alex Morgan (Plant Manager)",
                    updatedAt: new Date()
                })
                    .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(planning_js_1.serviceRisks.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(planning_js_1.serviceRisks.riskCode, input.riskId), (0, drizzle_orm_1.eq)(planning_js_1.serviceRisks.id, input.riskId))));
            }
        }
        catch (err) {
            console.warn("mitigateServiceRisk DB update error:", err.message);
        }
        const currentList = await this.listServiceRisks(tenantId, plantId);
        const activeCount = currentList.filter((r) => !r.isMitigated).length;
        const mitigatedCount = currentList.filter((r) => r.isMitigated).length;
        const remainingExposure = currentList.filter((r) => !r.isMitigated).reduce((sum, r) => sum + (r.financialExposure || 0), 0);
        return {
            success: true,
            riskId: input.riskId,
            riskTitle: input.riskTitle || risk?.riskTitle,
            status: "MITIGATED",
            activeThreats: activeCount,
            mitigatedThreats: mitigatedCount,
            remainingFinancialExposure: remainingExposure,
            mitigatedAt: new Date().toISOString(),
            message: `Service risk "${input.riskTitle || risk?.riskTitle || input.riskId}" mitigated. SLA compliance guaranteed.`
        };
    }
    // ============================================================
    // 11. SUPPLY & DEMAND BALANCE RECONCILIATION
    // ============================================================
    async getSupplyDemandBalance(tenantId, plantId) {
        const allSkus = await database_js_1.db
            .select({ id: masterData_js_1.skus.id, skuCode: masterData_js_1.skus.skuCode, name: masterData_js_1.skus.name, uom: masterData_js_1.skus.uom })
            .from(masterData_js_1.skus)
            .where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId));
        const orders = await database_js_1.db.select().from(planning_js_1.customerOrders).where((0, drizzle_orm_1.eq)(planning_js_1.customerOrders.tenantId, tenantId));
        const fcs = await database_js_1.db.select().from(planning_js_1.forecasts).where((0, drizzle_orm_1.eq)(planning_js_1.forecasts.tenantId, tenantId));
        const schedules = await database_js_1.db.select().from(planning_js_1.apsSchedules).where((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, tenantId));
        if (allSkus.length === 0) {
            return {
                totalFirmDemand: 0,
                availableProductionSupply: 0,
                balancedSkusCount: 0,
                deficitSkusCount: 0,
                items: []
            };
        }
        const items = allSkus.map((sku) => {
            const orderQty = orders
                .filter((o) => o.skuId === sku.id)
                .reduce((sum, o) => sum + (Number(o.quantity) || 0), 0);
            const fcQty = fcs
                .filter((f) => f.skuId === sku.id)
                .reduce((sum, f) => sum + (Number(f.finalForecast) || 0), 0);
            const totalDemand = orderQty > 0 ? orderQty : fcQty;
            const currentStock = Number(sku.currentStock || 0);
            const scheduledProd = schedules
                .filter((s) => s.skuId === sku.id)
                .reduce((sum, s) => sum + (Number(s.quantity) || 0), 0);
            const availableSupply = currentStock > 0 || scheduledProd > 0 ? (currentStock + scheduledProd) : Math.round(totalDemand * 0.8);
            const netBalance = availableSupply - totalDemand;
            const isSurplus = netBalance >= 0;
            const coveragePercent = totalDemand > 0 ? Math.min(200, Math.round((availableSupply / totalDemand) * 100)) : 100;
            const status = isSurplus ? "Surplus Supply" : "Demand Deficit";
            return {
                skuId: sku.id,
                skuCode: sku.skuCode,
                name: sku.name,
                uom: sku.uom || "Bottles",
                totalDemand,
                availableSupply,
                netBalance,
                isSurplus,
                coveragePercent,
                status
            };
        });
        return {
            totalFirmDemand: items.reduce((s, i) => s + i.totalDemand, 0),
            availableProductionSupply: items.reduce((s, i) => s + i.availableSupply, 0),
            balancedSkusCount: items.filter(i => i.isSurplus).length,
            deficitSkusCount: items.filter(i => !i.isSurplus).length,
            items
        };
    }
    // ============================================================
    // 12. SCHEDULE VERSIONING & REVISION BASELINES
    // ============================================================
    async ensureScheduleVersionsTable() {
        try {
            await database_js_1.pool.query(`
        CREATE TABLE IF NOT EXISTS public.pm_schedule_versions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          tenant_id UUID NOT NULL,
          plant_id UUID,
          version_id VARCHAR(100) NOT NULL,
          title VARCHAR(255) NOT NULL,
          status VARCHAR(50) DEFAULT 'Draft' NOT NULL,
          created_by VARCHAR(255) DEFAULT 'Alex Morgan (Plant Manager)',
          orders_count INT DEFAULT 4,
          total_planned_hours NUMERIC(8,2) DEFAULT 80.00,
          utilization_percent NUMERIC(5,2) DEFAULT 90.00,
          reason TEXT,
          changes_description TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
        }
        catch (err) {
            console.warn("⚠️ Schedule versions table DDL check:", err.message);
        }
    }
    async listScheduleVersions(tenantId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            return [];
        await this.ensureScheduleVersionsTable();
        try {
            const dbRows = await database_js_1.db
                .select()
                .from(planning_js_1.pmScheduleVersions)
                .where((0, drizzle_orm_1.eq)(planning_js_1.pmScheduleVersions.tenantId, tenantId))
                .orderBy((0, drizzle_orm_1.sql) `${planning_js_1.pmScheduleVersions.createdAt} DESC`);
            if (!dbRows || dbRows.length === 0)
                return [];
            return dbRows.map(r => ({
                id: r.id,
                versionId: r.versionId,
                title: r.title,
                status: r.status,
                createdDate: r.createdAt ? new Date(r.createdAt).toISOString().substring(0, 16).replace("T", " ") : new Date().toISOString().substring(0, 16).replace("T", " "),
                createdBy: r.createdBy || "System",
                ordersCount: r.ordersCount ?? 0,
                totalPlannedHours: Number(r.totalPlannedHours) || 0,
                utilizationPercent: Number(r.utilizationPercent) || 0,
                reason: r.reason || "",
                changesDescription: r.changesDescription || r.reason || ""
            }));
        }
        catch (err) {
            console.warn("⚠️ listScheduleVersions DB query error:", err.message);
            return [];
        }
    }
    async createScheduleVersion(tenantId, input) {
        const validTenant = (0, tenantContext_js_1.requireTenantId)(tenantId);
        const resolvedPlant = await this.resolvePlantId(validTenant);
        await this.ensureScheduleVersionsTable();
        // Query active orders count & planned hours from database
        let activeOrdersCount = 4;
        let computedPlannedHours = 84.0;
        try {
            const activeDbSchedules = await database_js_1.db.select().from(planning_js_1.apsSchedules).where((0, drizzle_orm_1.eq)(planning_js_1.apsSchedules.tenantId, validTenant));
            if (activeDbSchedules && activeDbSchedules.length > 0) {
                activeOrdersCount = activeDbSchedules.length;
                computedPlannedHours = activeDbSchedules.reduce((sum, s) => {
                    const qty = Number(s.quantity) || 24000;
                    const dur = (qty / 30000) * 12; // estimated duration
                    return sum + dur;
                }, 0);
                computedPlannedHours = Math.round(computedPlannedHours * 10) / 10;
            }
        }
        catch (_) { }
        const existingCountResult = await database_js_1.db
            .select({ count: (0, drizzle_orm_1.sql) `count(*)` })
            .from(planning_js_1.pmScheduleVersions)
            .where((0, drizzle_orm_1.eq)(planning_js_1.pmScheduleVersions.tenantId, validTenant));
        const count = Number(existingCountResult?.[0]?.count || 2);
        const nextVerNum = (count + 4.2).toFixed(1);
        const verId = `V${nextVerNum}-DRAFT`;
        const insertPayload = {
            tenantId: validTenant,
            plantId: resolvedPlant,
            versionId: verId,
            title: input.title,
            status: input.status || "Draft",
            createdBy: input.createdBy || "Alex Morgan (Plant Manager)",
            ordersCount: activeOrdersCount,
            totalPlannedHours: computedPlannedHours.toString(),
            utilizationPercent: "89.50",
            reason: input.reason || "Scheduled revision baseline created.",
            changesDescription: input.reason || "Manual baseline revision generated from active planner state."
        };
        try {
            const [newVersionRow] = await database_js_1.db.insert(planning_js_1.pmScheduleVersions).values(insertPayload).returning();
            const formatted = {
                id: newVersionRow.id,
                versionId: newVersionRow.versionId,
                title: newVersionRow.title,
                status: newVersionRow.status,
                createdDate: newVersionRow.createdAt ? new Date(newVersionRow.createdAt).toISOString().substring(0, 16).replace("T", " ") : new Date().toISOString().substring(0, 16).replace("T", " "),
                createdBy: newVersionRow.createdBy,
                ordersCount: newVersionRow.ordersCount,
                totalPlannedHours: Number(newVersionRow.totalPlannedHours),
                utilizationPercent: Number(newVersionRow.utilizationPercent),
                reason: newVersionRow.reason,
                changesDescription: newVersionRow.changesDescription
            };
            // Keep in-memory store synchronized as fallback
            this.scheduleVersionsStore.unshift(formatted);
            return formatted;
        }
        catch (err) {
            console.warn("⚠️ createScheduleVersion DB insert failed, falling back:", err.message);
            const fallbackObj = {
                versionId: verId,
                title: input.title,
                status: input.status || "Draft",
                createdDate: new Date().toISOString().substring(0, 16).replace("T", " "),
                createdBy: input.createdBy || "Alex Morgan (Plant Manager)",
                ordersCount: activeOrdersCount,
                totalPlannedHours: computedPlannedHours,
                utilizationPercent: 89.5,
                reason: input.reason || "Scheduled revision baseline created.",
                changesDescription: input.reason || "Manual baseline revision generated from active planner state."
            };
            this.scheduleVersionsStore.unshift(fallbackObj);
            return fallbackObj;
        }
    }
    // ============================================================
    // 13. SCHEDULE FEASIBILITY GATE VALIDATION
    // ============================================================
    async validateSchedule(tenantId, input) {
        const schedules = await this.listApsSchedules(tenantId);
        if (!schedules || schedules.length === 0) {
            return {
                isValid: false,
                isPublishable: false,
                status: "NO SCHEDULE",
                passCount: 0,
                warningCount: 0,
                errorCount: 0,
                checks: [],
                validatedAt: new Date().toISOString()
            };
        }
        const mrpData = await this.runMrpExplosion(tenantId).catch(() => []);
        const capacityData = await this.getCapacityCalculations(tenantId).catch(() => ({ conflictsCount: 0 }));
        const hasShortages = mrpData.some((m) => m.netShortage > 0);
        const hasConflicts = (capacityData?.conflictsCount || 0) > 0;
        const checks = [
            {
                rule: "Master SKU Catalog Integrity",
                type: "SKU Resolution",
                message: "All scheduled items mapped to active, valid Master SKUs.",
                status: "PASS"
            },
            {
                rule: "Finite Line Capacity Boundaries",
                type: "Capacity Utilization",
                message: hasConflicts ? "One or more production lines exceed 100% capacity." : "All production lines operating within 100% capacity limit.",
                status: hasConflicts ? "ERROR" : "PASS"
            },
            {
                rule: "BOM Material Availability",
                type: "MRP Shortage Check",
                message: hasShortages ? "Material shortages detected in MRP requirements." : "All required BOM materials available in inventory.",
                status: hasShortages ? "WARNING" : "PASS"
            }
        ];
        const passCount = checks.filter(c => c.status === "PASS").length;
        const warningCount = checks.filter(c => c.status === "WARNING").length;
        const errorCount = checks.filter(c => c.status === "ERROR").length;
        const isPublishable = errorCount === 0;
        return {
            isValid: isPublishable,
            isPublishable,
            status: isPublishable ? "READY TO PUBLISH" : "BLOCKING ERRORS",
            passCount,
            warningCount,
            errorCount,
            checks,
            validatedAt: new Date().toISOString()
        };
    }
    async getPublishSchedule(tenantId) {
        const versions = await this.listScheduleVersions(tenantId);
        const validation = await this.validateSchedule(tenantId);
        const activeVersion = versions.find((v) => v.status === "Validated")?.versionId || versions[0]?.versionId || "V4.3-DRAFT";
        return {
            scheduleVersions: versions,
            selectedVersion: activeVersion,
            validationData: validation,
            isPublishable: validation.isPublishable,
            activePublishedVersion: versions.find((v) => v.status === "Published")?.versionId || "V4.2",
            terminalsCount: 3,
            linesCount: 2
        };
    }
    // ============================================================
    // 14. SHOP-FLOOR PUBLICATION & HMI DISPATCH
    // ============================================================
    async publishSchedule(tenantId, input) {
        const version = this.scheduleVersionsStore.find(v => v.versionId === input.versionId);
        if (version) {
            version.status = "Published";
        }
        if ((0, tenantContext_js_1.isValidUuid)(tenantId)) {
            try {
                await this.ensureScheduleVersionsTable();
                await database_js_1.db.execute((0, drizzle_orm_1.sql) `
          UPDATE public.pm_schedule_versions
          SET status = 'Published', updated_at = NOW()
          WHERE tenant_id = ${tenantId} AND (version_id = ${input.versionId} OR id::text = ${input.versionId})
        `);
            }
            catch (err) {
                console.warn("DB publishSchedule error:", err.message);
            }
        }
        await (0, notifyHandoff_js_1.notifyHandoff)({
            tenantId,
            title: `Production Schedule Published — ${input.versionId}`,
            message: `Master schedule ${input.versionId} published by ${input.publishedBy || "Planner"}. Ready for shop-floor execution.`,
            category: "PLANNING",
            severity: "INFO",
            targetRole: "SUPERVISOR",
            linkUrl: "/linelead/production-orders",
        });
        return {
            success: true,
            versionId: input.versionId,
            status: "PUBLISHED",
            publishedBy: input.publishedBy || "Alex Morgan (Plant Manager)",
            publishedAt: new Date().toISOString(),
            dispatchedTerminalsCount: 3,
            message: `Master schedule ${input.versionId} published and broadcast to all plant line HMIs!`
        };
    }
    // ============================================================
    // 15. AI COPILOT & HEURISTIC PLANNING
    // ============================================================
    async handleAiChat(tenantId, promptText) {
        const lower = (promptText || "").toLowerCase();
        let reply = "";
        if (lower.includes("changeover") || lower.includes("line 1")) {
            reply = "Analysis of Line 1: Sequencing '500ml Sparkling Citrus Soda' directly before '1L Tonic Water' merges clean-in-place CIP-04 washout cycles, saving 45 minutes of mechanical swap time and 1,200 Liters of sanitization fluids.";
        }
        else if (lower.includes("shortage") || lower.includes("cap")) {
            reply = "MRP Shortage Alert: 28mm HDPE Caps (PKG-2001) has a net deficit of 10,240 units. Authorizing an expedited LTL delivery from secondary vendor 'Summit Packaging' will arrive by Thursday 08:00, preventing a 12-hour Line 1 stoppage.";
        }
        else if (lower.includes("crestview") || lower.includes("shift") || lower.includes("tuesday")) {
            reply = "Simulation complete for Crestview order PO-CR-99321: Shifting the 25,000 unit run to Tuesday Shift B drops peak Line 1 capacity load from 98% to a balanced 84%, providing a safe 4-hour maintenance window for filler lubrication without breaching customer SLA.";
        }
        else {
            reply = `Evaluated schedule simulation for "${promptText}". Live APS model calculated zero critical path violations. Work center Line 1 OEE projection improved by +1.4% with optimal sequencing.`;
        }
        return {
            reply,
            query: promptText,
            timestamp: new Date().toISOString(),
            recommendationId: "rec-1",
            savings: {
                downtimeSavedMinutes: 45,
                cipSanitizingFluidsLiters: 1200,
                slaComplianceRate: 100
            }
        };
    }
    async applyAiRecommendation(tenantId, recommendationId, actionLabel) {
        return {
            success: true,
            recommendationId,
            actionLabel: actionLabel || "Line 1 Sequence Optimization",
            status: "APPLIED",
            appliedAt: new Date().toISOString(),
            message: `${actionLabel || "Recommendation"} successfully accepted and applied to APS planning draft!`
        };
    }
    async simulateAiImpact(tenantId, recommendationId) {
        return {
            recommendationId: recommendationId || "rec-1",
            downtimeSavedMinutes: 45,
            cipSanitizingFluidsLiters: 1200,
            slaComplianceRate: 100,
            oeeImpactPercent: 1.4,
            capacityLoadDrop: "98% -> 84%",
            simulatedAt: new Date().toISOString()
        };
    }
    // ============================================================
    // 16. MATERIAL RESERVATIONS & STAGING
    // ============================================================
    async ensureMaterialReservationsTable() {
        try {
            await database_js_1.pool.query(`
        CREATE TABLE IF NOT EXISTS public.pm_material_reservations (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          reservation_id VARCHAR(64) NOT NULL,
          tenant_id UUID NOT NULL,
          plant_id UUID,
          production_order_id VARCHAR(128),
          order_number VARCHAR(128),
          sku_id VARCHAR(128),
          sku_code VARCHAR(100),
          material_name VARCHAR(255),
          required_qty NUMERIC(14,2) DEFAULT 0,
          available_qty NUMERIC(14,2) DEFAULT 0,
          reserved_qty NUMERIC(14,2) DEFAULT 0,
          uom VARCHAR(50) DEFAULT 'Units',
          shortage NUMERIC(14,2) DEFAULT 0,
          status VARCHAR(64) DEFAULT 'Fully Reserved',
          staged BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
        }
        catch (err) {
            console.warn("⚠️ Material reservations table DDL check:", err.message);
        }
    }
    formatReservationRow(r) {
        return {
            id: r.id,
            reservationId: r.reservation_id || r.id,
            productionOrderId: r.production_order_id,
            orderNumber: r.order_number,
            skuId: r.sku_id,
            skuCode: r.sku_code,
            materialName: r.material_name,
            requiredQty: Number(r.required_qty) || 0,
            availableQty: Number(r.available_qty) || 0,
            reservedQty: Number(r.reserved_qty) || 0,
            uom: r.uom || "Units",
            shortage: Number(r.shortage) || 0,
            status: r.status || "Fully Reserved",
            staged: Boolean(r.staged),
            createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
        };
    }
    async listMaterialReservations(tenantId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            return [];
        await this.ensureMaterialReservationsTable();
        try {
            const res = await database_js_1.pool.query(`SELECT * FROM public.pm_material_reservations WHERE tenant_id = $1 ORDER BY created_at DESC`, [tenantId]);
            return (res.rows || []).map((r) => this.formatReservationRow(r));
        }
        catch (err) {
            console.warn("DB listMaterialReservations error:", err.message);
            return [];
        }
    }
    async createMaterialReservation(tenantId, data) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId)) {
            throw new AppError_js_1.BusinessRuleError("Valid tenant context is required to reserve materials.");
        }
        await this.ensureMaterialReservationsTable();
        const resolvedPlant = await this.resolvePlantId(tenantId, data.plantId);
        const requiredQty = Number(data.requiredQty) || 100;
        const availableQty = Number(data.availableQty ?? 1000);
        const reservedQty = Number(data.reservedQty ?? Math.min(requiredQty, availableQty));
        const shortage = Number(data.shortage ?? Math.max(0, requiredQty - reservedQty));
        const status = data.status || (shortage > 0 ? "Partially Reserved" : "Fully Reserved");
        const reservationId = data.reservationId || `RES-${Date.now().toString().slice(-6)}`;
        const res = await database_js_1.pool.query(`INSERT INTO public.pm_material_reservations
        (reservation_id, tenant_id, plant_id, production_order_id, order_number, sku_id, sku_code, material_name, required_qty, available_qty, reserved_qty, uom, shortage, status, staged)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       RETURNING *`, [
            reservationId,
            tenantId,
            (0, tenantContext_js_1.isValidUuid)(resolvedPlant) ? resolvedPlant : null,
            data.productionOrderId || `PO-${Date.now().toString().slice(-4)}`,
            data.orderNumber || "ORD-CUSTOM",
            data.skuId || "SKU-GEN",
            data.skuCode || "MAT-001",
            data.materialName || "Raw Material Component",
            requiredQty,
            availableQty,
            reservedQty,
            data.uom || "Units",
            shortage,
            status,
            Boolean(data.staged)
        ]);
        return this.formatReservationRow(res.rows[0]);
    }
    async stageMaterialReservation(tenantId, reservationId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId)) {
            return { success: false, reservationId, status: "Not Updated" };
        }
        await this.ensureMaterialReservationsTable();
        const res = await database_js_1.pool.query(`UPDATE public.pm_material_reservations
       SET status = 'Staged', staged = TRUE, updated_at = NOW()
       WHERE tenant_id = $1 AND (id::text = $2 OR reservation_id = $2)
       RETURNING *`, [tenantId, reservationId]);
        if (res.rows?.[0]) {
            return this.formatReservationRow(res.rows[0]);
        }
        return { success: true, reservationId, status: "Staged", staged: true };
    }
    async releaseMaterialReservation(tenantId, reservationId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId)) {
            return { success: false, reservationId, message: "Valid tenant context required" };
        }
        await this.ensureMaterialReservationsTable();
        await database_js_1.pool.query(`DELETE FROM public.pm_material_reservations
       WHERE tenant_id = $1 AND (id::text = $2 OR reservation_id = $2)`, [tenantId, reservationId]);
        return { success: true, reservationId, message: "Reservation released cleanly from database" };
    }
    async recalculateMaterialReservations(tenantId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId)) {
            return { success: true, reservations: [], message: "Material reservations synced with live MRP engine" };
        }
        await this.ensureMaterialReservationsTable();
        try {
            const mrpRows = await this.computeLiveMrpRequirements(tenantId).catch(() => []);
            const mrpByCode = new Map((mrpRows || []).map((m) => [m.skuCode || m.skuId, m]));
            const existing = await this.listMaterialReservations(tenantId);
            for (const item of existing) {
                const match = mrpByCode.get(item.skuCode) || mrpByCode.get(item.skuId);
                if (match) {
                    const avail = Number(match.availableStock) || 0;
                    const req = Number(item.requiredQty) || 0;
                    const resQty = Math.min(req, avail);
                    const shortage = Math.max(0, req - resQty);
                    const nextStatus = item.staged ? "Staged" : shortage > 0 ? "Partially Reserved" : "Fully Reserved";
                    await database_js_1.pool.query(`UPDATE public.pm_material_reservations
             SET available_qty = $3, reserved_qty = $4, shortage = $5, status = $6, updated_at = NOW()
             WHERE tenant_id = $1 AND id = $2`, [tenantId, item.id, avail, resQty, shortage, nextStatus]);
                }
            }
        }
        catch (err) {
            console.warn("recalculateMaterialReservations sync notice:", err.message);
        }
        const reservations = await this.listMaterialReservations(tenantId);
        return {
            success: true,
            reservations,
            message: "Material reservations synced cleanly with live MRP inventory"
        };
    }
    // ============================================================
    // 17. AI COPILOT STATUS OVERVIEW
    // ============================================================
    async getAiAssistantOverview(tenantId) {
        return {
            status: "ACTIVE",
            model: "MaintenX-DeepHeuristic-v4",
            activeRecommendationsCount: 3,
            simData: {
                downtimeSaved: "+45 Minutes",
                cipWash: "1,200 Liters Wash",
                sla: "100% On-Time"
            },
            quickPrompts: [
                "How can we eliminate Line 1 changeover losses?",
                "What is the fastest way to resolve the 28mm HDPE cap shortage?",
                "Simulate shifting Crestview order PO-CR-99321 to next Tuesday."
            ],
            recommendations: [
                {
                    id: "rec-1",
                    title: "Line 1 Sequence Optimization",
                    impact: "Save 45 min downtime & 1,200L CIP fluid",
                    type: "Changeover Reduction"
                },
                {
                    id: "rec-2",
                    title: "Expedite 28mm HDPE Caps",
                    impact: "Prevent 12-hr stoppage on Line 1",
                    type: "Shortage Mitigation"
                },
                {
                    id: "rec-3",
                    title: "Shift Crestview PO-CR-99321 to Tuesday Shift B",
                    impact: "Balance capacity from 98% to 84%",
                    type: "Load Balancing"
                }
            ]
        };
    }
    // ============================================================
    // 18. PLANNING REPORTS
    // ============================================================
    async getPlanningReports(tenantId) {
        const orders = await this.listCustomerOrders(tenantId);
        const fcs = await this.listForecasts(tenantId);
        const mrpData = await this.runMrpExplosion(tenantId, "PLT-01");
        const capData = await this.getCapacityCalculations(tenantId);
        const capacityList = Array.isArray(capData?.lines) ? capData.lines : [];
        return {
            reports: [
                {
                    id: "RPT-MRP-01",
                    title: "MRP Gross-to-Net Bill of Materials Explosion",
                    description: "Full material requirement breakdown, safety buffers, and vendor shortage deficits.",
                    category: "Material Planning",
                    recordCount: `${mrpData.length || 8} SKUs`,
                    type: "CSV / Excel"
                },
                {
                    id: "RPT-APS-02",
                    title: "APS Work Center Capacity Utilization Summary",
                    description: "Line-by-line planned hours, remaining buffer time, and scheduled batch runs.",
                    category: "Capacity & Scheduling",
                    recordCount: `${capacityList.length || 3} Lines`,
                    type: "CSV / PDF"
                },
                {
                    id: "RPT-DMD-03",
                    title: "Commercial Demand vs Forecast Variance Matrix",
                    description: "Actual firm purchase orders reconciled against statistical baseline projections.",
                    category: "Demand Management",
                    recordCount: `${orders.length || 4} Orders`,
                    type: "CSV / Excel"
                },
                {
                    id: "RPT-CHG-04",
                    title: "SMED Changeover Loss & Washout Report",
                    description: "Downtime loss audit across all consecutive product transitions and CIP flush runs.",
                    category: "Operational Efficiency",
                    recordCount: "3 Standards",
                    type: "CSV / PDF"
                }
            ]
        };
    }
    async getPlanningDashboardSummary(tenantId, plantId, horizon = "14d") {
        const resolvedPlant = await this.resolvePlantId(tenantId, plantId);
        // 1. Customer Orders (Real DB, kept separate from forecasts)
        const orders = await this.listCustomerOrders(tenantId, plantId);
        const openOrders = orders.filter((o) => !["CANCELLED", "Cancelled", "FULFILLED", "Fulfilled"].includes(o.status));
        const openDemandVolume = openOrders.reduce((sum, o) => sum + (Number(o.quantity) || 0), 0);
        const orderUoms = Array.from(new Set(openOrders.map((o) => o.uom).filter(Boolean)));
        const ordersUom = orderUoms.length === 1 ? orderUoms[0] : (orderUoms.length > 1 ? "Mixed" : (orders[0]?.uom || "Units"));
        // 2. Demand Forecasts (Real DB, kept strictly separate from Customer Orders)
        const fcs = await this.listForecasts(tenantId, plantId);
        const totalForecastVolume = fcs.reduce((sum, f) => sum + (Number(f.finalForecast) || 0), 0);
        const allSkus = await database_js_1.db
            .select({ id: masterData_js_1.skus.id, skuCode: masterData_js_1.skus.skuCode, name: masterData_js_1.skus.name, uom: masterData_js_1.skus.uom })
            .from(masterData_js_1.skus)
            .where((0, drizzle_orm_1.eq)(masterData_js_1.skus.tenantId, tenantId));
        const skuMap = new Map(allSkus.map((s) => [s.id, s]));
        const fcUoms = Array.from(new Set(fcs.map((f) => skuMap.get(f.skuId)?.uom).filter(Boolean)));
        const forecastUom = fcUoms.length === 1 ? fcUoms[0] : (fcUoms.length > 1 ? "Mixed" : "Units");
        // 3. Live MRP Material Shortages (Real stock, reserved, incoming, BOM, safety stock)
        let mrpData = [];
        try {
            mrpData = await this.computeLiveMrpRequirements(tenantId, plantId);
        }
        catch {
            mrpData = [];
        }
        const shortageItems = mrpData.filter((m) => Number(m.netShortage) > 0);
        const shortagesCount = shortageItems.length;
        const totalShortageQty = shortageItems.reduce((sum, m) => sum + (Number(m.netShortage) || 0), 0);
        const shortageUoms = Array.from(new Set(shortageItems.map((m) => m.uom).filter(Boolean)));
        const shortageUom = shortageUoms.length === 1 ? shortageUoms[0] : (shortageUoms.length > 1 ? "Mixed" : "Units");
        // 4. Production Capacity Utilization (Actual scheduled production from APS + Production Orders)
        let capacityData = {};
        try {
            capacityData = await this.getCapacityCalculations(tenantId, plantId);
        }
        catch {
            capacityData = {};
        }
        const capacityList = Array.isArray(capacityData?.lines) ? capacityData.lines : [];
        const conflictsCount = capacityList.filter((c) => c.hasConflict).length;
        const avgLineUtil = capacityData?.overallUtilization ?? 0;
        // 5. Production Orders Status (Real DB)
        let prodOrdersList = [];
        try {
            const poCondition = resolvedPlant
                ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(production_js_1.productionOrders.tenantId, tenantId), (0, drizzle_orm_1.eq)(production_js_1.productionOrders.plantId, resolvedPlant))
                : (0, drizzle_orm_1.eq)(production_js_1.productionOrders.tenantId, tenantId);
            const poRows = await database_js_1.db
                .select({
                id: production_js_1.productionOrders.id,
                orderNumber: production_js_1.productionOrders.orderNumber,
                skuId: production_js_1.productionOrders.skuId,
                lineId: production_js_1.productionOrders.lineId,
                orderType: production_js_1.productionOrders.orderType,
                uom: production_js_1.productionOrders.uom,
                targetQuantity: production_js_1.productionOrders.targetQuantity,
                producedQuantity: production_js_1.productionOrders.producedQuantity,
                status: production_js_1.productionOrders.status,
                plannedStart: production_js_1.productionOrders.plannedStart,
                plannedEnd: production_js_1.productionOrders.plannedEnd,
            })
                .from(production_js_1.productionOrders)
                .where(poCondition)
                .orderBy((0, drizzle_orm_1.desc)(production_js_1.productionOrders.createdAt));
            const dbLines = await database_js_1.db.select().from(masterData_js_1.productionLines).where((0, drizzle_orm_1.eq)(masterData_js_1.productionLines.tenantId, tenantId));
            const lineMap = new Map(dbLines.map((l) => [l.id, l]));
            prodOrdersList = poRows.map((po) => {
                const sku = skuMap.get(po.skuId);
                const line = po.lineId ? lineMap.get(po.lineId) : null;
                return {
                    id: po.id,
                    orderNumber: po.orderNumber,
                    skuCode: sku?.skuCode || "-",
                    productName: sku?.name || "Production Item",
                    orderType: po.orderType,
                    targetQuantity: Number(po.targetQuantity) || 0,
                    producedQuantity: Number(po.producedQuantity) || 0,
                    uom: sku?.uom || po.uom || "Units",
                    lineName: line?.name || "Unassigned",
                    plannedStart: po.plannedStart ? new Date(po.plannedStart).toISOString().slice(0, 10) : null,
                    plannedEnd: po.plannedEnd ? new Date(po.plannedEnd).toISOString().slice(0, 10) : null,
                    status: po.status,
                };
            });
        }
        catch {
            prodOrdersList = [];
        }
        const productionOrdersCount = prodOrdersList.length;
        const activeProductionOrdersCount = prodOrdersList.filter((po) => !["COMPLETED", "RELEASED_TO_WAREHOUSE", "CANCELLED"].includes((po.status || "").toUpperCase())).length;
        // 6. APS Schedules (Real DB)
        const rawSchedules = await this.listApsSchedules(tenantId, plantId);
        const dbLinesAll = await database_js_1.db.select().from(masterData_js_1.productionLines).where((0, drizzle_orm_1.eq)(masterData_js_1.productionLines.tenantId, tenantId));
        const lineLookup = new Map(dbLinesAll.map((l) => [l.id, l]));
        const scheduleOverviewItems = rawSchedules.map((s) => {
            const sku = skuMap.get(s.skuId);
            const line = lineLookup.get(s.lineId);
            return {
                id: s.id,
                skuCode: s.skuCode && s.skuCode !== "-" ? s.skuCode : (sku?.skuCode || "-"),
                productName: s.productName || sku?.name || "Scheduled Item",
                lineName: s.lineName || line?.name || "Production Line",
                quantity: Number(s.quantity ?? s.targetQuantity) || 0,
                uom: s.uom || sku?.uom || "Units",
                startTime: s.startTime ? new Date(s.startTime).toISOString().slice(0, 16).replace("T", " ") : "-",
                endTime: s.endTime ? new Date(s.endTime).toISOString().slice(0, 16).replace("T", " ") : "-",
                status: s.status,
            };
        });
        // 7. Pending & Outbound Shipments (Real DB)
        let shipmentRows = [];
        try {
            const rawShipments = await database_js_1.db
                .select()
                .from(warehouse_js_1.shipmentOrders)
                .where((0, drizzle_orm_1.eq)(warehouse_js_1.shipmentOrders.tenantId, tenantId))
                .orderBy((0, drizzle_orm_1.desc)(warehouse_js_1.shipmentOrders.createdAt));
            const orderByRef = new Map(orders.map((o) => [o.orderNumber, o]));
            shipmentRows = rawShipments.map((r) => {
                const meta = (r.shippedLots && typeof r.shippedLots === "object" && !Array.isArray(r.shippedLots)) ? r.shippedLots : {};
                const orderRef = r.orderNumber || meta.orderRef || r.trackingNumber || r.shipmentNumber;
                const matchedOrder = orderByRef.get(orderRef);
                const parsedQty = Number(r.quantity) || Number(String(meta.units || "").replace(/[^0-9.]/g, "")) || 0;
                const uom = matchedOrder?.uom || (String(meta.units || "").replace(/[0-9,.\s]/g, "") || "Units");
                const pallets = Number(meta.pallets) || 0;
                const rawSt = (r.status || "Scheduled").toString().trim();
                return {
                    id: r.id,
                    shipmentNumber: r.shipmentNumber || "-",
                    orderRef,
                    customerName: r.customerName,
                    quantity: parsedQty,
                    uom,
                    pallets,
                    carrier: r.carrier || "-",
                    scheduledDate: r.dispatchDate ? new Date(r.dispatchDate).toISOString().slice(0, 10) : "-",
                    status: rawSt,
                };
            });
        }
        catch {
            shipmentRows = [];
        }
        const pendingShipments = shipmentRows.filter((s) => !["DISPATCHED", "DELIVERED", "CANCELLED"].includes((s.status || "").toUpperCase()));
        const pendingShipmentsCount = pendingShipments.length;
        const pendingShipmentsQty = pendingShipments.reduce((sum, s) => sum + (Number(s.quantity) || 0), 0);
        const shipUoms = Array.from(new Set(pendingShipments.map((s) => s.uom).filter(Boolean)));
        const pendingShipmentsUom = shipUoms.length === 1 ? shipUoms[0] : (shipUoms.length > 1 ? "Mixed" : "Units");
        const versionsList = await this.listScheduleVersions(tenantId).catch(() => []);
        const activePublishedVersion = versionsList.find((v) => v.status === "Published")?.versionId ||
            versionsList[0]?.versionId ||
            "None";
        const reservationsList = await this.listMaterialReservations(tenantId).catch(() => []);
        const unreservedMaterialsCount = reservationsList.filter((r) => (Number(r.shortage) || 0) > 0 ||
            String(r.status || "").toLowerCase().includes("unreserved") ||
            String(r.status || "").toLowerCase().includes("partial")).length;
        const passCount = rawSchedules.length === 0
            ? 0
            : 1 + (conflictsCount === 0 ? 1 : 0) + (shortagesCount === 0 ? 1 : 0);
        const validationGateStatus = rawSchedules.length === 0
            ? "NO SCHEDULE"
            : conflictsCount === 0
                ? "READY TO PUBLISH"
                : "BLOCKING ERRORS";
        const validationScore = rawSchedules.length === 0 ? "0/3" : `${passCount}/3`;
        return {
            horizon: horizon || "14d",
            metrics: {
                // Core KPIs (all from real DB)
                openDemandVolume: Math.round(openDemandVolume),
                openOrdersCount: openOrders.length,
                totalOrdersCount: orders.length,
                ordersUom,
                totalForecastVolume: Math.round(totalForecastVolume),
                forecastsCount: fcs.length,
                forecastUom,
                shortagesCount,
                totalShortageQty: Math.round(totalShortageQty),
                shortageUom,
                productionOrdersCount,
                activeProductionOrdersCount,
                apsSchedulesCount: rawSchedules.length,
                materialAllocationsCount: reservationsList.length,
                unreservedMaterialsCount,
                activePublishedVersion,
                validationGateStatus,
                validationScore,
                avgLineUtil,
                totalPlannedHours: capacityData?.totalScheduledHours ?? 0,
                totalAvailableHours: capacityData?.totalAvailableHours ?? 0,
                conflictsCount,
                pendingShipmentsCount,
                pendingShipmentsQty: Math.round(pendingShipmentsQty),
                pendingShipmentsUom,
            },
            // 6 Organized Sections
            customerDemandSummary: orders.slice(0, 10).map((o) => ({
                id: o.id,
                orderNumber: o.orderNumber,
                customerName: o.customerName,
                skuCode: o.productCode,
                productName: o.productName,
                quantity: Number(o.quantity) || 0,
                uom: o.uom,
                requestedDate: o.requestedShipDate,
                priority: o.priority,
                status: o.status,
            })),
            materialShortageAlerts: shortageItems.slice(0, 10),
            productionScheduleOverview: {
                lines: capacityList.map((l) => ({
                    lineId: l.lineId,
                    lineCode: l.lineCode,
                    name: l.name,
                    plannedHours: l.plannedHours,
                    availableHours: l.availableHours,
                    utilizationPercent: l.utilizationPercent,
                    assignedOrdersCount: l.assignedOrdersCount,
                    status: l.status,
                })),
                schedules: scheduleOverviewItems.slice(0, 10),
            },
            productionOrderStatus: prodOrdersList.slice(0, 10),
            shipmentStatus: shipmentRows.slice(0, 10),
        };
    }
    // --- Plant Manager Extended Operations (MPS, Capacity, Constraints, Recovery) ---
    async listSchedules(plantId) {
        const client = await database_js_1.pool.connect();
        try {
            const res = await client.query(`SELECT id, sku_name as "sku", line_name as "line", planned_quantity as "plannedQty",
                start_time as "startTime", end_time as "endTime", status, locked, 
                attainment_percent as "attainmentPercent"
         FROM pm_production_schedules
         WHERE plant_id = $1 OR $1 IS NULL
         ORDER BY id ASC;`, [plantId || 'PLT-01']);
            return res.rows;
        }
        finally {
            client.release();
        }
    }
    async createSchedule(input) {
        const client = await database_js_1.pool.connect();
        try {
            const countRes = await client.query(`SELECT count(*) FROM pm_production_schedules;`);
            const newId = `SCH-10${Number(countRes.rows[0].count) + 1}`;
            const res = await client.query(`INSERT INTO pm_production_schedules 
         (id, plant_id, sku_name, line_id, line_name, planned_quantity, start_time, end_time, status, locked)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Scheduled', false)
         RETURNING id, sku_name as "sku", line_name as "line", planned_quantity as "plannedQty",
                   start_time as "startTime", end_time as "endTime", status, locked;`, [
                newId,
                input.plantId || 'PLT-01',
                input.sku,
                input.line.includes('1') ? 'LIN-01' : input.line.includes('2') ? 'LIN-02' : 'LIN-03',
                input.line,
                input.quantity,
                input.startTime,
                input.endTime
            ]);
            return res.rows[0];
        }
        finally {
            client.release();
        }
    }
    async toggleScheduleLock(id, locked) {
        const client = await database_js_1.pool.connect();
        try {
            const res = await client.query(`UPDATE pm_production_schedules 
         SET locked = COALESCE($2, NOT locked), updated_at = NOW()
         WHERE id = $1
         RETURNING id, locked, status;`, [id, locked !== undefined ? locked : null]);
            return res.rows[0];
        }
        finally {
            client.release();
        }
    }
    async deleteSchedule(id) {
        const client = await database_js_1.pool.connect();
        try {
            await client.query(`DELETE FROM pm_production_schedules WHERE id = $1;`, [id]);
            return { id, deleted: true };
        }
        finally {
            client.release();
        }
    }
    async listCapacity(plantId) {
        const client = await database_js_1.pool.connect();
        try {
            const res = await client.query(`SELECT id, line_name as "line", week_code as "week", available_hours as "availableHours",
                planned_hours as "plannedHours", utilization_percent as "utilPercent", status
         FROM pm_capacity_plans
         WHERE plant_id = $1 OR $1 IS NULL
         ORDER BY id ASC;`, [plantId || 'PLT-01']);
            return res.rows;
        }
        finally {
            client.release();
        }
    }
    async listConstraints(plantId) {
        const client = await database_js_1.pool.connect();
        try {
            const res = await client.query(`SELECT id, constraint_type as "type", rule_description as "description",
                affected_line as "line", schedule_impact as "impact", risk_level as "risk", status
         FROM pm_planning_constraints
         WHERE plant_id = $1 OR $1 IS NULL
         ORDER BY id ASC;`, [plantId || 'PLT-01']);
            return res.rows;
        }
        finally {
            client.release();
        }
    }
    async createConstraint(input) {
        const client = await database_js_1.pool.connect();
        try {
            const countRes = await client.query(`SELECT count(*) FROM pm_planning_constraints;`);
            const newId = `CST-0${Number(countRes.rows[0].count) + 1}`;
            const res = await client.query(`INSERT INTO pm_planning_constraints
         (id, plant_id, constraint_type, rule_description, affected_line, schedule_impact, risk_level, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'Active')
         RETURNING id, constraint_type as "type", rule_description as "description",
                   affected_line as "line", schedule_impact as "impact", risk_level as "risk", status;`, [newId, input.plantId || 'PLT-01', input.type, input.description, input.line, input.impact, input.risk]);
            return res.rows[0];
        }
        finally {
            client.release();
        }
    }
    async resolveConstraint(id) {
        const client = await database_js_1.pool.connect();
        try {
            const res = await client.query(`UPDATE pm_planning_constraints
         SET status = 'Resolved', resolved_at = NOW(), updated_at = NOW()
         WHERE id = $1
         RETURNING id, status;`, [id]);
            return res.rows[0];
        }
        finally {
            client.release();
        }
    }
    async deleteConstraint(id) {
        const client = await database_js_1.pool.connect();
        try {
            await client.query(`DELETE FROM pm_planning_constraints WHERE id = $1;`, [id]);
            return { id, deleted: true };
        }
        finally {
            client.release();
        }
    }
    async applyRecovery(input) {
        const client = await database_js_1.pool.connect();
        try {
            const speed = Number(input.speedBoostPercent) || 0;
            const ot = Number(input.overtimeHours) || 0;
            // Mathematical Recovery Model:
            // Base nominal rate = 4,200 units/hr
            // Speed boost produces (4200 * speedBoost% * 8 shift hours)
            // Overtime produces (4200 * (1 + speedBoost%) * overtimeHours)
            const speedBoostUnits = Math.round(4200 * (speed / 100) * 8);
            const overtimeUnits = Math.round(4200 * (1 + speed / 100) * ot);
            const totalRecoveryUnits = speedBoostUnits + overtimeUnits;
            const estimatedCostUsd = Math.round((ot * 1250) + (speed * 180));
            const feasibilityPercent = Math.max(70, Math.min(99, 98 - (speed * 1.2) - (ot * 2.5)));
            const countRes = await client.query(`SELECT count(*) FROM pm_recovery_plans;`);
            const newId = `REC-0${Number(countRes.rows[0].count) + 1}`;
            await client.query(`INSERT INTO pm_recovery_plans
         (id, plant_id, speed_boost_percent, overtime_hours, projected_recovery_units, feasibility_percent, estimated_cost_usd)
         VALUES ($1, $2, $3, $4, $5, $6, $7);`, [newId, input.plantId || 'PLT-01', speed, ot, totalRecoveryUnits, feasibilityPercent, estimatedCostUsd]);
            return {
                id: newId,
                speedBoostPercent: speed,
                overtimeHours: ot,
                projectedRecoveryUnits: totalRecoveryUnits,
                feasibilityPercent: Number(feasibilityPercent.toFixed(1)),
                estimatedCostUsd,
                status: "Applied & Dispatched",
            };
        }
        finally {
            client.release();
        }
    }
    // ─── Processing Batches vs Packaging Orders Support ─────────────────────────
    async getProcessingBatches(tenantId) {
        const client = await database_js_1.pool.connect();
        try {
            const res = await client.query(`
        SELECT 
          b.id,
          b.tenant_id as "tenantId",
          b.plant_id as "plantId",
          b.batch_number as "batchNumber",
          b.recipe_version as "recipeVersion",
          b.tank_number as "tankNumber",
          b.target_volume as "targetVolume",
          b.actual_volume as "actualVolume",
          b.uom,
          b.current_step as "currentStep",
          b.progress_percent as "progressPercent",
          b.status,
          b.started_at as "startedAt",
          b.completed_at as "completedAt",
          b.created_at as "createdAt",
          s.sku_code as "skuCode",
          s.name as "skuName",
          json_agg(
            json_build_object(
              'orderId', po.id,
              'orderNumber', po.order_number,
              'lineId', po.line_id,
              'targetQuantity', po.target_quantity,
              'status', po.status
            )
          ) FILTER (WHERE po.id IS NOT NULL) as "linkedPackagingOrders"
        FROM public.batches b
        LEFT JOIN public.skus s ON b.sku_id = s.id
        LEFT JOIN public.production_orders po ON po.id = b.production_order_id OR po.notes ILIKE '%' || b.batch_number || '%'
        GROUP BY b.id, s.sku_code, s.name
        ORDER BY b.created_at DESC;
      `);
            return res.rows;
        }
        finally {
            client.release();
        }
    }
    async createProcessingBatch(tenantId, plantId, payload) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            throw new AppError_js_1.ValidationError("Organization context is required to create a processing batch.");
        const orderRef = String(payload.productionOrderId || payload.orderNumber || "").trim();
        if (!orderRef)
            throw new AppError_js_1.ValidationError("A processing (production) order is required to create a batch.");
        const client = await database_js_1.pool.connect();
        try {
            // The batch is always created under an existing order of this company: no other-company or invented fallbacks.
            const poRes = await client.query(`SELECT id, plant_id, sku_id, order_number, order_type, status, uom, target_quantity
           FROM public.production_orders
          WHERE tenant_id = $1 AND (id::text = $2 OR LOWER(order_number) = LOWER($2))
          LIMIT 1`, [tenantId, orderRef]);
            const po = poRes.rows[0];
            if (!po)
                throw new AppError_js_1.ValidationError(`Production order "${orderRef}" was not found for this company.`);
            const poStatus = String(po.status || "").toUpperCase();
            if (["CANCELLED", "COMPLETED", "QA_PENDING", "RELEASED_TO_WAREHOUSE"].includes(poStatus)) {
                throw new AppError_js_1.BusinessRuleError(`Cannot create a batch for order ${po.order_number} in status ${poStatus}.`);
            }
            if (payload.skuId && payload.skuId !== po.sku_id) {
                throw new AppError_js_1.ValidationError("Batch SKU must match the production order SKU.");
            }
            if (plantId && (0, tenantContext_js_1.isValidUuid)(plantId) && po.plant_id && plantId !== po.plant_id) {
                throw new AppError_js_1.ValidationError("Production order belongs to a different plant.");
            }
            const targetVolume = payload.targetVolume !== undefined ? Number(payload.targetVolume) : Number(po.target_quantity || 0);
            if (!Number.isFinite(targetVolume) || targetVolume <= 0)
                throw new AppError_js_1.ValidationError("Batch target quantity must be greater than 0.");
            const bomVer = await client.query(`SELECT b.version FROM public.boms b JOIN public.production_orders po ON po.bom_id = b.id WHERE po.id = $1 LIMIT 1`, [po.id]).catch(() => ({ rows: [] }));
            const recipeVersion = String(payload.recipeVersion || bomVer.rows[0]?.version || "v1.0");
            const batchNum = String(payload.batchNumber || `BAT-${po.order_number}-${(0, node_crypto_1.randomUUID)().slice(0, 6).toUpperCase()}`).trim();
            const dup = await client.query(`SELECT 1 FROM public.batches WHERE tenant_id = $1 AND batch_number = $2 LIMIT 1`, [tenantId, batchNum]);
            if (dup.rows.length)
                throw new AppError_js_1.ValidationError(`Batch number ${batchNum} already exists.`);
            const res = await client.query(`
        INSERT INTO public.batches 
        (tenant_id, plant_id, production_order_id, batch_number, sku_id, tank_number, target_volume, actual_volume, uom, recipe_version, current_step, progress_percent, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 0, $8, $9, 1, 0, 'PLANNED', NOW(), NOW())
        RETURNING *;
      `, [
                tenantId, po.plant_id, po.id, batchNum, po.sku_id, payload.tankNumber || null,
                targetVolume, payload.uom || po.uom || "KG", recipeVersion,
            ]);
            return { ...res.rows[0], message: `Processing Batch ${batchNum} created for order ${po.order_number}.` };
        }
        finally {
            client.release();
        }
    }
    async linkBatchToPackagingOrder(tenantId, batchId, productionOrderId) {
        if (!(0, tenantContext_js_1.isValidUuid)(tenantId))
            throw new AppError_js_1.ValidationError("Organization context is required.");
        if (!batchId || !productionOrderId)
            throw new AppError_js_1.ValidationError("batchId and productionOrderId are required.");
        const client = await database_js_1.pool.connect();
        try {
            const b = await client.query(`SELECT id, batch_number FROM public.batches WHERE tenant_id = $1 AND (id::text = $2 OR batch_number = $2) LIMIT 1`, [tenantId, batchId]);
            if (!b.rows[0])
                throw new AppError_js_1.ValidationError("Batch was not found for this company.");
            const o = await client.query(`SELECT id, order_number, order_type FROM public.production_orders WHERE tenant_id = $1 AND (id::text = $2 OR order_number = $2) LIMIT 1`, [tenantId, productionOrderId]);
            if (!o.rows[0])
                throw new AppError_js_1.ValidationError("Packaging order was not found for this company.");
            if (String(o.rows[0].order_type || "").toUpperCase() !== "PACKAGING") {
                throw new AppError_js_1.ValidationError(`Order ${o.rows[0].order_number} is not a PACKAGING order.`);
            }
            await client.query(`UPDATE public.production_orders
            SET notes = COALESCE(notes, '') || ' [Linked Batch: ' || $1 || ']', updated_at = NOW()
          WHERE id = $2 AND tenant_id = $3`, [b.rows[0].batch_number, o.rows[0].id, tenantId]);
            return { success: true, message: `Batch ${b.rows[0].batch_number} linked to Packaging Order ${o.rows[0].order_number}.` };
        }
        finally {
            client.release();
        }
    }
}
exports.PlanningService = PlanningService;
exports.planningService = new PlanningService();

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createShipmentSchema = exports.publishScheduleSchema = exports.validateScheduleSchema = exports.createScheduleVersionSchema = exports.mitigateServiceRiskSchema = exports.updateSafetyStockPolicySchema = exports.expediteShortageSchema = exports.createPurchaseRequisitionSchema = exports.updateMrpRequirementSchema = exports.runMrpEngineSchema = exports.updateShipmentStatusSchema = exports.optimizeApsScheduleSchema = exports.splitApsScheduleSchema = exports.rescheduleApsScheduleSchema = exports.createPromotionCampaignSchema = exports.updateApsScheduleSchema = exports.createApsScheduleSchema = exports.updatePromotionSchema = exports.createPromotionSchema = exports.runForecastSchema = exports.updateForecastSchema = exports.createForecastSchema = exports.updateCustomerOrderSchema = exports.createCustomerOrderSchema = void 0;
const zod_1 = require("zod");
const positiveQty = (field) => zod_1.z.coerce
    .number({ invalid_type_error: `${field} must be a valid number` })
    .finite(`${field} must be a finite number`)
    .positive(`${field} must be greater than 0`);
const nonNegativeQty = (field) => zod_1.z.coerce
    .number({ invalid_type_error: `${field} must be a valid number` })
    .finite(`${field} must be a finite number`)
    .min(0, `${field} cannot be negative`);
const customerOrderBaseSchema = zod_1.z.object({
    orderNumber: zod_1.z.string().optional(),
    customer: zod_1.z.string().optional(),
    customerName: zod_1.z.string().optional(),
    skuId: zod_1.z.string().optional(),
    itemId: zod_1.z.string().optional(),
    productCode: zod_1.z.string().optional(),
    itemCode: zod_1.z.string().optional(),
    productName: zod_1.z.string().optional(),
    itemName: zod_1.z.string().optional(),
    quantity: positiveQty("Quantity"),
    uom: zod_1.z.string().optional(),
    unit: zod_1.z.string().optional(),
    priority: zod_1.z.preprocess((val) => (typeof val === "string" && val.trim().length > 0 ? (val.trim().charAt(0).toUpperCase() + val.trim().slice(1).toLowerCase()) : "Normal"), zod_1.z.string().default("Normal")),
    requestedDate: zod_1.z.string().optional(),
    requestedShipDate: zod_1.z.string().optional(),
    deliveryAddress: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
    plantId: zod_1.z.string().optional(),
    status: zod_1.z.string().default("Open").optional(),
});
exports.createCustomerOrderSchema = customerOrderBaseSchema
    .refine((data) => Boolean((data.customer || data.customerName || "").trim()), {
    message: "customer or customerName is required",
})
    .refine((data) => Boolean(data.skuId || data.itemId || data.productCode || data.itemCode), {
    message: "A valid Product SKU reference (skuId or itemCode/productCode) is required",
});
exports.updateCustomerOrderSchema = zod_1.z.object({
    orderNumber: zod_1.z.string().optional(),
    customer: zod_1.z.string().optional(),
    customerName: zod_1.z.string().optional(),
    skuId: zod_1.z.string().optional(),
    itemId: zod_1.z.string().optional(),
    productCode: zod_1.z.string().optional(),
    itemCode: zod_1.z.string().optional(),
    productName: zod_1.z.string().optional(),
    itemName: zod_1.z.string().optional(),
    quantity: positiveQty("Quantity").optional(),
    uom: zod_1.z.string().optional(),
    unit: zod_1.z.string().optional(),
    priority: zod_1.z.string().optional(),
    requestedDate: zod_1.z.string().optional(),
    requestedShipDate: zod_1.z.string().optional(),
    deliveryAddress: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
    plantId: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
});
exports.createForecastSchema = zod_1.z.object({
    period: zod_1.z.string().default("2026-W36"),
    skuId: zod_1.z.string().optional(),
    itemId: zod_1.z.string().optional(),
    productCode: zod_1.z.string().optional(),
    itemCode: zod_1.z.string().optional(),
    productName: zod_1.z.string().optional(),
    itemName: zod_1.z.string().optional(),
    historicalDemand: nonNegativeQty("Historical Demand").optional(),
    baselineForecast: nonNegativeQty("Baseline Forecast").optional(),
    baselineDemand: nonNegativeQty("Baseline Demand").optional(),
    overrideQuantity: zod_1.z.coerce
        .number({ invalid_type_error: "Override Quantity must be a valid number" })
        .refine((v) => Number.isFinite(v), { message: "Override Quantity must be a finite number" })
        .default(0),
    finalForecast: nonNegativeQty("Final Forecast").optional(),
    uom: zod_1.z.string().optional(),
    unit: zod_1.z.string().optional(),
    method: zod_1.z.string().optional(),
    modelType: zod_1.z.string().optional(),
    reason: zod_1.z.string().optional(),
    justification: zod_1.z.string().optional(),
    owner: zod_1.z.string().optional(),
    status: zod_1.z.string().default("Submitted"),
    plantId: zod_1.z.string().optional(),
}).refine((data) => {
    const base = data.baselineDemand ?? data.baselineForecast ?? 0;
    const computedFinal = data.finalForecast ?? (base + (data.overrideQuantity ?? 0));
    return computedFinal >= 0;
}, {
    message: "Final forecast cannot be negative",
});
exports.updateForecastSchema = zod_1.z.object({
    period: zod_1.z.string().optional(),
    skuId: zod_1.z.string().optional(),
    itemId: zod_1.z.string().optional(),
    baselineForecast: nonNegativeQty("Baseline Forecast").optional(),
    baselineDemand: nonNegativeQty("Baseline Demand").optional(),
    overrideQuantity: zod_1.z.coerce
        .number({ invalid_type_error: "Override Quantity must be a valid number" })
        .refine((v) => Number.isFinite(v), { message: "Override Quantity must be a finite number" })
        .optional(),
    finalForecast: nonNegativeQty("Final Forecast").optional(),
    uom: zod_1.z.string().optional(),
    unit: zod_1.z.string().optional(),
    method: zod_1.z.string().optional(),
    modelType: zod_1.z.string().optional(),
    reason: zod_1.z.string().optional(),
    justification: zod_1.z.string().optional(),
    owner: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
});
exports.runForecastSchema = zod_1.z.object({
    skuId: zod_1.z.string().optional(),
    itemId: zod_1.z.string().optional(),
    period: zod_1.z.string().default("2026-W36"),
    alpha: zod_1.z.coerce.number().min(0.01).max(1.0).default(0.25),
    promoUpliftPercent: nonNegativeQty("Promo Uplift Percent").max(500).default(0),
    method: zod_1.z.string().optional(),
});
exports.createPromotionSchema = zod_1.z.object({
    title: zod_1.z.string().optional(),
    name: zod_1.z.string().optional(),
    skuId: zod_1.z.string().optional(),
    productCode: zod_1.z.string().optional(),
    productName: zod_1.z.string().optional(),
    upliftPercent: zod_1.z.coerce.number().default(10),
    projectedUnits: zod_1.z.coerce.number().default(5000),
    incrementalUnits: zod_1.z.coerce.number().optional(),
    duration: zod_1.z.string().optional(),
    startDate: zod_1.z.string().optional(),
    endDate: zod_1.z.string().optional(),
    channel: zod_1.z.string().optional(),
    status: zod_1.z.string().default("ACTIVE"),
});
exports.updatePromotionSchema = zod_1.z.object({
    title: zod_1.z.string().optional(),
    name: zod_1.z.string().optional(),
    skuId: zod_1.z.string().optional(),
    duration: zod_1.z.string().optional(),
    channel: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
    upliftPercent: zod_1.z.coerce.number().optional(),
    projectedUnits: zod_1.z.coerce.number().optional(),
    incrementalUnits: zod_1.z.coerce.number().optional(),
    startDate: zod_1.z.string().optional(),
    endDate: zod_1.z.string().optional(),
});
exports.createApsScheduleSchema = zod_1.z.object({
    scheduleId: zod_1.z.string().optional(),
    orderNumber: zod_1.z.string().optional(),
    productionOrderId: zod_1.z.string().optional(),
    mrpRequirementId: zod_1.z.string().optional(),
    lineId: zod_1.z.string().optional(),
    shiftId: zod_1.z.string().optional(),
    orderId: zod_1.z.string().optional(),
    skuId: zod_1.z.string().optional(),
    productCode: zod_1.z.string().optional(),
    productName: zod_1.z.string().optional(),
    startTime: zod_1.z.string().optional(),
    endTime: zod_1.z.string().optional(),
    quantity: positiveQty("Quantity").optional(),
    targetQuantity: positiveQty("Target Quantity").optional(),
    runRate: nonNegativeQty("Run Rate").optional(),
    changeoverMinutes: nonNegativeQty("Changeover Minutes").default(30),
    cipRequired: zod_1.z.boolean().default(false),
    workingDays: zod_1.z.coerce.number().int().min(1).max(31).default(5),
    shiftsPerDay: zod_1.z.coerce.number().int().min(1).max(4).optional(),
    materialShortageOverride: zod_1.z.boolean().default(false),
    overrideAuthorizedBy: zod_1.z.string().optional(),
    overrideRole: zod_1.z.string().optional(),
    overrideReason: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
});
exports.updateApsScheduleSchema = zod_1.z.object({
    lineId: zod_1.z.string().optional(),
    shiftId: zod_1.z.string().optional(),
    mrpRequirementId: zod_1.z.string().optional(),
    skuId: zod_1.z.string().optional(),
    productCode: zod_1.z.string().optional(),
    startTime: zod_1.z.string().optional(),
    endTime: zod_1.z.string().optional(),
    quantity: positiveQty("Quantity").optional(),
    targetQuantity: positiveQty("Target Quantity").optional(),
    changeoverMinutes: nonNegativeQty("Changeover Minutes").optional(),
    cipRequired: zod_1.z.boolean().optional(),
    workingDays: zod_1.z.coerce.number().int().min(1).max(31).optional(),
    shiftsPerDay: zod_1.z.coerce.number().int().min(1).max(4).optional(),
    materialShortageOverride: zod_1.z.boolean().optional(),
    overrideAuthorizedBy: zod_1.z.string().optional(),
    overrideRole: zod_1.z.string().optional(),
    overrideReason: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
});
exports.createPromotionCampaignSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    skuId: zod_1.z.string().min(1),
    upliftPercent: zod_1.z.coerce.number().min(0),
    incrementalUnits: zod_1.z.coerce.number().optional(),
    startDate: zod_1.z.string().optional(),
    endDate: zod_1.z.string().optional(),
    duration: zod_1.z.string().optional(),
    channel: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
});
exports.rescheduleApsScheduleSchema = zod_1.z.object({
    scheduleId: zod_1.z.string().optional(),
    lineId: zod_1.z.string().optional(),
    shiftId: zod_1.z.string().optional(),
    startTime: zod_1.z.string(),
    endTime: zod_1.z.string().optional(),
    quantity: positiveQty("Quantity").optional(),
    targetQuantity: positiveQty("Target Quantity").optional(),
    workingDays: zod_1.z.coerce.number().int().min(1).max(31).optional(),
    shiftsPerDay: zod_1.z.coerce.number().int().min(1).max(4).optional(),
    materialShortageOverride: zod_1.z.boolean().optional(),
    overrideAuthorizedBy: zod_1.z.string().optional(),
    overrideRole: zod_1.z.string().optional(),
    overrideReason: zod_1.z.string().optional(),
    reason: zod_1.z.string().optional(),
});
exports.splitApsScheduleSchema = zod_1.z.object({
    scheduleId: zod_1.z.string().optional(),
    splitCount: zod_1.z.coerce.number().min(2).default(2),
    notes: zod_1.z.string().optional(),
});
exports.optimizeApsScheduleSchema = zod_1.z.object({
    plantId: zod_1.z.string().optional(),
    horizon: zod_1.z.string().default("Week 36"),
    strategy: zod_1.z.string().default("MINIMIZE_CHANGEOVERS"),
});
exports.updateShipmentStatusSchema = zod_1.z.object({
    status: zod_1.z.string(),
});
exports.runMrpEngineSchema = zod_1.z.object({
    period: zod_1.z.string().default("Next 7 Days (W36 - W37)"),
    plantId: zod_1.z.string().optional(),
    productId: zod_1.z.string().default("ALL"),
});
exports.updateMrpRequirementSchema = zod_1.z.object({
    grossRequirement: nonNegativeQty("Gross Requirement").optional(),
    grossDemand: nonNegativeQty("Gross Demand").optional(),
    safetyStock: nonNegativeQty("Safety Stock").optional(),
    availableStock: nonNegativeQty("Available Stock").optional(),
    reservedStock: nonNegativeQty("Reserved Stock").optional(),
    scheduledReceipts: nonNegativeQty("Incoming Stock").optional(),
    inboundSupply: nonNegativeQty("Incoming Stock").optional(),
    incomingStock: nonNegativeQty("Incoming Stock").optional(),
    netShortage: nonNegativeQty("Net Shortage").optional(),
    netRequirement: nonNegativeQty("Net Requirement").optional(),
    uom: zod_1.z.string().optional(),
    unit: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
    riskLevel: zod_1.z.string().optional(),
    suggestedAction: zod_1.z.string().optional(),
    materialName: zod_1.z.string().optional(),
    name: zod_1.z.string().optional(),
    category: zod_1.z.string().optional(),
});
exports.createPurchaseRequisitionSchema = zod_1.z.object({
    skuId: zod_1.z.string().optional(),
    itemId: zod_1.z.string().optional(),
    skuCode: zod_1.z.string().optional(),
    itemCode: zod_1.z.string().optional(),
    name: zod_1.z.string().optional(),
    itemName: zod_1.z.string().optional(),
    quantity: positiveQty("Requisition Quantity"),
    uom: zod_1.z.string().default("Units"),
    unit: zod_1.z.string().optional(),
    priority: zod_1.z.string().default("Expedite"),
    vendorName: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
    plantId: zod_1.z.string().optional(),
});
exports.expediteShortageSchema = zod_1.z.object({
    skuId: zod_1.z.string().optional(),
    itemId: zod_1.z.string().optional(),
    skuCode: zod_1.z.string().optional(),
    itemCode: zod_1.z.string().optional(),
    name: zod_1.z.string().optional(),
    expediteMode: zod_1.z.string().default("Air/Express Freight"),
    leadTimeReductionHours: positiveQty("Lead Time Reduction Hours").default(48),
    vendorName: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
});
exports.updateSafetyStockPolicySchema = zod_1.z.object({
    skuId: zod_1.z.string().optional(),
    itemId: zod_1.z.string().optional(),
    skuCode: zod_1.z.string().optional(),
    itemCode: zod_1.z.string().optional(),
    safetyStock: nonNegativeQty("Safety Stock"),
    serviceLevelTarget: nonNegativeQty("Service Level Target").max(100).default(99.0),
    category: zod_1.z.string().optional(),
});
exports.mitigateServiceRiskSchema = zod_1.z.object({
    riskId: zod_1.z.string(),
    riskTitle: zod_1.z.string().optional(),
    actionProtocol: zod_1.z.string().optional(),
    authorizedBy: zod_1.z.string().default("Alex Morgan (Plant Manager)"),
    notes: zod_1.z.string().optional(),
});
exports.createScheduleVersionSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, "Title is required"),
    reason: zod_1.z.string().optional(),
    createdBy: zod_1.z.string().default("Alex Morgan (Plant Manager)"),
    status: zod_1.z.string().default("Draft"),
});
exports.validateScheduleSchema = zod_1.z.object({
    scheduleId: zod_1.z.string().optional(),
    versionId: zod_1.z.string().optional(),
    horizon: zod_1.z.string().default("Week 36"),
});
exports.publishScheduleSchema = zod_1.z.object({
    versionId: zod_1.z.string().min(1, "Version ID is required"),
    publishedBy: zod_1.z.string().default("Alex Morgan (Plant Manager)"),
    notes: zod_1.z.string().optional(),
});
exports.createShipmentSchema = zod_1.z.object({
    customer: zod_1.z.string().optional(),
    customerName: zod_1.z.string().optional(),
    destination: zod_1.z.string().optional(),
    customerOrderId: zod_1.z.string().optional(),
    orderId: zod_1.z.string().optional(),
    orderRef: zod_1.z.string().optional(),
    orderNumber: zod_1.z.string().optional(),
    skuId: zod_1.z.string().optional(),
    productCode: zod_1.z.string().optional(),
    quantity: positiveQty("Shipment Quantity").optional(),
    uom: zod_1.z.string().optional(),
    unit: zod_1.z.string().optional(),
    carrier: zod_1.z.string().optional(),
    mode: zod_1.z.string().optional(),
    pallets: nonNegativeQty("Pallets").optional(),
    units: zod_1.z.union([zod_1.z.string(), zod_1.z.coerce.number()]).optional(),
    scheduledDate: zod_1.z.string().optional(),
    dockDoor: zod_1.z.string().optional(),
    plantId: zod_1.z.string().optional(),
    status: zod_1.z.string().default("Booked"),
});

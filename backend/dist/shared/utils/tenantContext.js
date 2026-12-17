"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireTenantPlantId = void 0;
exports.resolvePlantId = resolvePlantId;
exports.requireTenantId = requireTenantId;
exports.isValidUuid = isValidUuid;
exports.requirePlantRef = requirePlantRef;
const AppError_js_1 = require("../errors/AppError.js");
const database_js_1 = require("../../config/database.js");
const tenants_js_1 = require("../../db/schema/tenants.js");
const drizzle_orm_1 = require("drizzle-orm");
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/**
 * Resolve the plant for a request strictly inside the caller's organization.
 * A provided plant must belong to the tenant; otherwise the tenant's first plant is used.
 * There is no cross-company or hard-coded fallback: a tenant without plants gets a clear error.
 */
async function resolvePlantId(tenantId, providedPlantId) {
    const tid = requireTenantId(tenantId);
    if (providedPlantId && UUID_REGEX.test(providedPlantId)) {
        const [owned] = await database_js_1.db.select({ id: tenants_js_1.plants.id }).from(tenants_js_1.plants)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(tenants_js_1.plants.id, providedPlantId), (0, drizzle_orm_1.eq)(tenants_js_1.plants.tenantId, tid))).limit(1);
        if (!owned)
            throw new AppError_js_1.ValidationError("Selected plant does not belong to your organization.");
        return owned.id;
    }
    const [plant] = await database_js_1.db.select({ id: tenants_js_1.plants.id }).from(tenants_js_1.plants).where((0, drizzle_orm_1.eq)(tenants_js_1.plants.tenantId, tid)).orderBy((0, drizzle_orm_1.asc)(tenants_js_1.plants.createdAt)).limit(1);
    if (!plant)
        throw new AppError_js_1.ValidationError("No plant is configured for this organization. Create a plant in Company Admin first.");
    return plant.id;
}
exports.requireTenantPlantId = resolvePlantId;
function requireTenantId(tenantId) {
    if (!tenantId || !UUID_REGEX.test(tenantId))
        throw new AppError_js_1.ValidationError("Organization context is required.");
    return tenantId;
}
function isValidUuid(val) {
    return typeof val === "string" && UUID_REGEX.test(val);
}
/** Throws instead of substituting a hard-coded demo plant when a tenant has no plant. */
function requirePlantRef(plantId) {
    if (!plantId || !UUID_REGEX.test(plantId)) {
        throw new AppError_js_1.ValidationError("No plant is configured for this organization. Create a plant in Company Admin first.");
    }
    return plantId;
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
const database_js_1 = require("../config/database.js");
const index_js_1 = require("../db/schema/index.js");
const drizzle_orm_1 = require("drizzle-orm");
const AppError_js_1 = require("../shared/errors/AppError.js");
/**
 * Establish request identity exclusively from a verified JWT and the matching
 * active user record. Tenant headers may confirm the claim but can never
 * establish identity or switch a user into another tenant.
 */
async function authenticate(request, _reply) {
    try {
        await request.jwtVerify();
    }
    catch {
        throw new AppError_js_1.UnauthorizedError("A valid authentication token is required", "UNAUTHORIZED");
    }
    const claims = request.user;
    if (!claims)
        throw new AppError_js_1.UnauthorizedError("A valid authentication token is required", "UNAUTHORIZED");
    const userId = claims?.userId || claims?.sub;
    const tenantId = claims?.tenantId;
    if (typeof userId !== "string" || typeof tenantId !== "string") {
        throw new AppError_js_1.UnauthorizedError("Authentication token is missing required identity claims", "INVALID_TOKEN");
    }
    const headerTenantId = request.headers["x-tenant-id"]?.trim();
    if (headerTenantId && headerTenantId !== tenantId) {
        throw new AppError_js_1.UnauthorizedError("Requested tenant does not match the authenticated tenant", "TENANT_MISMATCH");
    }
    const [identity] = await database_js_1.db
        .select({
        id: index_js_1.users.id,
        tenantId: index_js_1.users.tenantId,
        plantId: index_js_1.users.plantId,
        roleId: index_js_1.users.roleId,
        isMasterAdmin: index_js_1.users.isMasterAdmin,
        status: index_js_1.users.status,
    })
        .from(index_js_1.users)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.users.id, userId), (0, drizzle_orm_1.eq)(index_js_1.users.tenantId, tenantId)))
        .limit(1);
    if (!identity || identity.status !== "ACTIVE") {
        throw new AppError_js_1.UnauthorizedError("Authenticated account is unavailable", "INVALID_IDENTITY");
    }
    const assignedRoles = await database_js_1.db
        .select({ id: index_js_1.roles.id, tenantId: index_js_1.roles.tenantId, code: index_js_1.roles.code, isSystem: index_js_1.roles.isSystem })
        .from(index_js_1.roles)
        .innerJoin(index_js_1.userRoles, (0, drizzle_orm_1.eq)(index_js_1.userRoles.roleId, index_js_1.roles.id))
        .where((0, drizzle_orm_1.eq)(index_js_1.userRoles.userId, identity.id));
    const directRoles = identity.roleId
        ? await database_js_1.db
            .select({ id: index_js_1.roles.id, tenantId: index_js_1.roles.tenantId, code: index_js_1.roles.code, isSystem: index_js_1.roles.isSystem })
            .from(index_js_1.roles)
            .where((0, drizzle_orm_1.eq)(index_js_1.roles.id, identity.roleId))
            .limit(1)
        : [];
    const candidateRoles = [...directRoles, ...assignedRoles];
    const primaryRole = candidateRoles.find((r) => r.tenantId === tenantId) ||
        candidateRoles.find((r) => r.tenantId === null || r.isSystem) ||
        candidateRoles[0];
    if (primaryRole && !primaryRole.isSystem && primaryRole.tenantId && primaryRole.tenantId !== tenantId) {
        throw new AppError_js_1.UnauthorizedError("Assigned role is outside the authenticated organization", "ROLE_TENANT_MISMATCH");
    }
    const [tenant] = await database_js_1.db.select({ id: index_js_1.tenants.id, status: index_js_1.tenants.status }).from(index_js_1.tenants).where((0, drizzle_orm_1.eq)(index_js_1.tenants.id, tenantId)).limit(1);
    if (!tenant || tenant.status !== "ACTIVE") {
        throw new AppError_js_1.UnauthorizedError("Authenticated organization is unavailable", "TENANT_INACTIVE");
    }
    const plantId = claims.plantId || identity.plantId;
    if (plantId) {
        const [plant] = await database_js_1.db
            .select({ id: index_js_1.plants.id })
            .from(index_js_1.plants)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.plants.id, plantId), (0, drizzle_orm_1.eq)(index_js_1.plants.tenantId, tenantId)))
            .limit(1);
        if (!plant)
            throw new AppError_js_1.UnauthorizedError("Authenticated plant is outside the user's organization", "PLANT_MISMATCH");
    }
    // The signed role and permission claims are retained for compatibility with
    // existing authorization flows. Privileged master access is sourced from
    // the current database user record, not caller supplied headers.
    claims.id = identity.id;
    claims.userId = identity.id;
    claims.tenantId = identity.tenantId;
    claims.plantId = plantId;
    claims.roleId = primaryRole?.id;
    claims.role = identity.isMasterAdmin ? "master_admin" : (primaryRole?.code || "");
    claims.isMasterAdmin = identity.isMasterAdmin;
}

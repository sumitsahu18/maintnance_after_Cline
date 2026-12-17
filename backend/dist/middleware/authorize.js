"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = authorize;
exports.authorizeRoles = authorizeRoles;
exports.authorizeMasterAdmin = authorizeMasterAdmin;
const AppError_js_1 = require("../shared/errors/AppError.js");
const database_js_1 = require("../config/database.js");
const index_js_1 = require("../db/schema/index.js");
const drizzle_orm_1 = require("drizzle-orm");
function authorize(requiredPermission) {
    return async (request, _reply) => {
        const user = request.user;
        if (!user) {
            throw new AppError_js_1.UnauthorizedError("User context not found");
        }
        // These roles are refreshed from the active database identity by authenticate.
        if (user.isMasterAdmin === true ||
            user.role === "admin" ||
            user.role === "company_admin" ||
            user.role === "super_admin" ||
            user.role === "system_admin") {
            return;
        }
        const required = Array.isArray(requiredPermission) ? requiredPermission : [requiredPermission];
        const roleId = user.roleId;
        if (!roleId || !user.tenantId) {
            throw new AppError_js_1.ForbiddenError("Access denied: no validated role or organization is assigned");
        }
        // Resolve permissions from the current role assignment on every request.
        // JWT permission claims can outlive a role change and are not authoritative.
        const dbRolePerms = await database_js_1.db
            .select({
            code: index_js_1.permissions.code,
            module: index_js_1.permissions.module,
            action: index_js_1.permissions.action,
        })
            .from(index_js_1.rolePermissions)
            .innerJoin(index_js_1.permissions, (0, drizzle_orm_1.eq)(index_js_1.rolePermissions.permissionId, index_js_1.permissions.id))
            .innerJoin(index_js_1.roles, (0, drizzle_orm_1.eq)(index_js_1.rolePermissions.roleId, index_js_1.roles.id))
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.roles.id, roleId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(index_js_1.roles.tenantId, user.tenantId), (0, drizzle_orm_1.isNull)(index_js_1.roles.tenantId), (0, drizzle_orm_1.eq)(index_js_1.roles.isSystem, true))));
        const activeCodes = new Set(dbRolePerms.flatMap((rp) => [
            rp.code.toLowerCase(),
            `${rp.module.toLowerCase().replace(/[^a-z0-9]/g, "_")}.${rp.action.toLowerCase()}`,
            `${rp.module.toLowerCase()}:::${rp.action.toLowerCase()}`,
        ]));
        const hasDbPermission = required.some((req) => {
            const reqLower = req.toLowerCase();
            return activeCodes.has(reqLower) || activeCodes.has("*");
        });
        if (hasDbPermission)
            return;
        throw new AppError_js_1.ForbiddenError(`Access denied: Missing required permission [${required.join(" | ")}]`);
    };
}
function authorizeRoles(allowedRoles) {
    return async (request, reply) => {
        const user = request.user;
        if (!user)
            throw new AppError_js_1.UnauthorizedError("User context not found");
        if (allowedRoles.includes("master_admin") && user.isMasterAdmin === true)
            return;
        if (user.role !== "master_admin" && allowedRoles.includes(user.role)) {
            return;
        }
        throw new AppError_js_1.ForbiddenError(`Access denied for role [${user.role}]. Required: [${allowedRoles.join(", ")}]`);
    };
}
function authorizeMasterAdmin() {
    return async (request, _reply) => {
        const user = request.user;
        if (!user)
            throw new AppError_js_1.UnauthorizedError("User context not found");
        if (user.isMasterAdmin !== true) {
            throw new AppError_js_1.ForbiddenError("Access denied: explicit Master Admin authorization is required");
        }
    };
}

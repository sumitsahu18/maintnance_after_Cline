"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_js_1 = require("../../config/database.js");
const index_js_1 = require("../../db/schema/index.js");
const drizzle_orm_1 = require("drizzle-orm");
const AppError_js_1 = require("../../shared/errors/AppError.js");
const roleNormalizer_js_1 = require("../../shared/utils/roleNormalizer.js");
class AuthService {
    async validateUserCredentials(input) {
        const emailClean = input.email.toLowerCase().trim();
        const [user] = await database_js_1.db.select().from(index_js_1.users).where((0, drizzle_orm_1.eq)(index_js_1.users.email, emailClean)).limit(1);
        if (!user) {
            throw new AppError_js_1.UnauthorizedError("No corporate account was found with this email address. Please check your username.", "USER_NOT_FOUND");
        }
        if (user.status === "SUSPENDED") {
            throw new AppError_js_1.UnauthorizedError("Your account has been suspended by the administrator. Please contact your system administrator.", "ACCOUNT_SUSPENDED");
        }
        if (user.status !== "ACTIVE") {
            throw new AppError_js_1.UnauthorizedError("Your account has been deactivated. Please contact your system administrator.", "ACCOUNT_DEACTIVATED");
        }
        const rawPass = input.password;
        const trimmedPass = (input.password || "").trim();
        let isValidPassword = await bcryptjs_1.default.compare(rawPass, user.passwordHash);
        if (!isValidPassword && trimmedPass !== rawPass) {
            isValidPassword = await bcryptjs_1.default.compare(trimmedPass, user.passwordHash);
        }
        if (!isValidPassword) {
            throw new AppError_js_1.UnauthorizedError("The security password entered is incorrect. Please check and try again.", "INCORRECT_PASSWORD");
        }
        // Get user's active tenant
        const [tenant] = await database_js_1.db.select().from(index_js_1.tenants).where((0, drizzle_orm_1.eq)(index_js_1.tenants.id, user.tenantId)).limit(1);
        if (!tenant) {
            throw new AppError_js_1.UnauthorizedError("Your organization account is unavailable.", "TENANT_INACTIVE");
        }
        if (tenant) {
            if (tenant.status === "SUSPENDED") {
                throw new AppError_js_1.UnauthorizedError("Your organization account has been suspended. Please contact system administration.", "TENANT_SUSPENDED");
            }
            if (tenant.status !== "ACTIVE") {
                throw new AppError_js_1.UnauthorizedError("Your organization account is currently inactive. Please contact system administration.", "TENANT_INACTIVE");
            }
        }
        // Get user's roles (support tenant-owned, global, and shared built-in system roles)
        const userRoleRecords = await database_js_1.db.select().from(index_js_1.userRoles).where((0, drizzle_orm_1.eq)(index_js_1.userRoles.userId, user.id));
        let primaryRole = "";
        let roleName = "Unassigned";
        let roleId = user.roleId || undefined;
        let rolePlantId = user.plantId || undefined;
        const candidateRoleIds = Array.from(new Set([
            ...userRoleRecords.map((ur) => ur.roleId),
            ...(roleId ? [roleId] : []),
        ].filter(Boolean)));
        if (candidateRoleIds.length > 0) {
            const matchedRoles = await database_js_1.db
                .select()
                .from(index_js_1.roles)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.inArray)(index_js_1.roles.id, candidateRoleIds), (0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(index_js_1.roles.tenantId, user.tenantId), (0, drizzle_orm_1.isNull)(index_js_1.roles.tenantId), (0, drizzle_orm_1.eq)(index_js_1.roles.isSystem, true))));
            const rolePriority = (r) => {
                if (r.tenantId === user.tenantId)
                    return 3;
                if (r.tenantId === null && r.isSystem)
                    return 2;
                if (r.isSystem)
                    return 1;
                return 0;
            };
            matchedRoles.sort((a, b) => rolePriority(b) - rolePriority(a));
            let roleRecord = matchedRoles[0];
            // Prefer tenant's own copy if a built-in system role was forked for this tenant
            if (roleRecord && roleRecord.isSystem && roleRecord.tenantId !== user.tenantId) {
                const [tenantOwnedRole] = await database_js_1.db
                    .select()
                    .from(index_js_1.roles)
                    .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.roles.tenantId, user.tenantId), (0, drizzle_orm_1.eq)(index_js_1.roles.code, roleRecord.code)))
                    .limit(1);
                if (tenantOwnedRole) {
                    roleRecord = tenantOwnedRole;
                }
            }
            if (roleRecord) {
                primaryRole = roleRecord.code;
                roleName = (0, roleNormalizer_js_1.normalizeRoleDisplayName)(roleRecord.code, roleRecord.name);
                roleId = roleRecord.id;
            }
            const matchingUserRole = userRoleRecords.find((ur) => ur.roleId === roleRecord?.id) || userRoleRecords[0];
            if (!rolePlantId && matchingUserRole?.plantId) {
                rolePlantId = matchingUserRole.plantId;
            }
        }
        if (user.isMasterAdmin) {
            primaryRole = "master_admin";
            roleName = "Master Admin";
        }
        if (!primaryRole) {
            throw new AppError_js_1.UnauthorizedError("This account has no assigned role. Contact your organization administrator.", "ROLE_NOT_ASSIGNED");
        }
        // Record login timestamp in PostgreSQL
        await database_js_1.db
            .update(index_js_1.users)
            .set({ lastLoginAt: new Date(), updatedAt: new Date() })
            .where((0, drizzle_orm_1.eq)(index_js_1.users.id, user.id))
            .catch(() => { });
        // Query active permissions for role from PostgreSQL
        let userPermissions = [];
        if (user.isMasterAdmin ||
            primaryRole === "master_admin" ||
            primaryRole === "admin" ||
            primaryRole === "company_admin" ||
            primaryRole === "system_admin") {
            userPermissions = ["*"];
        }
        else {
            try {
                const permsQuery = await database_js_1.db
                    .select({
                    code: index_js_1.permissions.code,
                    module: index_js_1.permissions.module,
                    action: index_js_1.permissions.action,
                })
                    .from(index_js_1.rolePermissions)
                    .innerJoin(index_js_1.permissions, (0, drizzle_orm_1.eq)(index_js_1.rolePermissions.permissionId, index_js_1.permissions.id))
                    .innerJoin(index_js_1.roles, (0, drizzle_orm_1.eq)(index_js_1.rolePermissions.roleId, index_js_1.roles.id))
                    .where((0, drizzle_orm_1.and)(roleId ? (0, drizzle_orm_1.eq)(index_js_1.roles.id, roleId) : (0, drizzle_orm_1.eq)(index_js_1.roles.code, primaryRole), (0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(index_js_1.roles.tenantId, user.tenantId), (0, drizzle_orm_1.isNull)(index_js_1.roles.tenantId), (0, drizzle_orm_1.eq)(index_js_1.roles.isSystem, true))));
                userPermissions = permsQuery.map((p) => p.code);
            }
            catch (e) {
                console.warn("Error fetching user role permissions:", e.message);
            }
        }
        // Get default plant
        const [defaultPlant] = await database_js_1.db.select().from(index_js_1.plants).where((0, drizzle_orm_1.eq)(index_js_1.plants.tenantId, user.tenantId)).limit(1);
        // Get active tenant plan and modules
        let activePlan = tenant?.plan || "Plant Pilot";
        let activeSubscription = null;
        let tenantModulesMap = {
            plan: false,
            produce: true,
            verify: false,
            maintain: false,
            move: false,
            people: false,
            improve: false,
            intelligence: false,
        };
        if (tenant) {
            const [sub] = await database_js_1.db.select().from(index_js_1.subscriptions).where((0, drizzle_orm_1.eq)(index_js_1.subscriptions.tenantId, tenant.id)).limit(1);
            activeSubscription = sub || null;
            if (sub?.planName) {
                activePlan = sub.planName;
            }
            const planKey = activePlan.toLowerCase().trim();
            const CANONICAL_PLAN_MODULES = {
                "plant pilot": ["produce"],
                "plant-pilot": ["produce"],
                "trial": ["produce"],
                "starter": ["produce", "verify"],
                "individual modules": ["produce", "verify"],
                "individual-modules": ["produce", "verify"],
                "bundles": ["plan", "produce", "verify", "maintain", "move"],
                "advanced": ["plan", "produce", "verify", "maintain", "move"],
                "maintenx os complete": ["plan", "produce", "verify", "maintain", "move", "people", "improve", "intelligence"],
                "maintenx-complete": ["plan", "produce", "verify", "maintain", "move", "people", "improve", "intelligence"],
                "enterprise": ["plan", "produce", "verify", "maintain", "move", "people", "improve", "intelligence"],
                "custom": ["produce"],
                "custom ": ["produce"],
            };
            const allowed = CANONICAL_PLAN_MODULES[planKey] || (tenant.plan?.toUpperCase() === "ENTERPRISE" ? ["plan", "produce", "verify", "maintain", "move", "people", "improve", "intelligence"] : ["produce"]);
            tenantModulesMap = {
                plan: allowed.includes("plan"),
                produce: allowed.includes("produce"),
                verify: allowed.includes("verify"),
                maintain: allowed.includes("maintain"),
                move: allowed.includes("move"),
                people: allowed.includes("people"),
                improve: allowed.includes("improve"),
                intelligence: allowed.includes("intelligence"),
            };
            try {
                const explicitMods = await database_js_1.db.select().from(index_js_1.tenantModules).where((0, drizzle_orm_1.eq)(index_js_1.tenantModules.tenantId, tenant.id));
                for (const m of explicitMods) {
                    tenantModulesMap[m.moduleKey] = m.isEnabled;
                }
            }
            catch (e) {
                console.warn("Could not fetch tenantModules during login:", e.message);
            }
        }
        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
                tenantId: user.tenantId,
                plantId: input.plantId || rolePlantId || defaultPlant?.id,
                departmentId: user.departmentId || undefined,
                department: user.department || undefined,
                role: primaryRole,
                roleId,
                roleName,
                permissions: userPermissions,
                isMasterAdmin: user.isMasterAdmin,
                avatarUrl: user.avatarUrl,
            },
            tenant: tenant ? {
                id: tenant.id,
                name: tenant.name,
                slug: tenant.slug,
                plan: activePlan,
                createdAt: tenant.createdAt,
                hasSubscription: Boolean(activeSubscription && activeSubscription.status === "ACTIVE" && new Date(activeSubscription.currentPeriodEnd) > new Date()),
                subscriptionExpiryDate: activeSubscription?.currentPeriodEnd || null,
                subscriptionStatus: activeSubscription?.status || "TRIAL",
                subscription: activeSubscription ? {
                    id: activeSubscription.id,
                    status: activeSubscription.status,
                    planName: activeSubscription.planName,
                    billingCycle: activeSubscription.billingCycle,
                    currentPeriodStart: activeSubscription.currentPeriodStart,
                    currentPeriodEnd: activeSubscription.currentPeriodEnd,
                    createdAt: activeSubscription.createdAt,
                } : null,
                modules: tenantModulesMap,
            } : null,
        };
    }
    /**
     * Lets the signed-in user set (or change) their own 21 CFR Part 11 e-signature PIN.
     * Provisioning stores a random PIN nobody knows, so without this no user could ever sign.
     */
    async setDigitalSignaturePin(userId, tenantId, currentPassword, pin) {
        if (!/^\d{4,8}$/.test(String(pin || ""))) {
            throw new AppError_js_1.UnauthorizedError("Signature PIN must be 4 to 8 digits.", "INVALID_PIN_FORMAT");
        }
        const [user] = await database_js_1.db.select().from(index_js_1.users).where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.users.id, userId), (0, drizzle_orm_1.eq)(index_js_1.users.tenantId, tenantId))).limit(1);
        if (!user)
            throw new AppError_js_1.NotFoundError("User");
        const passwordOk = user.passwordHash ? await bcryptjs_1.default.compare(String(currentPassword || ""), user.passwordHash) : false;
        if (!passwordOk)
            throw new AppError_js_1.UnauthorizedError("Current password is incorrect.", "INVALID_PASSWORD");
        const pinHash = await bcryptjs_1.default.hash(String(pin), 10);
        await database_js_1.db.update(index_js_1.users).set({ digitalSignaturePinHash: pinHash, updatedAt: new Date() }).where((0, drizzle_orm_1.eq)(index_js_1.users.id, userId));
    }
    async verifyDigitalSignaturePin(userId, pin) {
        const [user] = await database_js_1.db.select().from(index_js_1.users).where((0, drizzle_orm_1.eq)(index_js_1.users.id, userId)).limit(1);
        if (!user || !user.digitalSignaturePinHash)
            return false;
        return await bcryptjs_1.default.compare(pin, user.digitalSignaturePinHash);
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();

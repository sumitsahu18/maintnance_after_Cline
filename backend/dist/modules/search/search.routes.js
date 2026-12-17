"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchRoutes = searchRoutes;
const drizzle_orm_1 = require("drizzle-orm");
const responseFormatter_js_1 = require("../../shared/utils/responseFormatter.js");
const authenticate_js_1 = require("../../middleware/authenticate.js");
const index_js_1 = require("../../db/index.js");
async function searchRoutes(fastify) {
    fastify.addHook("preHandler", authenticate_js_1.authenticate);
    fastify.get("/", {
        schema: {
            tags: ["Global Search"],
            summary: "Universal Manufacturing Search",
            querystring: {
                type: "object",
                properties: {
                    q: { type: "string" },
                },
            },
        },
    }, async (request, reply) => {
        const q = (request.query.q || "").trim();
        const tenantId = request.user?.tenantId;
        if (!tenantId) {
            return reply.send((0, responseFormatter_js_1.formatSuccess)([]));
        }
        const like = q ? `%${q}%` : null;
        const [batchRows, orderRows, lotRows, skuRows, assetRows, woRows] = await Promise.all([
            index_js_1.db.select().from(index_js_1.batches)
                .where(like ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.batches.tenantId, tenantId), (0, drizzle_orm_1.ilike)(index_js_1.batches.batchNumber, like)) : (0, drizzle_orm_1.eq)(index_js_1.batches.tenantId, tenantId))
                .orderBy((0, drizzle_orm_1.desc)(index_js_1.batches.createdAt)).limit(4).catch(() => []),
            index_js_1.db.select().from(index_js_1.productionOrders)
                .where(like ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.productionOrders.tenantId, tenantId), (0, drizzle_orm_1.ilike)(index_js_1.productionOrders.orderNumber, like)) : (0, drizzle_orm_1.eq)(index_js_1.productionOrders.tenantId, tenantId))
                .orderBy((0, drizzle_orm_1.desc)(index_js_1.productionOrders.createdAt)).limit(4).catch(() => []),
            index_js_1.db.select().from(index_js_1.inventoryLots)
                .where(like ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.inventoryLots.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(index_js_1.inventoryLots.lotNumber, like), (0, drizzle_orm_1.ilike)(index_js_1.inventoryLots.supplierLotNumber, like), (0, drizzle_orm_1.ilike)(index_js_1.inventoryLots.supplierName, like))) : (0, drizzle_orm_1.eq)(index_js_1.inventoryLots.tenantId, tenantId))
                .orderBy((0, drizzle_orm_1.desc)(index_js_1.inventoryLots.createdAt)).limit(4).catch(() => []),
            index_js_1.db.select().from(index_js_1.skus)
                .where(like ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.skus.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(index_js_1.skus.skuCode, like), (0, drizzle_orm_1.ilike)(index_js_1.skus.name, like))) : (0, drizzle_orm_1.eq)(index_js_1.skus.tenantId, tenantId))
                .limit(4).catch(() => []),
            index_js_1.db.select().from(index_js_1.assets)
                .where(like ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.assets.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(index_js_1.assets.assetCode, like), (0, drizzle_orm_1.ilike)(index_js_1.assets.name, like))) : (0, drizzle_orm_1.eq)(index_js_1.assets.tenantId, tenantId))
                .limit(4).catch(() => []),
            index_js_1.db.select().from(index_js_1.workOrders)
                .where(like ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(index_js_1.workOrders.tenantId, tenantId), (0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(index_js_1.workOrders.woNumber, like), (0, drizzle_orm_1.ilike)(index_js_1.workOrders.title, like))) : (0, drizzle_orm_1.eq)(index_js_1.workOrders.tenantId, tenantId))
                .orderBy((0, drizzle_orm_1.desc)(index_js_1.workOrders.createdAt)).limit(4).catch(() => []),
        ]);
        const results = [
            ...lotRows.map((l) => ({
                type: "360° Traceability Lot",
                code: l.lotNumber,
                title: `${l.lotNumber} — ${l.supplierName || l.lotType || "Inventory Lot"}`,
                subtitle: `${l.lotType || "LOT"} • Status: ${l.status || "—"}`,
                route: "/warehouse/traceability",
            })),
            ...batchRows.map((b) => ({
                type: "Production Batch (eBR)",
                code: b.batchNumber,
                title: `${b.batchNumber} — ${b.recipeVersion || "Batch"}`,
                subtitle: `Status: ${b.status || "—"} • Volume: ${b.targetVolume ?? 0} ${b.uom || ""}`,
                route: "/production/batches",
            })),
            ...orderRows.map((o) => ({
                type: "Production Order",
                code: o.orderNumber,
                title: `${o.orderNumber} — ${o.orderType || "PRODUCTION"}`,
                subtitle: `Target: ${o.targetQuantity ?? 0} ${o.uom || ""} • Status: ${o.status || "—"}`,
                route: "/production/orders",
            })),
            ...skuRows.map((s) => ({
                type: "SKU / Product",
                code: s.skuCode,
                title: `${s.skuCode} — ${s.name}`,
                subtitle: `${s.category || "SKU"} • UOM: ${s.uom || "—"}`,
                route: "/master-data/skus",
            })),
            ...assetRows.map((a) => ({
                type: "Asset / Machine",
                code: a.assetCode || a.assetId || a.id,
                title: `${a.assetCode || a.assetId || "ASSET"} — ${a.name}`,
                subtitle: `Status: ${a.status || "ACTIVE"}`,
                route: `/assets/360?id=${encodeURIComponent(a.assetCode || a.id)}`,
            })),
            ...woRows.map((w) => ({
                type: "Work Order",
                code: w.woNumber,
                title: `${w.woNumber} — ${w.title}`,
                subtitle: `Status: ${w.status || "OPEN"} • Priority: ${w.priority || "MEDIUM"}`,
                route: `/work-orders/open?view=${encodeURIComponent(w.woNumber || w.id)}`,
            })),
        ];
        return reply.send((0, responseFormatter_js_1.formatSuccess)(q ? results : results.slice(0, 8)));
    });
}

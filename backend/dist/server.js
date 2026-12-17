"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_js_1 = require("./app.js");
const env_js_1 = require("./config/env.js");
const database_js_1 = require("./config/database.js");
const migrate_core_auth_js_1 = require("./db/migrate-core-auth.js");
const migrate_integrations_js_1 = require("./migrate-integrations.js");
const migrate_quality_sanitation_js_1 = require("./db/migrate-quality-sanitation.js");
const migrate_quality_checks_js_1 = require("./db/migrate-quality-checks.js");
const migrate_quality_events_js_1 = require("./db/migrate-quality-events.js");
const migrate_batch_quality_js_1 = require("./db/migrate-batch-quality.js");
const migrate_qa_release_js_1 = require("./db/migrate-qa-release.js");
const migrate_qa_disposition_js_1 = require("./db/migrate-qa-disposition.js");
const migrate_qa_governance_js_1 = require("./db/migrate-qa-governance.js");
const migrate_maintenance_js_1 = require("./db/migrate-maintenance.js");
const migrate_production_orders_js_1 = require("./db/migrate-production-orders.js");
const migrate_task34_ccp_evaluation_js_1 = require("./db/migrate-task34-ccp-evaluation.js");
const migrate_delivery_audit_js_1 = require("./db/migrate-delivery-audit.js");
async function start() {
    const app = await (0, app_js_1.buildApp)();
    // Check database connection
    await (0, database_js_1.checkDatabaseConnection)();
    // Run startup schema verifications quietly (keep warnings/errors visible)
    const { runMasterDataMigration } = await import("./db/migrate-master-execution.js");
    const { runPlanningMigration } = await import("./db/migrate-warehouse-planning.js");
    const startupMigrations = [
        ["Core Auth", migrate_core_auth_js_1.runCoreAuthMigration],
        ["Master Data", runMasterDataMigration],
        ["Planning", runPlanningMigration],
        ["Production Orders", migrate_production_orders_js_1.runProductionOrdersMigration],
        ["Maintenance", migrate_maintenance_js_1.runMaintenanceMigration],
        ["Integrations", migrate_integrations_js_1.migrateIntegrations],
        ["Quality & Sanitation", migrate_quality_sanitation_js_1.runQualitySanitationMigration],
        ["Quality Checks", migrate_quality_checks_js_1.runQualityChecksMigration],
        ["Task 34", migrate_task34_ccp_evaluation_js_1.runTask34Migration],
        ["Quality Events", migrate_quality_events_js_1.runQualityEventsMigration],
        ["Batch Quality", migrate_batch_quality_js_1.runBatchQualityMigration],
        ["QA Release", migrate_qa_release_js_1.runQaReleaseMigration],
        ["QA Disposition", migrate_qa_disposition_js_1.runQaDispositionMigration],
        ["QA Governance", migrate_qa_governance_js_1.runQaGovernanceMigration],
        ["Delivery Audit Alignment", migrate_delivery_audit_js_1.runDeliveryAuditMigration],
    ];
    const originalConsoleLog = console.log;
    let migrationWarnings = 0;
    console.log = () => { };
    try {
        for (const [label, migrateFn] of startupMigrations) {
            try {
                await migrateFn();
            }
            catch (err) {
                migrationWarnings += 1;
                console.warn(`⚠️ ${label} auto-migration check warning:`, err.message);
            }
        }
    }
    finally {
        console.log = originalConsoleLog;
    }
    console.log(migrationWarnings === 0
        ? "✅ Database connected & schema verified."
        : `⚠️ Database connected with ${migrationWarnings} schema warning(s).`);
    // Ensure Warehouse, Procurement, Lot Traceability & Inventory DB tables are verified
    try {
        const { runWarehouseMigration } = await import("./db/migrate-warehouse-planning.js");
        await runWarehouseMigration();
    }
    catch (err) {
        console.warn("⚠️ Warehouse auto-migration check warning:", err.message);
    }
    // Ensure Production Execution, CI, Plant Manager & Remaining Module DB tables are verified
    try {
        const { runExecutionAndModulesMigration } = await import("./db/migrate-master-execution.js");
        await runExecutionAndModulesMigration();
    }
    catch (err) {
        console.warn("⚠️ Execution & Modules auto-migration check warning:", err.message);
    }
    try {
        const address = await app.listen({
            port: env_js_1.env.PORT,
            host: env_js_1.env.HOST,
        });
        console.log(`
  🚀 ==========================================================
  🏭 MAINTENX OS — MANUFACTURING OPERATIONS BACKEND ACTIVE
  📡 Server listening on: ${address}
  📚 OpenAPI Swagger Docs: http://localhost:${env_js_1.env.PORT}/docs
  ❤️ Health Check:        http://localhost:${env_js_1.env.PORT}/health
  ==========================================================
    `);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
    // Graceful Shutdown
    const signals = ["SIGINT", "SIGTERM"];
    for (const signal of signals) {
        process.on(signal, async () => {
            console.log(`\n🛑 Received ${signal}, closing server gracefully...`);
            await app.close();
            process.exit(0);
        });
    }
}
// Start fastify production mes server
start();

import { describe, it, expect, vi, afterEach } from "vitest";
import { db } from "../src/config/database.js";
import { qualityService } from "../src/modules/quality/quality.service.js";
import { warehouseService } from "../src/modules/warehouse/warehouse.service.js";

const TENANT_A = "00000000-0000-4000-8000-000000000101";

function mockEmptyMutation() {
  const returning = async () => [];
  const where = () => ({ returning });
  const set = () => ({ where });
  vi.spyOn(db, "update").mockReturnValue({ set } as any);
  vi.spyOn(db, "delete").mockReturnValue({ where } as any);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("P1-01 Cross-Tenant Write Isolation", () => {
  it("quality: Tenant A cannot delete or update Tenant B's quality hold or deviation (404)", async () => {
    mockEmptyMutation();

    await expect(
      qualityService.deleteQualityHold(TENANT_A, "HLD-TENANT-B")
    ).rejects.toMatchObject({ statusCode: 404 });

    await expect(
      qualityService.updateDeviationStatus(TENANT_A, "DEV-TENANT-B", "Closed")
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it("warehouse: Tenant A cannot delete Tenant B's lot or mark/delete Tenant B's notification (404)", async () => {
    const selectWhere = () => ({ limit: async () => [] });
    vi.spyOn(db, "select").mockReturnValue({ from: () => ({ where: selectWhere }) } as any);
    mockEmptyMutation();

    await expect(
      warehouseService.deleteLot(TENANT_A, "LOT-TENANT-B")
    ).rejects.toMatchObject({ statusCode: 404 });

    await expect(
      warehouseService.markWarehouseNotificationRead(TENANT_A, "00000000-0000-4000-8000-000000009999")
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { healthReport } from "@/lib/health";

afterEach(() => vi.unstubAllEnvs());

describe("healthReport without a Hindsight URL", () => {
  it("reports missing instead of probing the server", async () => {
    vi.stubEnv("HINDSIGHT_BASE_URL", "");
    vi.stubEnv("HINDSIGHT_API_KEY", "");
    vi.stubEnv("GROQ_API_KEY", "gsk_test");

    const report = await healthReport();
    expect(report.hindsight.state).toBe("missing");
    expect(report.hindsight.baseUrlSet).toBe(false);
    expect(report.hindsight.host).toBeNull();
    expect(report.hindsight.error).toMatch(/HINDSIGHT_BASE_URL is not set/);
    expect(report.hindsight.banks.patient.state).toBe("missing");
    expect(report.hindsight.banks.clinic.state).toBe("missing");
    expect(report.groq.apiKeySet).toBe(true);
  });

  it("never echoes the api key back", async () => {
    vi.stubEnv("HINDSIGHT_BASE_URL", "");
    vi.stubEnv("HINDSIGHT_API_KEY", "secret-key-123");
    const report = await healthReport();
    expect(report.hindsight.apiKeySet).toBe(true);
    expect(JSON.stringify(report)).not.toContain("secret-key-123");
  });
});

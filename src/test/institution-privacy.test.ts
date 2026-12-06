import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  "drizzle/migrations/0003_limit_public_institution_details.sql",
  "utf8",
);

describe("public institution privacy", () => {
  it("keeps the stored phone number out of public institution details", () => {
    const publicView = migration.match(/CREATE VIEW public\.institution_public[\s\S]*?;/i)?.[0] ?? "";

    expect(publicView).toMatch(/SELECT id, name, address, email, website, about, logo_path/i);
    expect(publicView).not.toMatch(/\bphone\b/i);
  });

  it("limits direct institution settings reads to administrators", () => {
    expect(migration).toContain("REVOKE SELECT ON TABLE public.institution_settings FROM anon;");
    expect(migration).toMatch(
      /CREATE POLICY "Admins can view institution information" ON public\.institution_settings\s+FOR SELECT TO authenticated\s+USING \(\(SELECT public\.current_user_is_admin\(\)\)\)/i,
    );
  });
});
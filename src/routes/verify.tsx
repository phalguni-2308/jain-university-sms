import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileCheck2, Search, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import campusBuilding from "@/assets/jain-university-campus-building.jpeg.asset.json";

export const Route = createFileRoute("/verify")({
  head: () => ({
    meta: [
      { title: "Student record verification | JAIN University" },
      {
        name: "description",
        content: "Search for a JAIN University student record using its student ID.",
      },
      { property: "og:title", content: "Student record verification | JAIN University" },
      {
        property: "og:description",
        content: "Verify a JAIN University academic record by student ID.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VerificationPage,
});

function VerificationPage() {
  const [studentId, setStudentId] = useState("");
  const [searchedId, setSearchedId] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedId = studentId.trim().toUpperCase();
    if (normalizedId.length === 0) return;
    setSearchedId(normalizedId);
  }

  return (
    <>
      <SiteHeader active="verify" />
      <main className="verify-main">
        <div className="verify-heading">
          <p className="section-eyebrow">JAIN University records</p>
          <h1>Student verification</h1>
          <p>Search for a student’s academic record by student ID.</p>
        </div>
        <div className="verify-layout">
          <section className="verify-panel" aria-labelledby="verify-title">
            <div className="flex items-center gap-3">
              <span className="contact-detail__icon"><FileCheck2 size={20} aria-hidden="true" /></span>
              <h2 id="verify-title">Verify a student record</h2>
            </div>
            <form onSubmit={handleSearch}>
              <label className="verify-panel__label" htmlFor="student-id">Student ID</label>
              <div className="verify-search-row">
                <Input
                  id="student-id"
                  name="studentId"
                  value={studentId}
                  onChange={(event) => {
                    setStudentId(event.target.value);
                    setSearchedId("");
                  }}
                  autoCapitalize="characters"
                  autoComplete="off"
                  maxLength={32}
                  pattern="[A-Za-z0-9][A-Za-z0-9/-]{0,31}"
                  placeholder="Enter student ID"
                  required
                  aria-describedby="student-id-hint"
                />
                <Button type="submit"><Search aria-hidden="true" /> Search record</Button>
              </div>
              <p id="student-id-hint" className="verify-hint">Use the ID shown on the student’s university record.</p>
            </form>
            {searchedId && (
              <div className="verify-result" role="status" aria-live="polite">
                <Search size={19} aria-hidden="true" />
                <div>
                  <strong>No Record Found</strong>
                  <p>No student record matches {searchedId}. Check the ID and try again.</p>
                </div>
              </div>
            )}
          </section>
          <aside className="verify-aside">
            <div>
              <span className="verify-aside__icon"><ShieldCheck size={23} aria-hidden="true" /></span>
              <h2>Official university records</h2>
              <p>Student records are issued and maintained by JAIN (Deemed-to-be University).</p>
            </div>
            <img src={campusBuilding.url} alt="JAIN University academic building" loading="lazy" />
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
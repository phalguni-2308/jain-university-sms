import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/request-admin")({
  component: RequestAdminPage,
});

function RequestAdminPage() {
  return (
    <div style={{ padding: "40px" }}>
      <h1>Request Admin Access</h1>
      <p>Admin request form coming soon.</p>
    </div>
  );
}
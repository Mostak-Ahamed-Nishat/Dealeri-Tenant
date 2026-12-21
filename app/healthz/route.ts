// Liveness for Docker/Coolify. Does not call the API on purpose.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok", service: "tenant" });
}

import { DashboardHome } from "./dashboard-home";

// Session router: GET /api/v1/me decides where the owner goes (no session -> /signup, unfinished onboarding -> that step).
export default function HomePage() {
  return <DashboardHome />;
}

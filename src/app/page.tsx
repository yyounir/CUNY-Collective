import { AppShell } from "@/components/AppShell";

/**
 * AX1S — Before You Visit.
 *
 * A thin server shell around one interactive client tree. There is no server
 * data to fetch yet: the catalog is mock data and the only endpoint,
 * `/api/parse-query`, is called from the browser through the service layer.
 */
export default function Home() {
  return <AppShell />;
}

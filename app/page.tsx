import { Suspense } from "react";
import Dashboard from "@/app/vitals-dashboard";

type VitalRow = {
  id: string;
  workerId: string;
  heartRate: number;
  temperature: number;
  timestamp: string;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  process.env.DOCKER_INTERNAL_API ??
  "http://localhost:3001";
const WORKER_ID = "worker-1";

async function getInitial(): Promise<VitalRow[]> {
  const res = await fetch(`${API_BASE}/vitals?workerId=${WORKER_ID}&limit=10`, {
    cache: "no-store",
    next: { revalidate: 0 },
  });
  if (!res.ok) return [];
  return res.json();
}

export default async function Home() {
  const initial = await getInitial();
  return (
    <main className="container mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-semibold mb-4">Worker Vitals Dashboard</h1>
      <Suspense>
        <Dashboard initial={initial} />
      </Suspense>
    </main>
  );
}

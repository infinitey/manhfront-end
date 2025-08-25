"use client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useEffect, useMemo, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";
const WORKER_ID = "worker-1";

type VitalRow = {
  id: string;
  workerId: string;
  heartRate: number;
  temperature: number;
  timestamp: string;
};

function useSse(onMessage: (v: VitalRow) => void) {
  useEffect(() => {
    const url = `${API_BASE}/vitals/stream?workerId=${WORKER_ID}`;
    const ev = new EventSource(url);
    ev.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data) as VitalRow;
        onMessage(data);
      } catch {}
    };
    ev.onerror = () => {
      ev.close();
    };
    return () => ev.close();
  }, [onMessage]);
}

export default function Dashboard({ initial }: { initial: VitalRow[] }) {
  const [vitals, setVitals] = useState<VitalRow[] | null>(initial ?? null);
  const [heartRate, setHeartRate] = useState<string>("");
  const [temperature, setTemperature] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useSse((v) => {
    setVitals((prev) => {
      const next = [v, ...(prev ?? [])];
      return next.slice(0, 10);
    });
  });

  const canSubmit = useMemo(() => {
    const hr = Number(heartRate);
    const temp = Number(temperature);
    return (
      Number.isInteger(hr) &&
      hr >= 30 &&
      hr <= 220 &&
      Number.isFinite(temp) &&
      temp >= 30 &&
      temp <= 45
    );
  }, [heartRate, temperature]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/vitals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workerId: WORKER_ID,
          heartRate: Number(heartRate),
          temperature: Number(temperature),
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Request failed");
      }
      setHeartRate("");
      setTemperature("");
      toast.success("Vital submitted");
    } catch {
      toast.error("Failed to submit");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <form
          onSubmit={onSubmit}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
        >
          <div>
            <label className="block text-sm mb-1">Heart Rate</label>
            <Input
              type="number"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              placeholder="e.g. 72"
              min={30}
              max={220}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Temperature (°C)</label>
            <Input
              type="number"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              placeholder="e.g. 36.8"
              min={30}
              max={45}
              required
            />
          </div>
          <div>
            <Button
              type="submit"
              disabled={!canSubmit || submitting}
              className="w-full"
            >
              {submitting ? "Sending..." : "Send Data"}
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="text-lg font-medium mb-2">
          Last 10 vitals for {WORKER_ID}
        </h2>
        <div className="max-h-72 overflow-auto divide-y divide-black/5 dark:divide-white/10">
          {(vitals ?? []).map((v) => (
            <div
              key={v.id}
              className="py-2 flex items-center justify-between text-sm"
            >
              <div className="font-mono">
                {new Date(v.timestamp).toLocaleTimeString()}
              </div>
              <div className="flex gap-4">
                <span>
                  HR: <b>{v.heartRate}</b>
                </span>
                <span>
                  Temp: <b>{v.temperature.toFixed?.(1) ?? v.temperature}</b>°C
                </span>
              </div>
            </div>
          ))}
          {!vitals && <div className="py-3 text-sm">Loading...</div>}
          {vitals && vitals.length === 0 && (
            <div className="py-3 text-sm">No data yet.</div>
          )}
        </div>
      </Card>
    </div>
  );
}

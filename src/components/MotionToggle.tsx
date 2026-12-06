import { Gauge, GaugeCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
export function MotionToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <Button
      variant="glass"
      className="motion-toggle"
      onClick={onToggle}
      aria-pressed={enabled}
      title="Toggle animations"
    >
      {enabled ? <Gauge size={16} /> : <GaugeCircle size={16} />}
      <span>Motion {enabled ? "On" : "Off"}</span>
    </Button>
  );
}

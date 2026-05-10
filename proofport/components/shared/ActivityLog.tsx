"use client";

import type { ActivityEvent } from "@/lib/types";

interface Props {
  events: ActivityEvent[];
}

export function ActivityLog({ events }: Props) {
  return (
    <div>
      {events.map((ev, i) => (
        <div key={i} className={`ev ${ev.type === "neutral" ? "" : ev.type}`}>
          <div className="dot" />
          <div className="body">
            <span dangerouslySetInnerHTML={{ __html: ev.body }} />
            {ev.hash && <span className="h">{ev.hash}</span>}
          </div>
          <div className="t">{ev.timestamp}</div>
        </div>
      ))}
    </div>
  );
}

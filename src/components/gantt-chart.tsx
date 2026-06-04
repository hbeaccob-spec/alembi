"use client";

interface Phase {
  name: string;
  startWeek: number;
  durationWeeks: number;
  isCriticalPath: boolean;
  phaseNumber: number;
  dependencies: number[];
}

export function GanttChart({ phases, totalWeeks }: { phases: Phase[]; totalWeeks: number }) {
  if (phases.length === 0 || totalWeeks === 0) return null;

  const barHeight = 36;
  const rowGap = 4;
  const labelWidth = 240;
  const chartWidth = 700;
  const topPadding = 30;
  const svgHeight = topPadding + phases.length * (barHeight + rowGap) + 20;

  const weekWidth = chartWidth / totalWeeks;

  // Generate month markers
  const monthMarkers: { week: number; label: string }[] = [];
  for (let w = 0; w <= totalWeeks; w += 4) {
    monthMarkers.push({ week: w, label: `M${w / 4}` });
  }

  return (
    <div className="overflow-x-auto">
      <svg width={labelWidth + chartWidth + 20} height={svgHeight} className="text-xs">
        {/* Header */}
        {monthMarkers.map((m) => (
          <g key={m.week}>
            <line
              x1={labelWidth + m.week * weekWidth}
              y1={topPadding - 5}
              x2={labelWidth + m.week * weekWidth}
              y2={svgHeight}
              stroke="#e4e4e7"
              strokeWidth={1}
            />
            <text
              x={labelWidth + m.week * weekWidth + 2}
              y={topPadding - 10}
              fill="#a1a1aa"
              fontSize={10}
            >
              {m.label}
            </text>
          </g>
        ))}

        {/* Phase bars */}
        {phases.map((phase, i) => {
          const y = topPadding + i * (barHeight + rowGap);
          const x = labelWidth + phase.startWeek * weekWidth;
          const width = phase.durationWeeks * weekWidth;

          return (
            <g key={phase.phaseNumber}>
              {/* Label */}
              <text x={4} y={y + barHeight / 2 + 4} fill="#3f3f46" fontSize={11} fontWeight={phase.isCriticalPath ? 600 : 400}>
                {phase.name}
              </text>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={Math.max(width, 2)}
                height={barHeight}
                rx={4}
                fill={phase.isCriticalPath ? "#dc2626" : "#3b82f6"}
                opacity={phase.isCriticalPath ? 0.85 : 0.7}
              />
              {/* Duration label inside bar */}
              {width > 40 && (
                <text
                  x={x + width / 2}
                  y={y + barHeight / 2 + 4}
                  fill="white"
                  fontSize={10}
                  textAnchor="middle"
                  fontWeight={500}
                >
                  {phase.durationWeeks}w
                </text>
              )}
              {/* Dependency arrows */}
              {phase.dependencies.map((depNum) => {
                const depPhase = phases.find((p) => p.phaseNumber === depNum);
                if (!depPhase) return null;
                const depIndex = phases.indexOf(depPhase);
                const depEndX = labelWidth + (depPhase.startWeek + depPhase.durationWeeks) * weekWidth;
                const depY = topPadding + depIndex * (barHeight + rowGap) + barHeight / 2;
                const thisY = y + barHeight / 2;

                return (
                  <line
                    key={depNum}
                    x1={depEndX}
                    y1={depY}
                    x2={x}
                    y2={thisY}
                    stroke="#a1a1aa"
                    strokeWidth={1}
                    strokeDasharray="4,2"
                    markerEnd="url(#arrowhead)"
                  />
                );
              })}
            </g>
          );
        })}

        {/* Arrow marker */}
        <defs>
          <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
            <polygon points="0 0, 6 2, 0 4" fill="#a1a1aa" />
          </marker>
        </defs>
      </svg>
      <div className="flex gap-4 mt-3 text-xs text-zinc-500">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-red-600 opacity-85" />
          <span>Critical Path</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-blue-500 opacity-70" />
          <span>Non-Critical</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg width="20" height="10"><line x1="0" y1="5" x2="20" y2="5" stroke="#a1a1aa" strokeDasharray="4,2" /></svg>
          <span>Dependency</span>
        </div>
      </div>
    </div>
  );
}

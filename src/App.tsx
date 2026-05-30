import { useEffect, useMemo, useState, type KeyboardEvent } from "react";

type LayerName = "Words" | "Ghost" | "Game" | "Machine";
type FocusMode = "whole" | "shadow" | "hardware";

type Axis = {
  id: number;
  code: string;
  name: string;
  layer: LayerName;
  family: string;
  scale: string;
  value: number;
  raw: string;
  state: string;
  definition: string;
  readout: string;
  color: string;
};

type Coupling = {
  from: number;
  to: number;
  label: string;
  rule: string;
};

type ProjectedAxis = {
  axis: Axis;
  x: number;
  y: number;
  z: number;
  depth: number;
  radius: number;
};

const layers: Array<{ name: LayerName; range: string; color: string; thesis: string }> = [
  {
    name: "Words",
    range: "Axes 01-18",
    color: "#67e8f9",
    thesis: "The visible utterance: intent, meaning, affect, context, regulation, and mind-reading.",
  },
  {
    name: "Ghost",
    range: "Axes 19-22",
    color: "#a78bfa",
    thesis: "The inherited field: relational history, culture, family echoes, and trauma traces.",
  },
  {
    name: "Game",
    range: "Axes 23-27",
    color: "#fb7185",
    thesis: "The strategic layer: telos, masks, audiences, incentives, and escalation paths.",
  },
  {
    name: "Machine",
    range: "Axes 28-30",
    color: "#fbbf24",
    thesis: "The agency override: biological bandwidth, unconscious leakage, and reality distortion.",
  },
];

const axes: Axis[] = [
  {
    id: 1,
    code: "INT",
    name: "Intent Force",
    layer: "Words",
    family: "Signal",
    scale: "Nominal + force",
    value: 0.82,
    raw: "INT.AS",
    state: "Assert",
    definition: "The speech act being launched into the interaction.",
    readout: "The line is framed as an assertion, not a question or repair attempt.",
    color: "#67e8f9",
  },
  {
    id: 2,
    code: "SEM",
    name: "Semantic Claim",
    layer: "Words",
    family: "Signal",
    scale: "Nominal",
    value: 0.64,
    raw: "SEM.FAC",
    state: "Subjective fact",
    definition: "What the sentence claims is true inside the speaker's model.",
    readout: "He states an interpretation as if it were a stable fact.",
    color: "#5eead4",
  },
  {
    id: 3,
    code: "AFX",
    name: "Affective Charge",
    layer: "Words",
    family: "Signal",
    scale: "Valence + arousal",
    value: 0.98,
    raw: "val -1.0 / aro 1.0",
    state: "Rage over fear",
    definition: "The emotional vector carried by tone, pace, and word choice.",
    readout: "Surface affect is total anger; the hidden affect is terror of failing attachment.",
    color: "#22d3ee",
  },
  {
    id: 4,
    code: "VOC",
    name: "Voice Pressure",
    layer: "Words",
    family: "Signal",
    scale: "Ratio",
    value: 0.94,
    raw: "spike 0.94",
    state: "Raised voice",
    definition: "Prosodic force: volume, attack, pace, and edge.",
    readout: "The phrase lands as a blast rather than an answer.",
    color: "#38bdf8",
  },
  {
    id: 5,
    code: "TMP",
    name: "Temporal Urgency",
    layer: "Words",
    family: "Signal",
    scale: "Ratio",
    value: 0.72,
    raw: "latency low",
    state: "Immediate reflex",
    definition: "How quickly the utterance fires relative to available reflection time.",
    readout: "The answer bypasses deliberation and arrives as a reflex.",
    color: "#60a5fa",
  },
  {
    id: 6,
    code: "PRG",
    name: "Pragmatic Facework",
    layer: "Words",
    family: "Signal",
    scale: "Ratio",
    value: 0.05,
    raw: "PRG collapse",
    state: "No politeness buffer",
    definition: "The cushioning that protects status, tenderness, and conversational repair.",
    readout: "Because COG is below 0.4, politeness disappears almost completely.",
    color: "#93c5fd",
  },
  {
    id: 7,
    code: "CTX",
    name: "Context Volatility",
    layer: "Words",
    family: "Environment",
    scale: "Ratio + nominal",
    value: 0.9,
    raw: "CTX.PER / vol 0.90",
    state: "Private conflict",
    definition: "The surrounding pressure of place, privacy, hour, stakes, and relationship.",
    readout: "A domestic 2 AM setting turns a logistics question into a high-voltage field.",
    color: "#67e8f9",
  },
  {
    id: 8,
    code: "SIL",
    name: "Silence Load",
    layer: "Words",
    family: "Environment",
    scale: "Duration + type",
    value: 0.0,
    raw: "SIL.NON / 0.0s",
    state: "No pause",
    definition: "The role silence plays before, inside, or after the utterance.",
    readout: "There is no reflective gap; the system jumps straight to discharge.",
    color: "#7dd3fc",
  },
  {
    id: 9,
    code: "CHN",
    name: "Channel Medium",
    layer: "Words",
    family: "Environment",
    scale: "Nominal",
    value: 0.4,
    raw: "in-person voice",
    state: "Embodied speech",
    definition: "The medium carrying the exchange: face-to-face, text, call, public stage, or mediated feed.",
    readout: "Face-to-face delivery lets biology leak through voice and posture.",
    color: "#38bdf8",
  },
  {
    id: 10,
    code: "PROX",
    name: "Embodied Proximity",
    layer: "Words",
    family: "Environment",
    scale: "Ratio",
    value: 0.7,
    raw: "shared room",
    state: "Close range",
    definition: "Physical closeness and bodily threat perception.",
    readout: "The partner is near enough for tone and posture to dominate semantics.",
    color: "#2dd4bf",
  },
  {
    id: 11,
    code: "RISK",
    name: "Consequence Risk",
    layer: "Words",
    family: "Environment",
    scale: "Ratio",
    value: 0.88,
    raw: "bond risk high",
    state: "Attachment threat",
    definition: "The perceived cost if the exchange goes wrong.",
    readout: "A bill question is decoded as a threat to competence and belonging.",
    color: "#06b6d4",
  },
  {
    id: 12,
    code: "NRM",
    name: "Norm Pressure",
    layer: "Words",
    family: "Environment",
    scale: "Ratio",
    value: 0.66,
    raw: "marital duty",
    state: "Obligation script",
    definition: "The implicit rules about what a good partner should remember, provide, or tolerate.",
    readout: "The duty script loads shame into a neutral administrative question.",
    color: "#93c5fd",
  },
  {
    id: 13,
    code: "BEL",
    name: "Belief Certainty",
    layer: "Words",
    family: "Psychology",
    scale: "Ratio",
    value: 0.9,
    raw: "certainty 0.90",
    state: "Locked belief",
    definition: "How rigidly the speaker holds the interpretation in the moment.",
    readout: "He is not exploring; he is certain she thinks he is failing.",
    color: "#60a5fa",
  },
  {
    id: 14,
    code: "EPI",
    name: "Evidence Access",
    layer: "Words",
    family: "Psychology",
    scale: "Ratio",
    value: 0.25,
    raw: "evidence thin",
    state: "Low data",
    definition: "How much real evidence supports the conclusion being made.",
    readout: "The question itself does not contain accusation, but the model treats it as proof.",
    color: "#818cf8",
  },
  {
    id: 15,
    code: "DES",
    name: "Need Vector",
    layer: "Words",
    family: "Psychology",
    scale: "Ratio + nominal",
    value: 0.83,
    raw: "need for trust",
    state: "Please trust me",
    definition: "The wanted outcome beneath the linguistic surface.",
    readout: "The overt attack hides a plea for trust, safety, and love.",
    color: "#a78bfa",
  },
  {
    id: 16,
    code: "REG",
    name: "Affect Regulation",
    layer: "Words",
    family: "Psychology",
    scale: "Ratio",
    value: 0.06,
    raw: "regulation 0.06",
    state: "Control failure",
    definition: "The capacity to metabolize emotional charge before it becomes behavior.",
    readout: "The nervous system fails to buffer the surge.",
    color: "#c084fc",
  },
  {
    id: 17,
    code: "TOM",
    name: "Theory of Mind",
    layer: "Words",
    family: "Psychology",
    scale: "Ratio",
    value: 0.08,
    raw: "TOM forced low",
    state: "Other mind lost",
    definition: "The ability to model the other person's separate intention and inner state.",
    readout: "COG collapse pushes TOM toward zero; her logistics intent becomes invisible.",
    color: "#ddd6fe",
  },
  {
    id: 18,
    code: "MEM",
    name: "Memory Activation",
    layer: "Words",
    family: "Psychology",
    scale: "Ratio",
    value: 0.92,
    raw: "memory hot",
    state: "Past in present",
    definition: "The degree to which remembered patterns are driving current perception.",
    readout: "Old criticism is active enough to overwrite the present cue.",
    color: "#bae6fd",
  },
  {
    id: 19,
    code: "HIST",
    name: "Relational History",
    layer: "Ghost",
    family: "Ghost",
    scale: "Ratio",
    value: 0.86,
    raw: "history load 0.86",
    state: "Accumulated residue",
    definition: "The charge left by repeated patterns between these people.",
    readout: "Prior fights make the neutral question easier to misread.",
    color: "#a78bfa",
  },
  {
    id: 20,
    code: "CUL",
    name: "Cultural Script",
    layer: "Ghost",
    family: "Ghost",
    scale: "Nominal + ratio",
    value: 0.52,
    raw: "provider script",
    state: "Competence pressure",
    definition: "Shared cultural templates that define success, failure, gender, duty, and shame.",
    readout: "A provider-competence script adds symbolic force to the bill.",
    color: "#c4b5fd",
  },
  {
    id: 21,
    code: "FAM",
    name: "Family Ghost",
    layer: "Ghost",
    family: "Ghost",
    scale: "Nominal + ratio",
    value: 0.94,
    raw: "father echo",
    state: "Critical parent trace",
    definition: "A prior attachment figure silently entering the current room.",
    readout: "The wife's tone is unconsciously mapped onto a hyper-critical father.",
    color: "#8b5cf6",
  },
  {
    id: 22,
    code: "TRA",
    name: "Trauma Trace",
    layer: "Ghost",
    family: "Ghost",
    scale: "Ratio",
    value: 0.96,
    raw: "trigger hot",
    state: "Regression",
    definition: "Stored threat memory reactivating as if it were happening now.",
    readout: "The adult conversation is invaded by a younger terror response.",
    color: "#7c3aed",
  },
  {
    id: 23,
    code: "TELO",
    name: "Game Telos",
    layer: "Game",
    family: "Game",
    scale: "Nominal",
    value: 0.18,
    raw: "TEL.SBT",
    state: "Sabotage",
    definition: "The long-game objective of the exchange when strategy is still online.",
    readout: "The infinite game is abandoned for immediate survival reflex.",
    color: "#fb7185",
  },
  {
    id: 24,
    code: "MASK",
    name: "Aware Mask",
    layer: "Game",
    family: "Game",
    scale: "Gap ratio",
    value: 0.0,
    raw: "gap 0.00",
    state: "No conscious lie",
    definition: "Known concealment: what the speaker understands they are hiding or shaping.",
    readout: "This is not calculated deception; he believes what he is saying.",
    color: "#f43f5e",
  },
  {
    id: 25,
    code: "AUD",
    name: "Audience Field",
    layer: "Game",
    family: "Game",
    scale: "Nominal + ratio",
    value: 0.12,
    raw: "private dyad",
    state: "No public audience",
    definition: "The real or imagined observers shaping performance.",
    readout: "There is no external audience, but the father's internalized witness remains active.",
    color: "#fda4af",
  },
  {
    id: 26,
    code: "PAY",
    name: "Payoff Vector",
    layer: "Game",
    family: "Game",
    scale: "Ratio",
    value: 0.4,
    raw: "defense payoff",
    state: "Shame deflection",
    definition: "The reward the move tries to obtain: power, safety, avoidance, repair, or release.",
    readout: "The blast briefly deflects shame, but it damages the bond.",
    color: "#fb7185",
  },
  {
    id: 27,
    code: "ESC",
    name: "Escalation Vector",
    layer: "Game",
    family: "Game",
    scale: "Ratio",
    value: 0.95,
    raw: "rupture path",
    state: "Runaway escalation",
    definition: "The projected trajectory if neither party interrupts the loop.",
    readout: "The exchange is now pointed toward rupture unless repair enters fast.",
    color: "#e11d48",
  },
  {
    id: 28,
    code: "COG",
    name: "COG.bandwidth",
    layer: "Machine",
    family: "Genesis and Shadow",
    scale: "Composite ratio + nominal",
    value: 0.2,
    raw: "capacity 0.20 / COG.FTG",
    state: "Fatigued hardware",
    definition: "Physical and neurological capacity at the moment of interaction.",
    readout: "2 AM, wine, exhaustion: COG under 0.4 forces TOM and PRG decay.",
    color: "#fbbf24",
  },
  {
    id: 29,
    code: "UNC",
    name: "UNC.shadow",
    layer: "Machine",
    family: "Genesis and Shadow",
    scale: "Composite ratio + nominal",
    value: 1.0,
    raw: "magnitude 1.00 / UNC.TRM",
    state: "Trauma trigger",
    definition: "Unconscious psychological leakage: what the speaker communicates without knowing it.",
    readout: "Hidden blind vector: AFX_TRUE fear, SEM_TRUE please love me.",
    color: "#f59e0b",
  },
  {
    id: 30,
    code: "WARP",
    name: "REAL.warp",
    layer: "Machine",
    family: "Genesis and Shadow",
    scale: "Ratio -1 to 1",
    value: 0.8,
    raw: "warp +0.80",
    state: "Reality overwrite",
    definition: "The degree to which one reality model overwrites the other's perception or sanity.",
    readout: "He experiences a hallucinated attack and pulls her into that distorted frame.",
    color: "#f97316",
  },
];

const couplings: Coupling[] = [
  {
    from: 28,
    to: 17,
    label: "COG -> TOM decay",
    rule: "When COG < 0.4, separate-mind modeling drops toward zero.",
  },
  {
    from: 28,
    to: 6,
    label: "COG -> PRG collapse",
    rule: "Low bandwidth strips politeness and repair language from the signal.",
  },
  {
    from: 29,
    to: 24,
    label: "UNC splits MASK",
    rule: "HIDDEN_AWARE stays clean while HIDDEN_BLIND leaks through the body.",
  },
  {
    from: 29,
    to: 3,
    label: "Fear becomes rage",
    rule: "The unconscious fear vector is rendered as visible anger.",
  },
  {
    from: 30,
    to: 7,
    label: "WARP rewrites CTX",
    rule: "A logistical context is overwritten as an attack context.",
  },
  {
    from: 23,
    to: 27,
    label: "TELO -> ESC break",
    rule: "The cooperative long game collapses into immediate rupture dynamics.",
  },
  {
    from: 21,
    to: 29,
    label: "Family ghost -> shadow",
    rule: "The internalized father enters as the trigger source.",
  },
];

const modeCopy: Record<FocusMode, { label: string; title: string; body: string }> = {
  whole: {
    label: "Whole field",
    title: "30 dimensions in one coordinate body",
    body: "All axes are visible. Size is activation, color is layer, depth is the 3D projection from the 30-value interaction vector.",
  },
  shadow: {
    label: "Shadow break",
    title: "The agency override layer is selected",
    body: "COG, UNC, and WARP show why the outburst is not a strategic move. It is hardware failure plus blind leakage plus reality distortion.",
  },
  hardware: {
    label: "Hardware failure",
    title: "Biology pushes strategy offline",
    body: "The COG gate is below 0.4, so theory of mind and politeness are forced down before conscious agency can intervene.",
  },
};

const axisById = new Map(axes.map((axis) => [axis.id, axis]));

function getAxis(id: number) {
  const axis = axisById.get(id);
  if (!axis) {
    throw new Error(`Axis ${id} is not defined`);
  }
  return axis;
}

function useAnimationTime() {
  const [time, setTime] = useState(0);

  useEffect(() => {
    let frame = 0;
    let last = 0;
    const start = performance.now();

    const loop = (now: number) => {
      if (now - last > 32) {
        setTime((now - start) / 1000);
        last = now;
      }
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  return time;
}

function projectAxes(time: number): ProjectedAxis[] {
  const centerX = 450;
  const centerY = 332;
  const sphere = 238;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const yaw = time * 0.22;
  const pitch = Math.sin(time * 0.18) * 0.25;
  const roll = Math.cos(time * 0.12) * 0.08;

  return axes.map((axis, index) => {
    const normalized = (index + 0.5) / axes.length;
    const z0 = 1 - 2 * normalized;
    const radius = Math.sqrt(Math.max(0, 1 - z0 * z0));
    const theta = index * goldenAngle;
    const x0 = Math.cos(theta) * radius;
    const y0 = Math.sin(theta) * radius;

    const x1 = x0 * Math.cos(yaw) - z0 * Math.sin(yaw);
    const z1 = x0 * Math.sin(yaw) + z0 * Math.cos(yaw);
    const y1 = y0 * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = y0 * Math.sin(pitch) + z1 * Math.cos(pitch);
    const x2 = x1 * Math.cos(roll) - y1 * Math.sin(roll);
    const y2 = x1 * Math.sin(roll) + y1 * Math.cos(roll);
    const perspective = 2.8 / (2.8 - z2);

    return {
      axis,
      x: centerX + x2 * sphere * perspective,
      y: centerY + y2 * sphere * perspective,
      z: z2,
      depth: perspective,
      radius: 5 + axis.value * 13 * perspective,
    };
  });
}

function isAxisInFocus(axis: Axis, focus: FocusMode) {
  if (focus === "whole") return true;
  if (focus === "hardware") return [28, 17, 6].includes(axis.id);
  return [3, 7, 17, 21, 23, 24, 27, 28, 29, 30].includes(axis.id);
}

function HolographicField({
  selectedId,
  focus,
  onSelect,
}: {
  selectedId: number;
  focus: FocusMode;
  onSelect: (id: number) => void;
}) {
  const time = useAnimationTime();
  const projected = useMemo(() => projectAxes(time), [time]);
  const sorted = useMemo(() => [...projected].sort((a, b) => a.z - b.z), [projected]);
  const pointById = useMemo(() => new Map(projected.map((point) => [point.axis.id, point])), [projected]);

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>, id: number) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(id);
    }
  };

  return (
    <div className="relative mx-auto aspect-[1.15/1] w-full max-w-[820px]">
      <div className="holo-grid absolute inset-2 rounded-full" />
      <div className="data-sweep absolute inset-x-10 top-10 h-24 rounded-full bg-cyan-300/10 blur-3xl" />
      <svg className="relative z-10 h-full w-full" viewBox="0 0 900 660" role="img" aria-label="A rotating 3D projection of the 30-axis framework">
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="32%" stopColor="#67e8f9" stopOpacity="0.55" />
            <stop offset="68%" stopColor="#7c3aed" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
          <filter id="softGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g opacity="0.34">
          <ellipse cx="450" cy="332" rx="325" ry="104" fill="none" stroke="#67e8f9" strokeDasharray="2 13" />
          <ellipse cx="450" cy="332" rx="270" ry="270" fill="none" stroke="#a78bfa" strokeDasharray="1 16" />
          <ellipse cx="450" cy="332" rx="152" ry="300" fill="none" stroke="#fbbf24" strokeDasharray="4 18" transform="rotate(61 450 332)" />
          <ellipse cx="450" cy="332" rx="348" ry="170" fill="none" stroke="#fb7185" strokeDasharray="8 22" transform="rotate(-22 450 332)" />
        </g>

        <circle className="core-pulse" cx="450" cy="332" r="116" fill="url(#coreGlow)" filter="url(#softGlow)" />
        <circle cx="450" cy="332" r="36" fill="#f8fafc" opacity="0.92" />
        <text x="450" y="327" textAnchor="middle" className="fill-slate-950 text-[19px] font-black tracking-tight">
          30D
        </text>
        <text x="450" y="349" textAnchor="middle" className="fill-slate-700 text-[10px] font-bold tracking-[0.22em]">
          VECTOR CORE
        </text>

        {couplings.map((coupling) => {
          const from = pointById.get(coupling.from);
          const to = pointById.get(coupling.to);
          if (!from || !to) return null;
          const isSelected = selectedId === coupling.from || selectedId === coupling.to;
          const isFocused = isAxisInFocus(from.axis, focus) || isAxisInFocus(to.axis, focus);
          return (
            <line
              key={`${coupling.from}-${coupling.to}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={isSelected ? "#f8fafc" : from.axis.color}
              strokeWidth={isSelected ? 2.8 : 1.25}
              strokeOpacity={isSelected ? 0.82 : isFocused ? 0.35 : 0.1}
              strokeDasharray="8 12"
              className="coupling-line"
            />
          );
        })}

        {sorted.map(({ axis, x, y, z, radius }) => {
          const selected = axis.id === selectedId;
          const focused = isAxisInFocus(axis, focus);
          const depthOpacity = 0.45 + ((z + 1) / 2) * 0.5;
          const opacity = selected ? 1 : focused ? depthOpacity : 0.18;

          return (
            <g
              key={axis.id}
              role="button"
              tabIndex={0}
              aria-label={`Select axis ${axis.id}: ${axis.name}`}
              transform={`translate(${x} ${y})`}
              className="cursor-pointer outline-none transition-opacity duration-300"
              opacity={opacity}
              onClick={() => onSelect(axis.id)}
              onKeyDown={(event) => handleKeyDown(event, axis.id)}
            >
              <circle r={radius + (selected ? 10 : 4)} fill={axis.color} opacity={selected ? 0.22 : 0.1} />
              <circle r={radius} fill={axis.color} stroke={selected ? "#ffffff" : "#0f172a"} strokeWidth={selected ? 2.5 : 1.4} />
              <circle r={Math.max(2, radius * 0.32)} fill="#ffffff" opacity="0.88" />
              <text
                x={radius + 9}
                y="4"
                className="select-none fill-white text-[12px] font-black tracking-[0.18em]"
                opacity={selected || focused ? 0.95 : 0.55}
              >
                {axis.id.toString().padStart(2, "0")}.{axis.code}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function AxisInspector({ selectedAxis, focus, setFocus }: { selectedAxis: Axis; focus: FocusMode; setFocus: (mode: FocusMode) => void }) {
  const activeCouplings = couplings.filter((coupling) => coupling.from === selectedAxis.id || coupling.to === selectedAxis.id);
  const selectedLayer = layers.find((layer) => layer.name === selectedAxis.layer) ?? layers[0];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.34em] text-slate-400">Selected Axis</p>
        <div className="mt-4 flex items-start justify-between gap-5">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.28em]" style={{ color: selectedAxis.color }}>
              {selectedAxis.id.toString().padStart(2, "0")} / {selectedAxis.code}
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-white">{selectedAxis.name}</h2>
          </div>
          <div className="min-w-16 text-right">
            <p className="text-3xl font-black text-white">{Math.round(selectedAxis.value * 100)}</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500">signal</p>
          </div>
        </div>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full" style={{ width: `${selectedAxis.value * 100}%`, backgroundColor: selectedAxis.color }} />
      </div>

      <dl className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm">
        <div>
          <dt className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">Layer</dt>
          <dd className="mt-1 font-semibold text-slate-100">{selectedAxis.layer}</dd>
        </div>
        <div>
          <dt className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">Scale</dt>
          <dd className="mt-1 font-semibold text-slate-100">{selectedAxis.scale}</dd>
        </div>
        <div>
          <dt className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">Raw</dt>
          <dd className="mt-1 font-semibold text-slate-100">{selectedAxis.raw}</dd>
        </div>
        <div>
          <dt className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">State</dt>
          <dd className="mt-1 font-semibold text-slate-100">{selectedAxis.state}</dd>
        </div>
      </dl>

      <div className="space-y-3 text-sm leading-6 text-slate-300">
        <p>{selectedAxis.definition}</p>
        <p className="text-slate-100">{selectedAxis.readout}</p>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">Focus Mode</p>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(modeCopy) as FocusMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFocus(mode)}
              className={`rounded-full px-3 py-2 text-xs font-black uppercase tracking-[0.16em] transition ${
                focus === mode ? "bg-white text-slate-950" : "bg-white/8 text-slate-300 hover:bg-white/14"
              }`}
            >
              {modeCopy[mode].label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-black uppercase tracking-[0.28em]" style={{ color: selectedLayer.color }}>
          {selectedLayer.range}
        </p>
        <p className="text-sm leading-6 text-slate-300">{selectedLayer.thesis}</p>
      </div>

      {activeCouplings.length > 0 ? (
        <div className="space-y-3">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">Active Couplings</p>
          {activeCouplings.map((coupling) => {
            const from = getAxis(coupling.from);
            const to = getAxis(coupling.to);
            return (
              <div key={coupling.label} className="rounded-2xl bg-white/7 p-4">
                <p className="text-sm font-black text-white">
                  {from.code} {"->"} {to.code}
                </p>
                <p className="mt-1 text-sm text-slate-300">{coupling.rule}</p>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function AxisRail({ selectedId, onSelect }: { selectedId: number; onSelect: (id: number) => void }) {
  return (
    <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(15,minmax(0,1fr))] lg:grid-cols-[repeat(30,minmax(0,1fr))]">
      {axes.map((axis) => {
        const selected = axis.id === selectedId;
        return (
          <button
            key={axis.id}
            type="button"
            onClick={() => onSelect(axis.id)}
            className={`group relative h-16 overflow-hidden rounded-xl text-left transition duration-300 ${
              selected ? "bg-white text-slate-950" : "bg-white/7 text-slate-300 hover:bg-white/12"
            }`}
            aria-label={`Inspect axis ${axis.id} ${axis.name}`}
          >
            <span
              className="absolute inset-x-0 bottom-0 block transition-all duration-500"
              style={{ height: `${Math.max(8, axis.value * 100)}%`, backgroundColor: selected ? "#ffffff" : axis.color, opacity: selected ? 0.22 : 0.32 }}
            />
            <span className="relative z-10 block px-2.5 pt-2 text-[10px] font-black tracking-tight">{axis.id.toString().padStart(2, "0")}</span>
            <span className="relative z-10 block px-2.5 text-[10px] font-black uppercase tracking-[0.12em]">{axis.code}</span>
          </button>
        );
      })}
    </div>
  );
}

function LayerLedger({ onSelect }: { onSelect: (id: number) => void }) {
  return (
    <div className="grid gap-5 md:grid-cols-4">
      {layers.map((layer) => {
        const layerAxes = axes.filter((axis) => axis.layer === layer.name);
        const average = layerAxes.reduce((total, axis) => total + axis.value, 0) / layerAxes.length;
        return (
          <div key={layer.name} className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.28em]" style={{ color: layer.color }}>
                  {layer.range}
                </p>
                <h3 className="mt-2 text-2xl font-black text-white">{layer.name}</h3>
              </div>
              <p className="text-3xl font-black text-white/80">{Math.round(average * 100)}</p>
            </div>
            <p className="min-h-20 text-sm leading-6 text-slate-400">{layer.thesis}</p>
            <div className="flex flex-wrap gap-2">
              {layerAxes.map((axis) => (
                <button
                  key={axis.id}
                  type="button"
                  onClick={() => onSelect(axis.id)}
                  className="rounded-full bg-white/8 px-3 py-1.5 text-xs font-black uppercase tracking-[0.12em] text-slate-200 transition hover:bg-white/14"
                >
                  {axis.code}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ScenarioPacket() {
  const packet = [
    '{',
    '  "text": "You ALWAYS think I am failing! You never trust me!",',
    '  "AFX": { "val": -1.0, "aro": 1.0, "cat": "AFX.ANG" },',
    '  "COG": { "capacity": 0.20, "state": "COG.FTG" },',
    '  "UNC": { "magnitude": 1.00, "mechanism": "UNC.TRM" },',
    '  "HIDDEN_BLIND": { "AFX_TRUE": "AFX.FEA", "SEM_TRUE": "Please love me" },',
    '  "REAL": { "warp": 0.80 }',
    '}',
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.34em] text-amber-300">Shadow Breaking Demonstration</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-white">The moment agency snaps.</h2>
      </div>
      <p className="text-sm leading-6 text-slate-300">
        A simple bill question enters the system. Fatigue and alcohol lower biological bandwidth, the family ghost activates, the shadow leaks, and reality warp converts logistics into attack.
      </p>
      <pre className="overflow-x-auto rounded-3xl bg-slate-950/80 p-5 text-xs leading-6 text-cyan-100 shadow-2xl shadow-cyan-950/20">
        <code>{packet.join("\n")}</code>
      </pre>
    </div>
  );
}

function CouplingLedger({ onSelect }: { onSelect: (id: number) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.34em] text-slate-500">Override Rules</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-white">The map is not just axes. It is pressure transfer.</h2>
      </div>
      <div className="grid gap-3">
        {couplings.map((coupling) => {
          const from = getAxis(coupling.from);
          const to = getAxis(coupling.to);
          return (
            <button
              key={coupling.label}
              type="button"
              onClick={() => onSelect(coupling.from)}
              className="group grid gap-3 rounded-3xl bg-white/7 p-4 text-left transition hover:bg-white/12 md:grid-cols-[0.35fr_1fr]"
            >
              <span className="font-black text-white">
                <span style={{ color: from.color }}>{from.code}</span>
                <span className="px-2 text-slate-500">{"->"}</span>
                <span style={{ color: to.color }}>{to.code}</span>
              </span>
              <span>
                <span className="block text-sm font-black text-slate-100">{coupling.label}</span>
                <span className="mt-1 block text-sm leading-6 text-slate-400">{coupling.rule}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(29);
  const [focus, setFocus] = useState<FocusMode>("shadow");
  const selectedAxis = getAxis(selectedId);
  const currentMode = modeCopy[focus];

  const selectAxis = (id: number) => {
    setSelectedId(id);
    const nextAxis = getAxis(id);
    if (nextAxis.layer === "Machine") {
      setFocus(id === 28 ? "hardware" : "shadow");
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#03040a] text-white">
      <div className="atmosphere" />
      <section className="relative z-10 flex min-h-screen flex-col px-5 py-5 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between gap-6 py-2">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.38em] text-cyan-200">30-Axis Zenith</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.24em] text-slate-500">v4.0 Genesis and Shadow Layer</p>
          </div>
          <div className="hidden items-center gap-3 text-xs font-black uppercase tracking-[0.22em] text-slate-400 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.9)]" />
            <span>30D live projection</span>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-8 py-6 xl:grid-cols-[0.78fr_1.45fr_0.82fr]">
          <aside className="space-y-7 xl:max-w-md">
            <div className="space-y-5">
              <h1 className="text-5xl font-black leading-[0.92] tracking-[-0.08em] text-white sm:text-7xl xl:text-8xl">
                30D human soul map.
              </h1>
              <p className="max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                A complete 30-axis interaction framework projected as one rotating 3D field. The final three axes install the meat, the blindspot, and the battle for reality.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              {(Object.keys(modeCopy) as FocusMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setFocus(mode);
                    if (mode === "shadow") setSelectedId(29);
                    if (mode === "hardware") setSelectedId(28);
                  }}
                  className={`group rounded-3xl p-4 text-left transition ${
                    focus === mode ? "bg-white text-slate-950" : "bg-white/7 text-white hover:bg-white/12"
                  }`}
                >
                  <span className="block text-xs font-black uppercase tracking-[0.22em] opacity-70">{modeCopy[mode].label}</span>
                  <span className="mt-2 block text-lg font-black leading-tight">{modeCopy[mode].title}</span>
                </button>
              ))}
            </div>

            <div className="hidden space-y-3 xl:block">
              <p className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">Current Projection</p>
              <p className="text-sm leading-6 text-slate-300">{currentMode.body}</p>
            </div>
          </aside>

          <section className="relative min-h-[520px]">
            <div className="absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/10 blur-3xl" />
            <HolographicField selectedId={selectedId} focus={focus} onSelect={selectAxis} />
            <div className="mx-auto mt-3 max-w-4xl">
              <AxisRail selectedId={selectedId} onSelect={selectAxis} />
            </div>
          </section>

          <aside className="rounded-[2rem] bg-slate-950/55 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-6">
            <AxisInspector selectedAxis={selectedAxis} focus={focus} setFocus={setFocus} />
          </aside>
        </div>
      </section>

      <section className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 xl:grid-cols-[0.9fr_1.1fr]">
          <ScenarioPacket />
          <CouplingLedger onSelect={selectAxis} />
        </div>
      </section>

      <section className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[0.34em] text-cyan-200">Whole Coordinate Space</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Words, ghosts, games, and machine constraints in one system.</h2>
          </div>
          <LayerLedger onSelect={selectAxis} />
        </div>
      </section>
    </main>
  );
}
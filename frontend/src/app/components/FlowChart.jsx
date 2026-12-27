import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { formatMoney } from "../utils/format";
import useInView from "../utils/useInView";

// The ribbons of the FinanceFlow logo, used to show how one amount splits up.
export const FLOW_COLORS = ["#174539", "#2f7361", "#6fa392", "#a3c4b8", "#d2a48c", "#8b9893"];
const REST_COLOR = "#dde5e1";

const LABEL_GAP = 14;
const SPLIT_TIME = 1700;

// Settles like a soft spring: quick at first, then a slight overshoot.
const spring = (t) => 1 - Math.exp(-6 * t) * Math.cos(4.2 * t);

export default function FlowChart({ total, sourceLabel, items, restLabel, height = 340 }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(760);
  const [active, setActive] = useState(null);

  // 0 is one solid block of money, 1 is fully split into categories.
  const [split, setSplit] = useState(0);
  const seen = useInView(wrapRef);

  useEffect(() => {
    if (!seen) return undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;
    let start;
    const step = (time) => {
      start ??= time;
      const t = still ? 1 : Math.min((time - start - 250) / SPLIT_TIME, 1);
      setSplit(t >= 1 ? 1 : t > 0 ? spring(t) : 0);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [seen]);
  const colorMix = Math.min(split, 1) * 100;
  const paint = (color) => `color-mix(in srgb, ${color} ${colorMix}%, ${FLOW_COLORS[0]})`;

  useLayoutEffect(() => {
    const el = wrapRef.current;
    const update = () => setWidth(Math.max(280, el.clientWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const used = items.reduce((sum, item) => sum + item.value, 0);
  const rest = Math.max(total - used, 0);

  // Show the five largest and group what remains, so the ribbons stay readable.
  const sorted = [...items].filter((item) => item.value > 0).sort((a, b) => b.value - a.value);
  const top = sorted.slice(0, 5);
  const others = sorted.slice(5).reduce((sum, item) => sum + item.value, 0);

  const rows = top.map((item, i) => ({ ...item, color: FLOW_COLORS[i] }));
  if (others > 0) rows.push({ name: "Other", value: others, color: FLOW_COLORS[5] });
  if (rest > 0 && restLabel) rows.push({ name: restLabel, value: rest, color: REST_COLOR });

  const sum = rows.reduce((acc, row) => acc + row.value, 0) || 1;
  const compact = width < 560;
  const labelWidth = compact ? 118 : 170;
  const startX = 0;
  const endX = width - labelWidth;
  const minThickness = 6;
  const minSlot = 44;

  // Ribbon thickness follows the amount; slots keep the labels from colliding.
  const body = height * 0.62;
  const thickness = rows.map((row) => Math.max((row.value / sum) * body, minThickness));
  const slots = thickness.map((t) => Math.max(t, minSlot));
  const slotTotal = slots.reduce((a, b) => a + b, 0);
  const gap = rows.length > 1 ? Math.max((height - slotTotal) / (rows.length - 1), 4) : 0;
  const fullHeight = Math.max(height, slotTotal + gap * (rows.length - 1));
  const sourceHeight = thickness.reduce((a, b) => a + b, 0);

  let sourceY = (fullHeight - sourceHeight) / 2;
  let targetY = 0;

  const ribbons = rows.map((row, i) => {
    const t = thickness[i];
    const y0 = sourceY;
    const y1 = y0 + (targetY + (slots[i] - t) / 2 - y0) * split;
    sourceY += t;
    targetY += slots[i] + gap;

    const c0 = startX + (endX - startX) * 0.5;
    const c1 = startX + (endX - startX) * 0.42;
    const path = [
      `M${startX},${y0}`,
      `C${c0},${y0} ${c1},${y1} ${endX},${y1}`,
      `L${endX},${y1 + t}`,
      `C${c1},${y1 + t} ${c0},${y0 + t} ${startX},${y0 + t}`,
      "Z",
    ].join(" ");

    return { ...row, path, middle: y1 + t / 2 };
  });

  const summary = `${sourceLabel} ${formatMoney(total)}: ${rows
    .map((row) => `${row.name} ${formatMoney(row.value)}`)
    .join(", ")}`;

  return (
    <div className="flowChart" ref={wrapRef}>
      <svg
        width={width}
        height={fullHeight}
        viewBox={`0 0 ${width} ${fullHeight}`}
        role="img"
        aria-label={summary}
      >
        <g className="flowRibbons">
          {ribbons.map((row) => (
            <path
              key={row.name}
              d={row.path}
              style={{ fill: paint(row.color), stroke: split < 0.1 ? paint(row.color) : "none" }}
              className={active && active !== row.name ? "isDimmed" : ""}
              onPointerEnter={() => setActive(row.name)}
              onPointerLeave={() => setActive(null)}
            />
          ))}
        </g>
        {ribbons.map((row) => (
          <g
            key={row.name}
            style={{ opacity: active && active !== row.name ? undefined : Math.max(split * 2 - 1, 0) }}
            className={active && active !== row.name ? "isDimmed" : ""}
          >
            <text x={endX + LABEL_GAP} y={row.middle - 3} className="flowName">
              {compact && row.name.length > 13 ? `${row.name.slice(0, 12)}…` : row.name}
            </text>
            <text x={endX + LABEL_GAP} y={row.middle + 15} className="flowValue">
              {formatMoney(row.value)}
              {active === row.name && `, ${Math.round((row.value / sum) * 100)}%`}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

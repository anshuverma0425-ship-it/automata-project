import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Move } from 'lucide-react';

/**
 * Interactive SVG-based DFA Graph Visualizer.
 * Supports:
 * - Circle states with labels
 * - Double circles for accepting/final states
 * - Initial state arrow marker with "Start" label
 * - Self-loops (bezier curve)
 * - Directed edges with arrowheads and combined symbol labels
 * - Curved reciprocal edges (A->B and B->A do not collide)
 * - Node dragging to freely rearrange layout
 * - Active state and active transition highlighting (glow & dash animation)
 * - Pan and zoom controls with mouse drag and wheel
 */
export default function DFAGraph({
  dfa,
  title = 'DFA State Diagram',
  activeState = null,
  activeTransition = null, // { from: string, symbol: string, to: string }
  highlightStates = [],
  highlightPairs = [],
  unreachableStates = [],
  className = '',
  height = 420,
}) {
  const svgRef = useRef(null);

  // Pan & Zoom state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Node positions state: map stateName -> { x, y }
  const [positions, setPositions] = useState({});
  const [draggingNode, setDraggingNode] = useState(null);
  const [nodeDragOffset, setNodeDragOffset] = useState({ x: 0, y: 0 });

  const states = dfa?.states || [];
  const alphabet = dfa?.alphabet || [];
  const transitions = dfa?.transitions || {};
  const startState = dfa?.startState || null;
  const finalSet = useMemo(() => new Set(dfa?.finalStates || []), [dfa?.finalStates]);
  const unreachableSet = useMemo(() => new Set(unreachableStates), [unreachableStates]);

  // Initial circular layout
  useEffect(() => {
    if (!states || states.length === 0) {
      setPositions({});
      return;
    }

    const newPos = {};
    const n = states.length;
    const centerX = 360;
    const centerY = height / 2;
    const radius = Math.min(220, Math.max(120, n * 38));

    if (n === 1) {
      newPos[states[0]] = { x: centerX, y: centerY };
    } else {
      states.forEach((state, i) => {
        // Position start state to the left if possible
        const angle = (2 * Math.PI * i) / n - Math.PI;
        newPos[state] = {
          x: Math.round(centerX + radius * Math.cos(angle)),
          y: Math.round(centerY + radius * Math.sin(angle)),
        };
      });
    }

    setPositions(newPos);
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }, [dfa?.states?.join(','), height]);

  // Group transitions between pairs of nodes
  // Map "from->to" -> [symbols]
  const edgeGroups = useMemo(() => {
    const groups = new Map();
    states.forEach((from) => {
      const stateTrans = transitions[from] || {};
      alphabet.forEach((sym) => {
        const to = stateTrans[sym];
        if (to && states.includes(to)) {
          const key = `${from}==>${to}`;
          if (!groups.has(key)) {
            groups.set(key, { from, to, symbols: [] });
          }
          groups.get(key).symbols.push(sym);
        }
      });
    });
    return Array.from(groups.values());
  }, [states, alphabet, transitions]);

  // Pan handlers
  const handleMouseDown = (e) => {
    // Only start pan if clicking directly on background SVG
    if (e.target === svgRef.current || e.target.tagName === 'svg' || e.target.id === 'canvas-bg') {
      setIsPanning(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isPanning) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    } else if (draggingNode && positions[draggingNode]) {
      // Calculate new position inside SVG space
      const rect = svgRef.current.getBoundingClientRect();
      const mouseX = (e.clientX - rect.left - pan.x) / zoom;
      const mouseY = (e.clientY - rect.top - pan.y) / zoom;

      setPositions((prev) => ({
        ...prev,
        [draggingNode]: {
          x: Math.round(mouseX - nodeDragOffset.x),
          y: Math.round(mouseY - nodeDragOffset.y),
        },
      }));
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggingNode(null);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    setZoom((prev) => Math.max(0.4, Math.min(2.5, prev * zoomFactor)));
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Node drag handler
  const handleNodeMouseDown = (e, state) => {
    e.stopPropagation();
    const pos = positions[state] || { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - pan.x) / zoom;
    const mouseY = (e.clientY - rect.top - pan.y) / zoom;

    setDraggingNode(state);
    setNodeDragOffset({
      x: mouseX - pos.x,
      y: mouseY - pos.y,
    });
  };

  const NODE_RADIUS = 28;

  return (
    <div className={`relative border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm flex flex-col ${className}`}>
      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
        <div className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <span>{title}</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-normal">
            {states.length} states
          </span>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))}
            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.4, z - 0.15))}
            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={resetView}
            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            title="Reset View"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="text-[10px] text-slate-400 font-mono ml-1">
            {Math.round(zoom * 100)}%
          </span>
        </div>
      </div>

      {/* Interactive SVG Area */}
      <div className="relative flex-1 bg-slate-50/50 dark:bg-slate-950/40 cursor-grab active:cursor-grabbing select-none overflow-hidden">
        <svg
          ref={svgRef}
          className="w-full h-full block"
          style={{ minHeight: `${height}px` }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        >
          <defs>
            {/* Arrowhead marker for normal edges */}
            <marker
              id="arrowhead"
              markerWidth="8"
              markerHeight="6"
              refX="8"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" className="fill-slate-500 dark:fill-slate-400" />
            </marker>

            {/* Active / Highlighted arrowhead */}
            <marker
              id="arrowhead-active"
              markerWidth="9"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 9 3.5, 0 7" className="fill-blue-600 dark:fill-blue-400" />
            </marker>

            {/* Start state arrow marker */}
            <marker
              id="arrowhead-start"
              markerWidth="8"
              markerHeight="6"
              refX="8"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" className="fill-emerald-600 dark:fill-emerald-400" />
            </marker>
          </defs>

          {/* Background rect for receiving pan clicks */}
          <rect id="canvas-bg" width="100%" height="100%" fill="transparent" />

          {/* Transform group for pan & zoom */}
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* 1. EDGES */}
            {edgeGroups.map(({ from, to, symbols }) => {
              const pFrom = positions[from];
              const pTo = positions[to];
              if (!pFrom || !pTo) return null;

              const isSelfLoop = from === to;
              const hasReciprocal = edgeGroups.some(e => e.from === to && e.to === from && from !== to);
              const label = symbols.join(', ');

              const isActive = activeTransition &&
                activeTransition.from === from &&
                activeTransition.to === to &&
                symbols.includes(activeTransition.symbol);

              if (isSelfLoop) {
                // Self-loop bezier curve above the node
                const loopRadius = 32;
                const x = pFrom.x;
                const y = pFrom.y - NODE_RADIUS;

                const pathD = `M ${x - 12} ${y} C ${x - 36} ${y - loopRadius * 1.5}, ${x + 36} ${y - loopRadius * 1.5}, ${x + 12} ${y}`;

                return (
                  <g key={`${from}-loop`} className="transition-all">
                    <path
                      d={pathD}
                      fill="none"
                      className={`${
                        isActive
                          ? 'stroke-blue-600 dark:stroke-blue-400 stroke-[2.5] animate-dash'
                          : 'stroke-slate-400 dark:stroke-slate-600 stroke-[1.8]'
                      }`}
                      markerEnd={isActive ? 'url(#arrowhead-active)' : 'url(#arrowhead)'}
                    />
                    {/* Label background badge */}
                    <rect
                      x={x - 14}
                      y={y - loopRadius * 1.3 - 10}
                      width={28}
                      height={18}
                      rx={4}
                      className="fill-white dark:fill-slate-800 stroke-slate-200 dark:stroke-slate-700"
                    />
                    <text
                      x={x}
                      y={y - loopRadius * 1.3 + 3}
                      textAnchor="middle"
                      className={`text-[11px] font-mono font-medium ${
                        isActive ? 'fill-blue-600 dark:fill-blue-400 font-bold' : 'fill-slate-700 dark:fill-slate-200'
                      }`}
                    >
                      {label}
                    </text>
                  </g>
                );
              }

              // Normal or curved edge between distinct nodes
              const dx = pTo.x - pFrom.x;
              const dy = pTo.y - pFrom.y;
              const dist = Math.hypot(dx, dy);
              if (dist === 0) return null;

              const ux = dx / dist;
              const uy = dy / dist;

              // If reciprocal exists, curve edge to prevent overlap
              const curveOffset = hasReciprocal ? 30 : 0;
              const midX = (pFrom.x + pTo.x) / 2 - uy * curveOffset;
              const midY = (pFrom.y + pTo.y) / 2 + ux * curveOffset;

              // Start and end contact points on circle perimeter
              const startX = pFrom.x + ux * NODE_RADIUS;
              const startY = pFrom.y + uy * NODE_RADIUS;
              const endX = pTo.x - ux * (NODE_RADIUS + 3);
              const endY = pTo.y - uy * (NODE_RADIUS + 3);

              const edgePath = hasReciprocal
                ? `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`
                : `M ${startX} ${startY} L ${endX} ${endY}`;

              const labelX = hasReciprocal ? midX : (pFrom.x + pTo.x) / 2;
              const labelY = hasReciprocal ? midY : (pFrom.y + pTo.y) / 2;

              return (
                <g key={`${from}->${to}`} className="transition-all">
                  <path
                    d={edgePath}
                    fill="none"
                    className={`${
                      isActive
                        ? 'stroke-blue-600 dark:stroke-blue-400 stroke-[2.5] animate-dash'
                        : 'stroke-slate-400 dark:stroke-slate-600 stroke-[1.8]'
                    }`}
                    markerEnd={isActive ? 'url(#arrowhead-active)' : 'url(#arrowhead)'}
                  />

                  {/* Label bubble */}
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={-14}
                      y={-10}
                      width={28}
                      height={20}
                      rx={4}
                      className="fill-white dark:fill-slate-800 stroke-slate-200 dark:stroke-slate-700 shadow-sm"
                    />
                    <text
                      textAnchor="middle"
                      y={4}
                      className={`text-[11px] font-mono font-medium ${
                        isActive ? 'fill-blue-600 dark:fill-blue-400 font-bold' : 'fill-slate-700 dark:fill-slate-300'
                      }`}
                    >
                      {label}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* 2. NODES */}
            {states.map((state) => {
              const pos = positions[state];
              if (!pos) return null;

              const isStart = state === startState;
              const isFinal = finalSet.has(state);
              const isActive = state === activeState;
              const isHighlighted = highlightStates.includes(state);
              const isUnreachable = unreachableSet.has(state);

              return (
                <g
                  key={state}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onMouseDown={(e) => handleNodeMouseDown(e, state)}
                  className="cursor-move group"
                >
                  {/* Start state arrow */}
                  {isStart && (
                    <g transform={`translate(${-NODE_RADIUS - 36}, 0)`}>
                      <line
                        x1={0}
                        y1={0}
                        x2={28}
                        y2={0}
                        className="stroke-emerald-600 dark:stroke-emerald-400 stroke-[2.5]"
                        markerEnd="url(#arrowhead-start)"
                      />
                      <text
                        x={-6}
                        y={4}
                        textAnchor="end"
                        className="text-[10px] font-bold fill-emerald-600 dark:fill-emerald-400 tracking-wider"
                      >
                        START
                      </text>
                    </g>
                  )}

                  {/* Active node pulsing halo */}
                  {isActive && (
                    <circle
                      r={NODE_RADIUS + 8}
                      className="fill-blue-500/20 stroke-blue-500 stroke-2 animate-ping"
                    />
                  )}

                  {/* Outer circle */}
                  <circle
                    r={NODE_RADIUS}
                    className={`transition-colors shadow-md ${
                      isUnreachable
                        ? 'fill-rose-50 dark:fill-rose-950/40 stroke-rose-400 stroke-[2] stroke-dashed'
                        : isActive
                        ? 'fill-blue-100 dark:fill-blue-900/60 stroke-blue-600 dark:stroke-blue-400 stroke-[2.5]'
                        : isHighlighted
                        ? 'fill-amber-100 dark:fill-amber-900/50 stroke-amber-500 stroke-[2.5]'
                        : 'fill-white dark:fill-slate-800 stroke-slate-700 dark:stroke-slate-300 stroke-[2] hover:stroke-blue-500'
                    }`}
                  />

                  {/* Inner double circle for Final / Accepting state */}
                  {isFinal && (
                    <circle
                      r={NODE_RADIUS - 6}
                      fill="none"
                      className={`transition-colors ${
                        isUnreachable
                          ? 'stroke-rose-400 stroke-[1.8]'
                          : isActive
                          ? 'stroke-blue-600 dark:stroke-blue-400 stroke-[2]'
                          : isHighlighted
                          ? 'stroke-amber-500 stroke-[2]'
                          : 'stroke-slate-700 dark:stroke-slate-300 stroke-[1.8]'
                      }`}
                    />
                  )}

                  {/* State label */}
                  <text
                    textAnchor="middle"
                    y={5}
                    className={`text-xs font-mono font-semibold pointer-events-none select-none ${
                      isUnreachable
                        ? 'fill-rose-700 dark:fill-rose-300'
                        : isActive
                        ? 'fill-blue-700 dark:fill-blue-200 font-bold'
                        : isHighlighted
                        ? 'fill-amber-800 dark:fill-amber-200 font-bold'
                        : 'fill-slate-800 dark:fill-slate-100'
                    }`}
                  >
                    {state}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Floating Controls hint */}
        <div className="absolute bottom-2 right-2 px-2 py-1 rounded bg-slate-900/60 text-white text-[10px] backdrop-blur-sm pointer-events-none">
          Drag nodes \u2022 Drag background to pan \u2022 Scroll to zoom
        </div>
      </div>
    </div>
  );
}

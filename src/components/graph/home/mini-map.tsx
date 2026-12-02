// The connections map drawn small in the middle of home.

import { useEffect, useMemo, useRef } from "react";
import {
  TransformComponent,
  TransformWrapper,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";

import { MEDIA, WORKS } from "@/data/works";
import { DEFAULT_VISIBLE_GROUPS, type Grouping } from "@/lib/graph/groups";
import { canvasSize, computeLayout, pointToPx } from "@/lib/graph/layout";
import { graphForView } from "@/lib/graph/relations";
import { useI18n } from "@/lib/i18n";
import { motionMs } from "@/lib/motion";
import { useSize } from "@/lib/use-size";
import { useWide } from "@/lib/use-wide";
import { cn } from "@/lib/utils";

import { Poster } from "../poster";

// The map the works open on, MCU alone, as laid out there.
const MAP_GROUPING: Grouping = {
  by: "franchise",
  visible: new Set(DEFAULT_VISIBLE_GROUPS.franchise),
};

const mapLayout = () => {
  const graph = graphForView(MEDIA, MAP_GROUPING);
  const layout = computeLayout("recommended", MAP_GROUPING, graph, "poster");
  return { graph, layout, canvas: canvasSize(layout) };
};

// How large the map's posters are drawn here at first, against the map's
// own.
const MAP_SCALE = 0.45;

// Where the opening work sits, top to bottom: the middle.
const MAP_FOCUS_Y = 0.5;

const AVENGERS = WORKS.find((w) => w.thread === "avengers");

// The map fades out toward its edges, under the readouts either side, the
// scale above and the globe below.
const MAP_MASK = {
  maskImage:
    "linear-gradient(to right, transparent, black 8%, black 92%, transparent), linear-gradient(to bottom, transparent, black 8%, black 80%, transparent)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
} as const;

// The connections map, as the map draws it, to move about in: drag to pan,
// the wheel or a pinch to zoom (on a phone, two fingers). Posters and lines, watched ones lit, the
// open card's work marked; a poster opens its card. It opens where the map
// itself does, at the Avengers.
export function MiniMap({
  watched,
  selectedId,
  onOpen,
}: {
  watched: ReadonlySet<string>;
  selectedId: string | null;
  onOpen: (id: string) => void;
}) {
  const { titleOf } = useI18n();
  const { graph, layout, canvas } = useMemo(() => mapLayout(), []);
  const ref = useRef<HTMLDivElement>(null);
  const size = useSize(ref);
  const transform = useRef<ReactZoomPanPinchRef | null>(null);
  const wide = useWide();
  // The open card's work and those just before and after it.
  const related = new Set(
    selectedId
      ? [
          selectedId,
          ...(graph.incoming.get(selectedId) ?? []),
          ...(graph.outgoing.get(selectedId) ?? []),
        ]
      : [],
  );
  // Where a press began: a drag that ends on a poster doesn't open it.
  const pressed = useRef({ x: 0, y: 0 });
  const { width: w, height: h } = layout.metrics.node;
  const at = (id: string) => {
    const point = layout.positions.get(id);
    return point && pointToPx(point, canvas);
  };
  const opening = (AVENGERS && at(AVENGERS.id)) || { x: canvas.width / 2, y: canvas.height / 2 };
  // A card opened anywhere on home brings its work to the middle.
  useEffect(() => {
    const ref = transform.current;
    const point = selectedId ? layout.positions.get(selectedId) : undefined;
    if (!ref || !point || size.width === 0) return;
    const { x, y } = pointToPx(point, canvas);
    const { scale } = ref.instance.state;
    ref.setTransform(size.width / 2 - x * scale, size.height / 2 - y * scale, scale, motionMs(450));
  }, [selectedId, layout, canvas, size.width, size.height]);
  const works = graph.works.flatMap((work) => {
    const p = at(work.id);
    return p ? [{ work, ...p }] : [];
  });
  const edges = graph.edges.flatMap((edge) => {
    const from = at(edge.from);
    const to = at(edge.to);
    return from && to ? [{ kind: edge.kind, from, to, fromId: edge.from, toId: edge.to }] : [];
  });

  return (
    <div
      ref={ref}
      style={MAP_MASK}
      onPointerDownCapture={(event) => {
        pressed.current = { x: event.clientX, y: event.clientY };
      }}
      className="relative h-80 w-full shrink-0 touch-pan-y lg:absolute lg:-inset-x-6 lg:top-10 lg:bottom-[36%] lg:size-auto lg:cursor-grab lg:touch-none lg:active:cursor-grabbing xl:-inset-x-8"
    >
      {size.width > 0 && (
        <TransformWrapper
          minScale={0.15}
          maxScale={1.2}
          initialScale={MAP_SCALE}
          onInit={(ref) => {
            transform.current = ref;
          }}
          initialPositionX={size.width / 2 - opening.x * MAP_SCALE}
          initialPositionY={size.height * MAP_FOCUS_Y - opening.y * MAP_SCALE}
          limitToBounds={false}
          centerOnInit={false}
          doubleClick={{ disabled: true }}
          wheel={{ step: 0.04 }}
          // On a phone one finger scrolls the page past it; two pinch and
          // move it.
          panning={{ disabled: !wide }}
        >
          <TransformComponent wrapperClass="!size-full" contentClass="!items-start">
            <div className="relative" style={{ width: canvas.width, height: canvas.height }}>
              <svg
                width={canvas.width}
                height={canvas.height}
                aria-hidden
                className="pointer-events-none absolute inset-0 text-foreground"
              >
                {edges.map(({ fromId, toId, from, to, kind }) => {
                  const lit = selectedId !== null && (fromId === selectedId || toId === selectedId);
                  const seen = watched.has(fromId) && watched.has(toId);
                  const y1 = from.y + h / 2;
                  const y2 = to.y - h / 2;
                  const mid = (y1 + y2) / 2;
                  return (
                    <path
                      key={`${fromId}-${toId}`}
                      d={
                        y2 > y1
                          ? `M${from.x} ${y1}V${mid}H${to.x}V${y2}`
                          : `M${from.x} ${y1}L${to.x} ${y2}`
                      }
                      fill="none"
                      stroke={lit || seen ? "var(--marquee)" : "currentColor"}
                      strokeOpacity={lit ? 0.95 : seen ? 0.6 : 0.16}
                      strokeWidth={lit ? 4 : 2.5}
                      strokeDasharray={kind === "reference" ? "8 8" : undefined}
                    />
                  );
                })}
              </svg>
              {works.map(({ work, x, y }) => {
                const seen = watched.has(work.id);
                const picked = work.id === selectedId;
                const near = related.has(work.id);
                return (
                  <button
                    key={work.id}
                    type="button"
                    tabIndex={-1}
                    aria-label={titleOf(work)}
                    title={titleOf(work)}
                    onClick={(event) => {
                      const moved = Math.hypot(
                        event.clientX - pressed.current.x,
                        event.clientY - pressed.current.y,
                      );
                      if (moved < 6) onOpen(work.id);
                    }}
                    className={cn(
                      "absolute overflow-hidden rounded-md ring-1 transition-[opacity,box-shadow] hover:opacity-100 hover:ring-marquee",
                      picked
                        ? "opacity-100 shadow-[0_0_24px_var(--marquee)] ring-4 ring-marquee"
                        : near
                          ? "opacity-100 ring-2 ring-marquee"
                          : selectedId
                            ? "opacity-25 ring-tint/15"
                            : seen
                              ? "opacity-100 ring-2 ring-marquee/70"
                              : "opacity-40 ring-tint/20",
                    )}
                    style={{ left: x - w / 2, top: y - h / 2, width: w, height: h }}
                  >
                    <Poster work={work} compact />
                  </button>
                );
              })}
            </div>
          </TransformComponent>
        </TransformWrapper>
      )}
    </div>
  );
}

import { getSeverityStyle } from '../utils/formatters';

/**
 * Interactive annotated image viewer showing normalized bounding boxes and
 * segmentation polygons. Clicking a region selects that damage item.
 */
export default function DamageOverlayCanvas({
  imageUrl,
  detections = [],
  selectedId,
  onSelect,
  showMasks = true,
}) {
  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt="Vehicle inspection"
          className="w-full h-auto max-h-[480px] object-contain mx-auto block"
        />
      ) : (
        <div className="h-72 flex items-center justify-center text-slate-400 text-sm px-6 text-center">
          Sample inspection preview (no uploaded photo attached to seed record). Upload a photo in New
          Inspection to view live annotated bounding boxes & masks.
        </div>
      )}

      {imageUrl && (
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {detections.map((det, idx) => {
            const key = det._id || `${idx}`;
            const style = getSeverityStyle(det.severity);
            const isSelected = selectedId === key;
            const bx = (det.bbox?.x || 0) * 1000;
            const by = (det.bbox?.y || 0) * 1000;
            const bw = (det.bbox?.width || 0.15) * 1000;
            const bh = (det.bbox?.height || 0.15) * 1000;
            const polyPoints = (det.polygon || [])
              .map(([px, py]) => `${px * 1000},${py * 1000}`)
              .join(' ');

            return (
              <g
                key={key}
                className="pointer-events-auto cursor-pointer"
                onClick={() => onSelect?.(key)}
              >
                {showMasks && polyPoints && (
                  <polygon
                    points={polyPoints}
                    fill={style.fill}
                    stroke={style.stroke}
                    strokeWidth={isSelected ? 6 : 3}
                  />
                )}
                <rect
                  x={bx}
                  y={by}
                  width={bw}
                  height={bh}
                  fill={showMasks && polyPoints ? 'transparent' : style.fill}
                  stroke={style.stroke}
                  strokeWidth={isSelected ? 7 : 4}
                  strokeDasharray={det.uncertain ? '12 8' : undefined}
                  rx="8"
                />
                <rect x={bx} y={Math.max(0, by - 38)} width={260} height={34} rx="6" fill={style.stroke} />
                <text
                  x={bx + 10}
                  y={Math.max(24, by - 14)}
                  fill="#FFFFFF"
                  fontSize="22"
                  fontWeight="700"
                >
                  {`${det.part}: ${det.damageType} (${Math.round((det.confidence || 0) * 100)}%)`}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

export default function WatermarkedImage({ src, alt }) {
  return (
    <div className="inline-block relative max-w-sm">
      <img
        src={src}
        alt={alt}
        className="max-w-sm max-h-80 rounded-t-lg border border-cyan-800 object-contain block"
      />
      {/* Watermark bar */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-black/90 border border-t-0 border-cyan-800 rounded-b-lg">
        {/* Roma flag SVG */}
        <svg viewBox="0 0 30 20" width="30" height="20" xmlns="http://www.w3.org/2000/svg" className="rounded-sm flex-shrink-0">
          <rect width="30" height="10" fill="#0072CE" />
          <rect y="10" width="30" height="10" fill="#00A650" />
          <circle cx="15" cy="10" r="5" stroke="#D40000" strokeWidth="1.5" fill="none" />
          <circle cx="15" cy="10" r="1.5" fill="#D40000" />
          {[0,45,90,135].map(angle => (
            <line
              key={angle}
              x1={15 + 3.5 * Math.cos((angle * Math.PI) / 180)}
              y1={10 + 3.5 * Math.sin((angle * Math.PI) / 180)}
              x2={15 - 3.5 * Math.cos((angle * Math.PI) / 180)}
              y2={10 - 3.5 * Math.sin((angle * Math.PI) / 180)}
              stroke="#D40000"
              strokeWidth="0.8"
            />
          ))}
        </svg>
        <span className="text-[11px] font-bold text-white tracking-widest uppercase">
          Johan
        </span>
      </div>
    </div>
  );
}
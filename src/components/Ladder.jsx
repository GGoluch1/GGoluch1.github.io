// A column of sequence bars scrolling past, after the MAGI's sync screen.
const ROWS = 14;
// Two copies of the rows, so scrolling by half the list loops seamlessly.
const LIST = Array.from({ length: ROWS * 2 }, (_, i) => i % ROWS);

export default function Ladder({ red = false, className = "", style }) {
  const bar = `h-3 w-14 border-l-4 border-yellow ${red ? "bg-nerv" : "bg-lime"}`;
  return (
    <div aria-hidden="true" className={`overflow-hidden fade-y ${className}`} style={style}>
      <ul className="magi-scroll-y border-l border-magi/60 pl-2">
        {LIST.map((i, k) => (
          <li key={k} className="flex h-11 items-center gap-2 font-cond text-[10px] tracking-wider text-magi">
            <span className={`magi-flicker -skew-y-[25deg] ${bar}`} style={{ animationDelay: `${(i * 0.7) % 5}s` }} />
            <span className="w-14">{red ? `MT-${2353 + i}` : `MT-0${1353 + i}`}</span>
            <span className={`skew-y-[25deg] ${bar}`} />
            {red && i % 3 === 0 && <span className="bg-nerv px-1 text-void">SYNC</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

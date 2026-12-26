import { useId } from "react";
import { catalog as E, type Rack } from "./model";
import { seq, owner, active } from "./engine";
export function portX(k: number, i: number) {
  let n = E[k].n,
    m = Math.min(24, n);
  return (
    (k === 0 || k === 19 ? 40 : k === 1 || k === 8 ? 75 : 165) +
    (i % m) * (m === 24 ? 14.4 : m > 12 ? 17 : 24) +
    Math.floor((i % m) / 6) * 4
  );
}
export function Face({
  k,
  rear = false,
  on = true,
}: {
  k: number;
  rear?: boolean;
  on?: boolean;
}) {
  const id = useId(),
    e = E[k],
    h = 44 * e.u,
    light = [1, 3, 4, 8, 14, 17, 18].includes(k),
    disk = [5, 10, 11].includes(k),
    power = k === 6 || k === 15,
    led = on ? "#75fa87" : "#464e53",
    metal = light
      ? ["#f9fbfc", "#bcc7d2", "#8b98a6"]
      : ["#536171", "#28303b", "#141b25"];
  return (
    <svg
      aria-label={"Ilustración · " + e.name}
      viewBox={"0 0 480 " + h}
      preserveAspectRatio="none"
      width="100%"
      height="100%"
    >
      <defs>
        <linearGradient id={id} x2="0%" y2="100%">
          {metal.map((c, i) => (
            <stop
              key={i}
              offset={i === 1 ? "32%" : i ? "100%" : "0%"}
              stopColor={c}
            />
          ))}
        </linearGradient>
        <pattern
          id={id + "a"}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.7" fill="#060a0f" />
        </pattern>
      </defs>
      <rect
        y="1"
        width="480"
        height={h - 2}
        rx="3"
        fill={"url(#" + id + ")"}
        stroke="#05090f"
        strokeWidth="2"
      />
      {[9, 471].map((x) => (
        <g key={x}>
          <rect x={x - 7} y="3" width="14" height={h - 6} rx="2" fill="#0003" />
          {[9, h - 9].map((y) => (
            <g key={y}>
              <circle cx={x} cy={y} r="4" fill="#acb7c0" stroke="#202735" />
              <path
                d={`M${x - 3} ${y}h6m-3 -3v6`}
                stroke="#252930"
                strokeWidth="1.3"
              />
            </g>
          ))}
        </g>
      ))}
      {rear && [0, 19].includes(k) ? (
        <>
          {seq(24).map((i) => (
            <g key={i} transform={"translate(" + (24 + i * 18) + ",9)"}>
              <rect width="16" height="28" rx="2" fill="#e2e7ed" />
              {["#259657", "#c5752d", "#2676ac", "#7a493b"].map((color, j) => (
                <rect
                  key={j}
                  x="3"
                  y={2 + j * 6}
                  width="10"
                  height="4"
                  fill={color}
                />
              ))}
            </g>
          ))}
        </>
      ) : rear && e.w ? (
        <>
          {disk &&
            seq(e.n).map((i) => (
              <rect
                key={i}
                x={300 + i * 16}
                y={h / 2 - 8}
                width="14"
                height="16"
                fill="#080d16"
                stroke="#97aabb"
              />
            ))}
          {seq(4).map((i) => (
            <g key={i} transform={`translate(${62 + i * 75},${h / 2})`}>
              <circle r={Math.min(32, h * 0.42)} fill="#0b1119" />
              {seq(5).map((t) => (
                <circle
                  key={t}
                  r={(t + 1) * Math.min(6, h * 0.07)}
                  fill="none"
                  stroke="#626c7a"
                  strokeWidth="2"
                />
              ))}
            </g>
          ))}
          <rect
            x="370"
            y={h / 2 - 13}
            width="42"
            height="26"
            rx="4"
            fill="#090c10"
            stroke="#81868a"
          />
          <text x="379" y={h / 2 + 4} fill="white" fontSize="12">
            ∣ ∣ ∣
          </text>
        </>
      ) : disk ? (
        <>
          {seq(12).map((i) => (
            <g
              key={i}
              transform={`translate(${40 + (i % 6) * 66},${8 + Math.floor(i / 6) * 37})`}
            >
              <rect
                width="63"
                height="34"
                rx="2"
                fill="#121922"
                stroke="#76828b"
              />
              <rect
                x="3"
                y="3"
                width="46"
                height="28"
                fill={"url(#" + id + "a)"}
              />
              <rect x="51" y="3" width="8" height="27" fill="#566273" />
              <rect x="53" y="6" width="4" height="7" fill={led} />
            </g>
          ))}
          <circle cx="448" cy="28" r="5" fill={led} />
        </>
      ) : power ? (
        <>
          <rect
            x="22"
            y="9"
            width="436"
            height={h - 18}
            fill={"url(#" + id + "a)"}
          />
          <rect
            x="150"
            y={h / 2 - 28}
            width="178"
            height="56"
            rx="6"
            fill="#161e28"
            stroke="#505965"
          />
          <text
            x="161"
            y={h / 2 + 4}
            fontSize="13"
            fontWeight="bold"
            fill="white"
          >
            {k === 6 ? "UPS" : "BAT"}
          </text>
          <rect
            x="204"
            y={h / 2 - 18}
            width="79"
            height="36"
            fill={on ? "#125992" : "#10151a"}
          />
          {on && (
            <text x="219" y={h / 2 + 6} fontSize="16" fill="#94edff">
              100%
            </text>
          )}
          <circle
            cx="306"
            cy={h / 2}
            r="9"
            fill="#202632"
            stroke={led}
            strokeWidth="3"
          />
        </>
      ) : k === 2 ? (
        <>
          {seq(13).map((i) => (
            <rect
              key={i}
              x={27 + i * 33}
              y="5"
              width="27"
              height="34"
              rx="5"
              fill="#070c11"
              stroke="#505762"
              strokeWidth="2"
            />
          ))}
          <rect
            x="19"
            width="442"
            y="17"
            height="10"
            rx="3"
            fill="#2b323d"
            stroke="#101418"
          />
        </>
      ) : k === 7 || k === 21 ? (
        <>
          <rect
            x="26"
            y="7"
            width="22"
            height="30"
            fill="#c03f34"
            stroke="#12161b"
            strokeWidth="4"
          />
          {seq(8).map((i) => (
            <g key={i} transform={"translate(" + (68 + 49 * i) + ",22)"}>
              <rect
                width="39"
                height="32"
                y="-16"
                rx="3"
                fill="#0e1218"
                stroke="#646f7b"
              />
              <path
                d="M12 -6v9m14 -9v9m-9 5h5"
                stroke="black"
                strokeWidth="4"
              />
            </g>
          ))}
        </>
      ) : e.n ? (
        <>
          {light && (
            <>
              <text
                x="25"
                y="20"
                fontSize="10"
                fontWeight="900"
                fill={k === 4 ? "#b32f2c" : "#243a4a"}
              >
                {k === 4
                  ? "FIREWALL"
                  : k === 3
                    ? "ROUTER"
                    : k === 1
                      ? "PoE+"
                      : "LAN"}
              </text>
              {seq(5).map((i) => (
                <circle
                  key={i}
                  cx={27 + i * 7}
                  cy="29"
                  r="2.6"
                  fill={led}
                  stroke="#41564d"
                />
              ))}
            </>
          )}
          {seq(e.n).map((i) => (
            <g
              key={i}
              transform={`translate(${portX(k, i)},${e.n > 24 ? 12 + Math.floor(i / 24) * 19 : h / 2 + 2})`}
            >
              {e.n <= 24 && (
                <text
                  y="-10"
                  textAnchor="middle"
                  fontSize="7"
                  fill={light ? "#222" : "#eee"}
                >
                  {i + 1}
                </text>
              )}
              <rect
                x="-7"
                y="-8"
                width="14"
                height="15"
                rx="1"
                fill={k === 9 ? "#157bea" : "#090e14"}
                stroke={light ? "#505664" : "#8897a6"}
              />
              <path
                d="M-4 4h8"
                stroke="#c4a357"
                strokeWidth="2"
                strokeDasharray="1 1"
              />
              <rect x="-3" y="-8" width="6" height="3" fill="#384453" />
              {light && e.n <= 24 && (
                <rect
                  y="9"
                  x="-4"
                  width="6"
                  height="2.5"
                  fill={i % 3 ? led : "#455057"}
                />
              )}
            </g>
          ))}
          {light &&
            [1, 8, 14].includes(k) &&
            [432, 446].map((x) => (
              <rect
                key={x}
                x={x}
                y="14"
                width="13"
                height="19"
                fill="#161d29"
                stroke="#666"
              />
            ))}
        </>
      ) : (
        <rect
          x="24"
          width="430"
          y="8"
          height="28"
          fill={k === 20 ? "#b57742" : "#222934"}
        />
      )}
    </svg>
  );
}
export function Wires({
  r,
  animate,
  rear,
}: {
  r: Rack;
  animate: boolean;
  rear: boolean;
}) {
  function xy(a: string) {
    let p = owner(r, a)!,
      i = Number(a.split("/")[1].replace("RJ45", "").replace(/^\D+/, "")) - 1;
    return [
      a.includes("RJ45")
        ? portX(p.k, i)
        : rear && p.k === 7 && a.includes("OUT")
          ? 87 + i * 49
          : rear
            ? 390
            : 430,
      (r.size - p.y + 1 - E[p.k].u / 2) * 44 + 2,
    ];
  }
  return (
    <svg
      className="wires"
      viewBox={"0 0 480 " + r.size * 44}
      preserveAspectRatio="none"
    >
      {r.links.map(({ a, b, color, type }, i) => {
        let tail = [5, 10, 11].includes(owner(r, b)?.k ?? -1),
          head = [5, 10, 11].includes(owner(r, a)?.k ?? -1);
        if (
          !owner(r, a) ||
          !owner(r, b) ||
          rear !== ["Alimentación", "Tierra"].includes(type)
        )
          return null;
        let [x, y] = xy(a),
          [u, v] = xy(b),
          bend = type === "RJ45" ? 25 + (i % 4) * 8 : 45,
          live = active(r, a) && active(r, b);
        if (y > v) {
          [x, u] = [u, x];
          [y, v] = [v, y];
        }
        let d = `M${x} ${y} C${x} ${y + 32} ${x + bend} ${y + 36} ${x + bend} ${(y + v) / 2} S${u} ${v - 26} ${u} ${v}`;
        if (tail || head) {
          let [sx, sy] = tail ? xy(a) : xy(b);
          x = sx;
          y = sy;
          u = 474;
          v = sy + 22;
          d = `M${x} ${y} C${x} ${y + 28} 425 ${v} ${u} ${v}`;
        } else if (Math.abs(y - v) < 50)
          d = `M${x} ${y} C${x} ${y + 24} ${u} ${v - 24} ${u} ${v}`;
        else if (Math.abs(u - x) > 85)
          d = `M${x} ${y} C${x} ${y + 38} ${u} ${v - 38} ${u} ${v}`;
        return (
          <g key={a} opacity={live ? 1 : 0.35}>
            <path d={d} stroke="#030810aa" strokeWidth="8" fill="none" />
            <path d={d} stroke={color} strokeWidth="5.5" fill="none" />
            <path
              d={d}
              className={animate && live ? "flow" : ""}
              stroke="#ffffff66"
              fill="none"
              strokeWidth="1.4"
            />
            {[
              [x, y],
              [u, v],
            ].map(([s, t], j) => (
              <rect
                key={j}
                x={s - 5}
                y={t - 6}
                width="10"
                height="13"
                rx="2"
                fill={color}
                stroke="#091428"
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

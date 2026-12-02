import { dateOf, type Deposit } from "./data";
import { useHeroData } from "./hero-data";
import { color, Dot, fieldNames, Indicator, IndicatorGroup, pt, radius, type } from "./parts";

// A deposit opened from Deposits (a day in the calendar, or a row in the list), as the app's
// deposit drawer: its number and date, the fields it holds, then each line in full under its field,
// with the focus area it went to. A day with more than one shows them all, newest first.

export function DepositView({ deposits }: { deposits: Deposit[] }) {
  const { dotOf } = useHeroData();
  const first = deposits[0];
  return (
    <>
      <p className="px-[2px]" style={type.heading}>
        {dateOf(first)}
        {first.month === "Sep" && first.day === 30 ? " · Today" : ""}
      </p>
      <p className="mt-[3px] mb-[14px] px-[2px]" style={{ ...type.footnote, color: color.muted }}>
        {deposits.length === 1 ? `Deposit #${first.seq}` : `${deposits.length} deposits`}
      </p>
      <div className="flex flex-col" style={{ gap: pt(6) }}>
        {deposits.map((d) => (
          <article key={d.seq} className="flex flex-col" style={{ gap: pt(14), padding: pt(14), borderRadius: radius, background: color.tile }}>
            <div className="flex items-center justify-between" style={{ ...type.caption, color: color.muted }}>
              <IndicatorGroup fields={d.lines.map((l) => l.field)} />
              {deposits.length > 1 && <span>#{d.seq}</span>}
            </div>
            {d.lines.map((line) => (
              <div key={line.field} className="flex flex-col" style={{ gap: pt(6) }}>
                <span className="flex items-center" style={{ gap: pt(6), ...type.footnote, color: color.muted }}>
                  <Indicator field={line.field} state="banked" size={16} />
                  {fieldNames[line.field]}
                  <span aria-hidden>·</span>
                  <Dot fill={dotOf(line.area)} />
                  {line.area}
                </span>
                <p style={type.entry}>{line.text}</p>
              </div>
            ))}
          </article>
        ))}
      </div>
    </>
  );
}

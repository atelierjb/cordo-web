import { TileButton } from "./ui";
import { appStoreUrl, freeTrialMonths, minimumIos } from "@/content/site";

/**
 * The call to action now the app is out: the tile button to its App Store page, with what it costs to
 * try and what it runs on underneath. Where the launch sign-up (notify-me.tsx) was: centred in a
 * hero, set left in the footer (`align`). On night the button is light, on the pale ground ink
 * (ui.tsx › TileButton takes its colours from the theme).
 */
export function GetTheApp({ align = "center" }: { align?: "center" | "start" }) {
  const trial = freeTrialMonths === 1 ? "a month" : `${freeTrialMonths} months`;
  return (
    <div className={`flex w-full max-w-[360px] flex-col gap-3 ${align === "center" ? "items-center text-center" : "items-start"}`}>
      <TileButton href={appStoreUrl}>Download on the App Store</TileButton>
      <p className="text-[13px] leading-[1.4] text-muted-strong">
        Free for {trial}. For iPhone, iOS {minimumIos} or later.
      </p>
    </div>
  );
}

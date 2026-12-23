import { Bank, Briefcase, ChartLineUp, Gift, HandCoins, Headset, Lightning, Package, Password, QrCode, Siren, WarningOctagon, type Icon } from "@phosphor-icons/react";
import type { ScamType } from "../engine/types";

const MAP: Record<ScamType, Icon> = {
  kyc: Bank,
  upi: QrCode,
  "digital-arrest": Siren,
  job: Briefcase,
  investment: ChartLineUp,
  lottery: Gift,
  courier: Package,
  electricity: Lightning,
  loan: HandCoins,
  "customer-care": Headset,
  otp: Password,
  sextortion: WarningOctagon,
};

/** A two-tone icon for each kind of scam, tinted with the theme's accent. */
export function ScamIcon({ type, size = 28 }: { type: ScamType; size?: number }) {
  const I = MAP[type];
  return <I size={size} weight="duotone" className="scam-icon" aria-hidden="true" />;
}

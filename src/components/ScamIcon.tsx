import { Bank, Briefcase, Bug, Buildings, ChartLineUp, CreditCard, Gift, HandCoins, Headset, HeartBreak, Lightning, Package, Password, QrCode, Receipt, RoadHorizon, Siren, UsersThree, WarningOctagon, type Icon } from "@phosphor-icons/react";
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
  toll: RoadHorizon,
  tax: Receipt,
  family: UsersThree,
  romance: HeartBreak,
  "tech-support": Bug,
  "gift-card": CreditCard,
  invoice: Buildings,
};

/** A two-tone icon for each kind of scam, tinted with the theme's accent. */
export function ScamIcon({ type, size = 28 }: { type: ScamType; size?: number }) {
  const I = MAP[type];
  return <I size={size} weight="duotone" className="scam-icon" aria-hidden="true" />;
}

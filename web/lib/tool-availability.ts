import type { AppLanguage } from "@/i18n/languages";

export type ToolAvailabilityLanguage = AppLanguage;

export type ToolAvailabilityCopy = {
  badge: string;
  detail: string;
  href?: string;
};

/** Canonical English/Spanish-free copy. Non-zh locales translate the English
 *  strings through the app catalog, so this stays the single source of truth. */
type AvailabilityReason =
  | "search_provider_not_configured"
  | "search_credentials_missing"
  | "unavailable";

function availabilitySource(reason: AvailabilityReason): ToolAvailabilityCopy {
  switch (reason) {
    case "search_provider_not_configured":
      return {
        badge: "Not configured",
        detail:
          "Choose a provider in Search settings first. DuckDuckGo needs no API key.",
        href: "/settings#search",
      };
    case "search_credentials_missing":
      return {
        badge: "Credentials missing",
        detail:
          "The selected search provider needs credentials. Check Search settings.",
        href: "/settings#search",
      };
    default:
      return {
        badge: "Unavailable",
        detail: "This tool's runtime service is unavailable.",
      };
  }
}

export function toolEffectiveEnabled(
  savedEnabled: boolean,
  available: boolean,
  comingSoon: boolean,
): boolean {
  return savedEnabled && available && !comingSoon;
}

const ZH_AVAILABILITY: Record<AvailabilityReason, ToolAvailabilityCopy> = {
  search_provider_not_configured: {
    badge: "未配置",
    detail: "请先在搜索设置中选择提供商。DuckDuckGo 无需 API 密钥。",
    href: "/settings#search",
  },
  search_credentials_missing: {
    badge: "缺少凭证",
    detail: "当前搜索提供商缺少所需凭证，请检查搜索设置。",
    href: "/settings#search",
  },
  unavailable: {
    badge: "暂不可用",
    detail: "该工具的运行服务当前不可用。",
  },
};

function reasonOf(reason: string | null | undefined): AvailabilityReason {
  if (reason === "search_provider_not_configured") return reason;
  if (reason === "search_credentials_missing") return reason;
  return "unavailable";
}

/** Copy for a runtime-unavailable tool. The English strings are catalog keys in
 *  every non-zh locale, so callers pass them through ``t()`` to localize. */
export function toolAvailabilityCopy(
  reason: string | null | undefined,
  language: ToolAvailabilityLanguage,
): ToolAvailabilityCopy {
  const key = reasonOf(reason);
  return language === "zh" ? ZH_AVAILABILITY[key] : availabilitySource(key);
}

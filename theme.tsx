// theme.ts — 中国电信日夜视觉系统与内嵌品牌矢量图标

import { SVG, Image } from "scripting"

export type DC = { light: string; dark: string }
export const C = (light: string, dark: string): DC => ({ light, dark })

// 小组件画布渐变背景：浅色冰蓝晨雾，深色深海蓝灰（兼容 iOS 原生质感）
export const WIDGET_BG = {
  light: {
    gradient: [
      { color: "#FAFCFF", location: 0 },
      { color: "#F1F7FE", location: 0.48 },
      { color: "#E0EEFD", location: 0.82 },
      { color: "#CEE4FC", location: 1 },
    ],
    startPoint: { x: 0.2, y: 0 },
    endPoint: { x: 0.8, y: 1 },
  },
  dark: {
    gradient: [
      { color: "#1A1F29", location: 0 },
      { color: "#1B2333", location: 0.5 },
      { color: "#1E2D44", location: 0.84 },
      { color: "#213A59", location: 1 },
    ],
    startPoint: { x: 0.2, y: 0 },
    endPoint: { x: 0.8, y: 1 },
  },
} as any

// 文字层级
export const FG = C("#0F172A", "#F8FAFC")
export const SUB = C("#64748B", "#94A3B8")
export const MUTED = C("#94A3B8", "#64748B")

// 表面与毛玻璃层级
export const CARD_BG = C("rgba(255, 255, 255, 0.76)", "rgba(255, 255, 255, 0.08)")
export const CARD_SUBTLE_BG = C("rgba(255, 255, 255, 0.56)", "rgba(255, 255, 255, 0.055)")
export const TRANSPARENT_CARD_BG = C("rgba(255, 255, 255, 0.62)", "rgba(15, 23, 42, 0.52)")
export const TRACK_BG = C("rgba(15, 23, 42, 0.085)", "rgba(255, 255, 255, 0.13)")
export const TRANSPARENT_TRACK_BG = C("rgba(15, 23, 42, 0.16)", "rgba(255, 255, 255, 0.22)")
export const PILL_BG = C("rgba(15, 23, 42, 0.06)", "rgba(255, 255, 255, 0.11)")
export const TRANSPARENT_PILL_BG = C("rgba(255, 255, 255, 0.72)", "rgba(15, 23, 42, 0.55)")
export const DIVIDER = C("rgba(15, 23, 42, 0.07)", "rgba(255, 255, 255, 0.09)")
export const APP_TILE_BG = C("rgba(0, 102, 204, 0.06)", "rgba(90, 200, 250, 0.10)")

// 语义指标色系（电信蓝 / 翡翠绿 / 靛青紫 / 琥珀橙 / 警示红）
export const metricThemes = {
  fee: {
    tint: C("#0066CC", "#4DA6FF"),
    softBg: C("rgba(0, 102, 204, 0.10)", "rgba(77, 166, 255, 0.18)"),
    cardBg: C("rgba(255, 255, 255, 0.80)", "rgba(77, 166, 255, 0.10)"),
    icon: "yensign.circle.fill",
  },
  flow: {
    tint: C("#10B981", "#34D399"),
    softBg: C("rgba(16, 185, 129, 0.12)", "rgba(52, 211, 153, 0.18)"),
    cardBg: C("rgba(255, 255, 255, 0.74)", "rgba(52, 211, 153, 0.09)"),
    icon: "antenna.radiowaves.left.and.right",
  },
  flowDir: {
    tint: C("#7C3AED", "#A78BFA"),
    softBg: C("rgba(124, 58, 237, 0.11)", "rgba(167, 139, 250, 0.18)"),
    cardBg: C("rgba(255, 255, 255, 0.74)", "rgba(167, 139, 250, 0.09)"),
    icon: "sparkles",
  },
  voice: {
    tint: C("#EA580C", "#FB923C"),
    softBg: C("rgba(234, 88, 12, 0.11)", "rgba(251, 146, 60, 0.18)"),
    cardBg: C("rgba(255, 255, 255, 0.74)", "rgba(251, 146, 60, 0.09)"),
    icon: "phone.fill",
  },
  danger: {
    tint: C("#DC2626", "#F87171"),
    softBg: C("rgba(220, 38, 38, 0.12)", "rgba(248, 113, 113, 0.18)"),
    cardBg: C("rgba(220, 38, 38, 0.08)", "rgba(248, 113, 113, 0.12)"),
    icon: "exclamationmark.triangle.fill",
  },
} as const

export type MetricTheme = (typeof metricThemes)[keyof typeof metricThemes]

// 内嵌中国电信风格双弧信号徽标（纯离线 SVG，无任何外部仓库图片依赖）
function buildTelecomSvg(primary: string, accent: string, bg: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" fill="none">
  <rect x="4" y="4" width="88" height="88" rx="24" fill="${bg}"/>
  <path d="M23 35C31 24 44 19 59 22C71 24.5 78 32.5 76 41C74 49 64.5 53 52.5 50.5C43 48.5 38 43 40 37.5C41.8 32.5 49 30.5 56.5 32.5C61.5 33.8 64.2 36.8 63 39.8C62 42.3 58 43.2 53.5 42C51 41.3 49.5 39.8 50.2 38.2" stroke="${primary}" stroke-width="6.5" stroke-linecap="round"/>
  <path d="M73 61C65 72 52 77 37 74C25 71.5 18 63.5 20 55C22 47 31.5 43 43.5 45.5C53 47.5 58 53 56 58.5C54.2 63.5 47 65.5 39.5 63.5C34.5 62.2 31.8 59.2 33 56.2C34 53.7 38 52.8 42.5 54C45 54.7 46.5 56.2 45.8 57.8" stroke="${accent}" stroke-width="6.5" stroke-linecap="round"/>
</svg>`
}

export const TELECOM_MARK_SVG = {
  light: buildTelecomSvg("#0066CC", "#00A3FF", "#E8F3FF"),
  dark: buildTelecomSvg("#4DA6FF", "#38BDF8", "#162A44"),
}

export function TelecomLogo(props: { size?: number }) {
  const size = props.size ?? 24
  try {
    return <SVG code={TELECOM_MARK_SVG} resizable frame={{ width: size, height: size }} />
  } catch {
    return (
      <Image
        systemName="antenna.radiowaves.left.and.right"
        font={Math.round(size * 0.72)}
        fontWeight="semibold"
        foregroundStyle={metricThemes.fee.tint}
      />
    )
  }
}

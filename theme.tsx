// 蓝潮 · App 与桌面共享的动态颜色和套餐展示模型
import { ProgressView, Rectangle, SVG } from "scripting"
import { buildUsageStat, clamp01, formatFlowMB, type CarrierData } from "./telecomApi"

export type DC = { light: string; dark: string }
const C = (light: string, dark: string): DC => ({ light, dark })

export const WIDGET_BG = C("#FFFFFF", "#192439")
export const FG = C("#112444", "#F4F8FF")
export const SUB = C("#60728E", "#A2B3CD")
const DIVIDER = C("#E8EEF6", "#2B384D")
export const PILL_BG = C("#EAF2FF", "#243957")
export const BLUE = C("#1161E9", "#8DBEFF")
export const GREEN = C("#008976", "#3FDAC3")
export const INDIGO = C("#7750EC", "#B19AFF")
export const ORANGE = C("#C55708", "#FFAD48")
export const RED = C("#D32F46", "#FF7F8E")

export type Quota = {
  title: string
  icon: string
  tint: DC
  value: string
  total: string
  ratio: number | null
}

export function quotas(data: CarrierData, remaining: boolean): Quota[] {
  const rows: Quota[] = []
  function add(item: CarrierData["flow"] | CarrierData["voice"], title: string, icon: string, tint: DC, voice = false) {
    const stat = buildUsageStat(item.total, item.used, remaining)
    function display(n: number) {
      if (voice) return `${n.toFixed(0)} 分钟`
      const flow = formatFlowMB(n)
      return `${Number(flow.balance)} ${flow.unit}`
    }
    const knownTotal = !item.unavailable && stat.total > 0
    rows.push({
      title, icon, tint,
      value: item.unavailable ? "—" : display(stat.display),
      total: knownTotal ? display(stat.total) : "",
      ratio: knownTotal ? stat.ratio : null,
    })
  }
  add(data.flow, "通用流量", "arrow.up.arrow.down", C("#1C74FB", "#54ACFF"))
  if (data.otherFlow && data.otherFlow.total > 0) add(data.otherFlow, "定向流量", "sparkles", INDIGO)
  add(data.voice, "语音", "phone.fill", GREEN, true)
  return rows
}

// 与设计稿相同的双层光波，使用内联 SVG 避免下载或依赖运行时绘图库。
function tideSvg(start: string, middle: string, end: string) {
  const lines = Array.from({ length: 42 }, (_, i) =>
    `<path d="M72 ${170+i} C187 ${153-i*3.1} 204 ${35+i*4} 284 ${64+i*1.1} S357 ${111-i*3.4} 406 ${42-i*2.7}" opacity="${(0.1+0.43*Math.sin(i/9)**4).toFixed(2)}"/>`,
  ).join("")
  const rays = Array.from({ length: 24 }, (_, i) =>
    `<path d="M154 148 Q248 ${149-i*4} 369 ${9+i*3.7}" opacity="0.22"/>`,
  ).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1050" height="420" viewBox="0 0 350 140">
    <defs><linearGradient id="sea" x2="100%" y2="30%"><stop stop-color="${start}" offset="0"/><stop stop-color="${middle}" offset="0.54"/><stop stop-color="${end}" offset="1"/></linearGradient></defs>
    <rect width="350" height="140" fill="url(#sea)"/>
    <g fill="none" stroke="#B6EEFF" stroke-width="0.82">${lines}${rays}<circle cx="258" cy="69" r="7" opacity="0.4"/></g>
    <circle cx="258" cy="69" r="3" fill="white"/><circle cx="313" cy="102" r="2" fill="white"/></svg>`
}

const tide = {
  light: tideSvg("#113CC3", "#1062F2", "#258EED"),
  dark: tideSvg("#162D72", "#164AB1", "#1A7FCE"),
}

export function Tide() {
  return <SVG code={tide} resizable frame={{ maxWidth: "infinity", maxHeight: "infinity" }} />
}

// 中国电信官方双 C 环徽标精确矢量路径
const TELECOM_PATH_1 =
  "M 1014.2288,261 C 1014.2288,261 986.22877,230 949.22877,230 C 949.22877,230 868.22877,230 813.22877,405 C 813.22877,405 766.22877,558 766.22877,785 C 766.22877,785 766.22877,999 810.22877,1150 C 810.22877,1150 854.22877,1303 918.22877,1303 C 918.22877,1303 963.22877,1303 1001.2288,1219 C 1001.2288,1219 1039.2288,1135 1055.2288,998 L 1175.2288,968 C 1175.2288,968 1144.2288,1223 1048.2288,1388 C 1048.2288,1388 949.22877,1554 824.22877,1554 C 824.22877,1554 674.22877,1554 568.22877,1329 C 568.22877,1329 462.22877,1104 462.22877,785 C 462.22877,785 462.22877,466 568.22877,239 C 568.22877,239 674.22877,13 824.22877,13 C 824.22877,13 974.22877,13 1081.2288,243 L 1014.2288,261"

const TELECOM_PATH_2 =
  "M 1436.2288,568 C 1436.2288,568 1229.2288,739 899.22877,822 C 899.22877,822 568.22877,904 305.22877,850 C 305.22877,850 42.228768,794 3.2287685,633 C 3.2287685,633 -29.771232,499 115.22877,351 C 115.22877,351 258.22877,204 515.22877,106 L 532.22877,172 C 532.22877,172 382.22877,236 299.22877,317 C 299.22877,317 214.22877,402 233.22877,475 C 233.22877,475 258.22877,568 434.22877,596 C 434.22877,596 609.22877,623 836.22877,567 C 836.22877,567 1061.2288,511 1205.2288,404 C 1205.2288,404 1347.2288,296 1323.2288,202 C 1323.2288,202 1303.2288,121 1159.2288,86 L 1137.2288,0 C 1137.2288,0 1324.2288,7 1448.2288,69 C 1448.2288,69 1575.2288,131 1601.2288,236 C 1601.2288,236 1642.2288,396 1436.2288,568"

function buildOfficialTelecomSvg(color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="-80 -100 1760 1760"><path fill="${color}" d="${TELECOM_PATH_1}"/><path fill="${color}" d="${TELECOM_PATH_2}"/></svg>`
}

const TELECOM_SVG = {
  light: buildOfficialTelecomSvg("#1161E9"),
  dark: buildOfficialTelecomSvg("#8DBEFF"),
}

export function TelecomLogo(props: { size?: number; white?: boolean }) {
  const size = props.size ?? 16
  return <SVG code={props.white ? buildOfficialTelecomSvg("#FFFFFF") : TELECOM_SVG} resizable frame={{ width: size, height: size }} />
}

export function ThinDivider() {
  return <Rectangle fill={DIVIDER} frame={{ maxWidth: "infinity", minHeight: 0.5, maxHeight: 0.5 }} />
}

export function LinearBar(props: { ratio: number; tint: DC }) {
  const r = clamp01(props.ratio)
  return <ProgressView value={r} total={1} progressViewStyle="linear" tint={props.tint} />
}

// 小号：为三项套餐和右下角刷新时间保留空间。
import { HStack, Image, Spacer, Text, VStack, Widget } from "scripting"
import { FG, RED, SUB, TelecomLogo, WidgetBar } from "../theme"
import type { LayoutProps } from "./medium"

export function SmallLayout({ data, rows, remaining }: LayoutProps) {
  const compact = rows.length === 3 && (Widget.displaySize?.height ?? 155) < 155
  return (
    <VStack alignment="leading" spacing={compact ? 2 : 3} padding={{ horizontal: 13, vertical: compact ? 8 : 10 }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
      <HStack spacing={4}>
        <TelecomLogo size={compact ? 14 : 16} />
        <Text font={11} fontWeight="semibold" foregroundStyle={FG} lineLimit={1} minScaleFactor={0.7}>
          {data.mobileMasked?.slice(-4) || "电信"}
        </Text>
        <Spacer minLength={1} />
      </HStack>
      <Text font={compact ? 20 : 23} fontWeight="bold" monospacedDigit foregroundStyle={data.fee.isArrear ? RED : FG}
        lineLimit={1} minScaleFactor={0.5} widgetAccentable>{`¥${data.fee.balance}`}</Text>
      {rows.map((row) => (
        <VStack key={row.title} spacing={2} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
          <HStack spacing={4}>
            <Image systemName={row.icon} font={10} foregroundStyle={row.tint} frame={{ width: 12 }} widgetAccentable />
            <Text font={10} foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.7}>
              {`${remaining ? "" : "已用"}${row.title.slice(0, 2)}`}
            </Text>
            <Spacer minLength={1} />
            <Text font={compact ? 11 : 12} fontWeight="semibold" foregroundStyle={FG} monospacedDigit lineLimit={1} minScaleFactor={0.55}>
              {row.value}
            </Text>
          </HStack>
          <WidgetBar row={row} height={3} />
        </VStack>
      ))}
    </VStack>
  )
}

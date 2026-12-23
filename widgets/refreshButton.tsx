// 桌面刷新时间保持右下对齐，点击区域向卡片内部扩展。
import { Button, HStack, Image, Spacer, Text, VStack } from "scripting"
import { RefreshTelecomIntent } from "../app_intents"
import { desktopPalette } from "../theme"

export function RefreshFooter(props: { time: string; accountId?: string }) {
  const color = desktopPalette().time
  return (
    <VStack padding={{ horizontal: 14, vertical: 12 }} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
      <Spacer />
      <HStack offset={{ x: 3, y: 6 }}>
        <Spacer />
        <Button intent={RefreshTelecomIntent({ accountId: props.accountId ?? "" })} buttonStyle="plain">
          <HStack spacing={3} frame={{ width: 60, height: 32, alignment: "bottomTrailing" }}
            contentShape={{ kind: "interaction", shape: "rect" }}>
            <Image systemName="arrow.triangle.2.circlepath" font={9} foregroundStyle={color} frame={{ width: 12, height: 12 }} />
            <Text font={9} monospacedDigit foregroundStyle={color}>{props.time}</Text>
          </HStack>
        </Button>
      </HStack>
    </VStack>
  )
}

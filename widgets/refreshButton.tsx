// widgets/refreshButton.tsx — 小组件顶栏点击刷新按钮

import { Button, HStack, Image, Text } from "scripting"
import { RefreshTelecomIntent } from "../app_intents"
import { TERTIARY } from "../theme"

export function HeaderRefreshButton(props: { time: string; accountId?: string; compact?: boolean }) {
  return (
    <Button intent={RefreshTelecomIntent(props.accountId ?? "")} buttonStyle="plain">
      <HStack alignment="center" spacing={3} fixedSize>
        <Image systemName="arrow.triangle.2.circlepath" font={props.compact ? 8.5 : 9.5} foregroundStyle={TERTIARY} />
        <Text font={props.compact ? 9.5 : 10} monospacedDigit foregroundStyle={TERTIARY} lineLimit={1}>
          {props.time}
        </Text>
      </HStack>
    </Button>
  )
}

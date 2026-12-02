// widgets/small.tsx — 小号小组件（2×2，对齐 scriptgit 精致细描边玻璃卡风格，9 种样式）

import { Circle, Gauge, HStack, Image, Spacer, Text, VStack, ZStack } from "scripting"
import type { SmallCardStyle } from "../settings"
import { clamp01, formatPercent } from "../telecomApi"
import {
  BLUE,
  FG,
  HeaderRefreshButton,
  LinearBar,
  RED,
  SOFT_BG,
  SUB,
  SoftCard,
  TelecomLogo,
  ThinDivider,
  WIDGET_BG,
  metricThemes,
  type MetricTheme,
} from "../theme"

export type SmallCardProps = {
  feeTitle: string
  feeBalance: string
  feeUnit: string
  isArrear?: boolean
  updateTime: string
  sourceTag?: string

  totalFlowLabel: string
  totalFlowValue: string
  totalFlowUnit: string
  totalFlowRatio: number

  flowLabel: string
  flowValue: string
  flowUnit: string
  flowRatio: number

  otherFlowLabel?: string
  otherFlowValue?: string
  otherFlowUnit?: string
  otherFlowRatio?: number

  voiceLabel: string
  voiceValue: string
  voiceUnit: string
  voiceRatio: number

  smallMiniBarUseTotalFlow?: boolean
}

function SmallShell(props: { children: any; spacing?: number; padding?: number }) {
  return (
    <VStack
      alignment="leading"
      spacing={props.spacing ?? 7}
      padding={props.padding ?? 12}
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" as any }}
      widgetBackground={WIDGET_BG}
    >
      {props.children}
    </VStack>
  )
}

function SmallHeader(props: { time: string; title?: string }) {
  return (
    <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
      <TelecomLogo size={15} />
      <Text font={12.5} fontWeight="bold" foregroundStyle={FG} lineLimit={1}>
        {props.title ?? "中国电信"}
      </Text>
      <Spacer minLength={2} />
      <HeaderRefreshButton time={props.time} compact />
    </HStack>
  )
}

// ==================== 1. ProgressList（进度清单 · 默认） ====================

function ProgressListSmall(props: SmallCardProps) {
  const useTotal = !!props.smallMiniBarUseTotalFlow
  const hasOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const showOther = !useTotal && hasOther
  const feeAccent = props.isArrear ? RED : BLUE

  const flowLabel = useTotal ? props.totalFlowLabel : props.flowLabel
  const flowVal = `${useTotal ? props.totalFlowValue : props.flowValue}${useTotal ? props.totalFlowUnit : props.flowUnit}`
  const flowRatio = useTotal ? props.totalFlowRatio : props.flowRatio
  const otherVal = `${props.otherFlowValue ?? "0"}${props.otherFlowUnit ?? "GB"}`
  const voiceVal = `${props.voiceValue}${props.voiceUnit}`

  const Row = (p: { label: string; value: string; ratio: number; theme: MetricTheme; dense: boolean }) => (
    <VStack alignment="leading" spacing={p.dense ? 2.5 : 3.5} frame={{ maxWidth: "infinity" }}>
      <HStack alignment="center" spacing={4} frame={{ maxWidth: "infinity" }}>
        <Image systemName={p.theme.icon} font={p.dense ? 8.5 : 9.5} foregroundStyle={p.theme.tint} widgetAccentable />
        <Text font={p.dense ? 9.5 : 10} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minimumScaleFactor={0.75}>
          {p.label}
        </Text>
        <Spacer minLength={2} />
        <Text
          font={p.dense ? 10.5 : 11.5}
          fontWeight="bold"
          monospacedDigit
          foregroundStyle={FG}
          lineLimit={1}
          minimumScaleFactor={0.7}
          widgetAccentable
        >
          {p.value}
        </Text>
      </HStack>
      <LinearBar ratio={p.ratio} tint={p.theme.tint} />
    </VStack>
  )

  return (
    <SmallShell spacing={showOther ? 5 : 6} padding={11}>
      <SmallHeader time={props.updateTime} />

      {/* 话费余额紧凑主行 */}
      <HStack alignment="lastTextBaseline" spacing={2} frame={{ maxWidth: "infinity" }}>
        <Text font={12} fontWeight="bold" foregroundStyle={feeAccent}>
          ¥
        </Text>
        <Text
          font={showOther ? 20 : 22}
          fontWeight="bold"
          monospacedDigit
          foregroundStyle={props.isArrear ? RED : FG}
          lineLimit={1}
          minimumScaleFactor={0.65}
          widgetAccentable
        >
          {props.feeBalance}
        </Text>
        <Text font={9.5} foregroundStyle={SUB} padding={{ leading: 2 }} lineLimit={1}>
          {props.feeTitle}
        </Text>
        <Spacer />
      </HStack>

      {/* 玻璃细描边进度卡 */}
      <SoftCard
        cornerRadius={11}
        padding={showOther ? { horizontal: 8, vertical: 6 } : { horizontal: 9, vertical: 8 }}
        spacing={showOther ? 5 : 8}
        fillHeight
      >
        <Spacer minLength={0} />
        <Row label={flowLabel} value={flowVal} ratio={flowRatio} theme={metricThemes.flow} dense={showOther} />
        {showOther ? (
          <Row
            label={props.otherFlowLabel || "定向流量"}
            value={otherVal}
            ratio={props.otherFlowRatio ?? 0}
            theme={metricThemes.flowDir}
            dense
          />
        ) : null}
        <Row label={props.voiceLabel} value={voiceVal} ratio={props.voiceRatio} theme={metricThemes.voice} dense={showOther} />
        <Spacer minLength={0} />
      </SoftCard>
    </SmallShell>
  )
}

// ==================== 2. BalanceFocus（卡片宫格 · scriptgit 同款） ====================

function BalanceFocusSmall(props: SmallCardProps) {
  const feeAccent = props.isArrear ? RED : BLUE
  const StatTile = (p: { theme: MetricTheme; label: string; value: string; unit: string }) => (
    <SoftCard cornerRadius={10} bg={p.theme.softBg} padding={{ horizontal: 6, vertical: 7 }} spacing={2.5} alignment="center" fillHeight>
      <Spacer minLength={0} />
      <HStack alignment="center" spacing={3}>
        <Image systemName={p.theme.icon} font={9.5} fontWeight="semibold" foregroundStyle={p.theme.tint} widgetAccentable />
        <Text font={9.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minimumScaleFactor={0.75}>
          {p.label}
        </Text>
      </HStack>
      <HStack alignment="lastTextBaseline" spacing={1.5}>
        <Text
          font={15}
          fontWeight="bold"
          monospacedDigit
          foregroundStyle={FG}
          lineLimit={1}
          minimumScaleFactor={0.65}
          widgetAccentable
        >
          {p.value}
        </Text>
        <Text font={8.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1}>
          {p.unit}
        </Text>
      </HStack>
      <Spacer minLength={0} />
    </SoftCard>
  )

  return (
    <SmallShell spacing={7} padding={11}>
      <SmallHeader time={props.updateTime} />

      <SoftCard
        cornerRadius={11}
        bg={props.isArrear ? SOFT_BG.red : SOFT_BG.blue}
        padding={{ horizontal: 10, vertical: 8 }}
        spacing={2}
      >
        <Text font={9.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1}>
          {props.feeTitle}
        </Text>
        <HStack alignment="lastTextBaseline" spacing={2}>
          <Text font={13} fontWeight="bold" foregroundStyle={feeAccent}>
            ¥
          </Text>
          <Text
            font={23}
            fontWeight="bold"
            monospacedDigit
            foregroundStyle={props.isArrear ? RED : FG}
            lineLimit={1}
            minimumScaleFactor={0.65}
            widgetAccentable
          >
            {props.feeBalance}
          </Text>
        </HStack>
      </SoftCard>

      <HStack alignment="center" spacing={6} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <StatTile theme={metricThemes.flow} label={props.totalFlowLabel} value={props.totalFlowValue} unit={props.totalFlowUnit} />
        <StatTile theme={metricThemes.voice} label={props.voiceLabel} value={props.voiceValue} unit={props.voiceUnit} />
      </HStack>
    </SmallShell>
  )
}

// ==================== 3. CompactList（紧凑清单） ====================

function CompactListSmall(props: SmallCardProps) {
  const useTotal = !!props.smallMiniBarUseTotalFlow
  const hasOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const showOther = !useTotal && hasOther
  const feeAccent = props.isArrear ? RED : BLUE

  const flowLabel = useTotal ? props.totalFlowLabel : props.flowLabel
  const flowVal = `${useTotal ? props.totalFlowValue : props.flowValue}${useTotal ? props.totalFlowUnit : props.flowUnit}`
  const otherVal = `${props.otherFlowValue ?? "0"}${props.otherFlowUnit ?? "GB"}`
  const voiceVal = `${props.voiceValue}${props.voiceUnit}`

  const Row = (p: { label: string; value: string; theme: MetricTheme }) => (
    <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
      <Image systemName={p.theme.icon} font={10} foregroundStyle={p.theme.tint} frame={{ width: 13 }} widgetAccentable />
      <Text font={10.5} foregroundStyle={SUB} lineLimit={1} minimumScaleFactor={0.75}>
        {p.label}
      </Text>
      <Spacer minLength={2} />
      <Text font={12} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minimumScaleFactor={0.65}>
        {p.value}
      </Text>
    </HStack>
  )

  return (
    <SmallShell spacing={6} padding={11}>
      <SmallHeader time={props.updateTime} />

      <HStack alignment="lastTextBaseline" spacing={2}>
        <Text font={12} fontWeight="bold" foregroundStyle={feeAccent}>
          ¥
        </Text>
        <Text font={22} fontWeight="bold" monospacedDigit foregroundStyle={props.isArrear ? RED : FG} lineLimit={1} minimumScaleFactor={0.65}>
          {props.feeBalance}
        </Text>
        <Text font={9.5} foregroundStyle={SUB} padding={{ leading: 2 }}>
          {props.feeTitle}
        </Text>
      </HStack>

      <SoftCard cornerRadius={11} padding={{ horizontal: 9, vertical: 7 }} spacing={showOther ? 5 : 8} fillHeight>
        <Spacer minLength={0} />
        <Row label={flowLabel} value={flowVal} theme={metricThemes.flow} />
        <ThinDivider />
        {showOther ? (
          <>
            <Row label={props.otherFlowLabel || "定向流量"} value={otherVal} theme={metricThemes.flowDir} />
            <ThinDivider />
          </>
        ) : null}
        <Row label={props.voiceLabel} value={voiceVal} theme={metricThemes.voice} />
        <Spacer minLength={0} />
      </SoftCard>
    </SmallShell>
  )
}

// ==================== 4. DualGauges（双环仪表） ====================

function DualGaugesSmall(props: SmallCardProps) {
  const Empty = <Text font={1}> </Text>
  const feeAccent = props.isArrear ? RED : BLUE

  const RingTile = (p: { theme: MetricTheme; label: string; value: string; unit: string; ratio: number }) => {
    const r = clamp01(p.ratio)
    return (
      <SoftCard cornerRadius={11} padding={{ horizontal: 5, vertical: 6 }} spacing={3} alignment="center" fillHeight>
        <Spacer minLength={0} />
        <ZStack frame={{ width: 44, height: 44 }}>
          <Gauge
            value={r}
            min={0}
            max={1}
            label={Empty}
            currentValueLabel={Empty}
            gaugeStyle="accessoryCircularCapacity"
            tint={p.theme.tint}
          />
          <Text font={10.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minimumScaleFactor={0.7}>
            {`${formatPercent(r)}%`}
          </Text>
        </ZStack>
        <Text font={11} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minimumScaleFactor={0.65}>
          {`${p.value}${p.unit}`}
        </Text>
        <Text font={8.5} foregroundStyle={SUB} lineLimit={1} minimumScaleFactor={0.75}>
          {p.label}
        </Text>
        <Spacer minLength={0} />
      </SoftCard>
    )
  }

  return (
    <SmallShell spacing={7} padding={11}>
      <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
        <TelecomLogo size={16} />
        <HStack alignment="lastTextBaseline" spacing={1}>
          <Text font={11} fontWeight="bold" foregroundStyle={feeAccent}>
            ¥
          </Text>
          <Text font={16} fontWeight="bold" monospacedDigit foregroundStyle={props.isArrear ? RED : FG} lineLimit={1} minimumScaleFactor={0.65}>
            {props.feeBalance}
          </Text>
        </HStack>
        <Spacer minLength={2} />
        <HeaderRefreshButton time={props.updateTime} compact />
      </HStack>

      <HStack alignment="center" spacing={6} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <RingTile
          theme={metricThemes.flow}
          label={props.totalFlowLabel}
          value={props.totalFlowValue}
          unit={props.totalFlowUnit}
          ratio={props.totalFlowRatio}
        />
        <RingTile
          theme={metricThemes.voice}
          label={props.voiceLabel}
          value={props.voiceValue}
          unit={props.voiceUnit}
          ratio={props.voiceRatio}
        />
      </HStack>
    </SmallShell>
  )
}

// ==================== 5. TripleRows（三条信息卡） ====================

function TripleRowsSmall(props: SmallCardProps) {
  const CardRow = (p: { theme: MetricTheme; title: string; value: string; unit: string; logo?: boolean }) => (
    <SoftCard cornerRadius={10} bg={p.theme.softBg} padding={{ horizontal: 9, vertical: 6 }} spacing={0} fillHeight>
      <HStack alignment="center" spacing={6} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <VStack alignment="leading" spacing={1}>
          <Text font={9} foregroundStyle={SUB} lineLimit={1}>
            {p.title}
          </Text>
          <HStack alignment="lastTextBaseline" spacing={2}>
            <Text font={15} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minimumScaleFactor={0.65}>
              {p.value}
            </Text>
            <Text font={9} foregroundStyle={SUB} lineLimit={1}>
              {p.unit}
            </Text>
          </HStack>
        </VStack>
        <Spacer />
        {p.logo ? <TelecomLogo size={19} /> : <Image systemName={p.theme.icon} font={14} foregroundStyle={p.theme.tint} widgetAccentable />}
      </HStack>
    </SoftCard>
  )

  return (
    <SmallShell spacing={6} padding={11}>
      <CardRow theme={props.isArrear ? metricThemes.danger : metricThemes.fee} title={props.feeTitle} value={props.feeBalance} unit={props.feeUnit} logo />
      <CardRow theme={metricThemes.flow} title={props.totalFlowLabel} value={props.totalFlowValue} unit={props.totalFlowUnit} />
      <CardRow theme={metricThemes.voice} title={props.voiceLabel} value={props.voiceValue} unit={props.voiceUnit} />
    </SmallShell>
  )
}

// ==================== 6. IconCells（圆标信息卡） ====================

function IconCellsSmall(props: SmallCardProps) {
  const Cell = (p: { theme: MetricTheme; title: string; value: string; unit: string; logo?: boolean }) => (
    <SoftCard cornerRadius={10} padding={{ horizontal: 8, vertical: 6 }} spacing={0} fillHeight>
      <HStack alignment="center" spacing={8} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <ZStack
          alignment="center"
          frame={{ width: 26, height: 26 }}
          background={<Circle fill={p.theme.softBg} />}
        >
          {p.logo ? <TelecomLogo size={16} /> : <Image systemName={p.theme.icon} font={11.5} foregroundStyle={p.theme.tint} widgetAccentable />}
        </ZStack>
        <VStack alignment="leading" spacing={0.5}>
          <HStack alignment="lastTextBaseline" spacing={2}>
            <Text font={14} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minimumScaleFactor={0.65}>
              {p.value}
            </Text>
            <Text font={9} foregroundStyle={SUB} lineLimit={1}>
              {p.unit}
            </Text>
          </HStack>
          <Text font={9} foregroundStyle={SUB} lineLimit={1}>
            {p.title}
          </Text>
        </VStack>
        <Spacer />
      </HStack>
    </SoftCard>
  )

  return (
    <SmallShell spacing={6} padding={11}>
      <Cell theme={props.isArrear ? metricThemes.danger : metricThemes.fee} title={props.feeTitle} value={props.feeBalance} unit={props.feeUnit} logo />
      <Cell theme={metricThemes.flow} title={props.totalFlowLabel} value={props.totalFlowValue} unit={props.totalFlowUnit} />
      <Cell theme={metricThemes.voice} title={props.voiceLabel} value={props.voiceValue} unit={props.voiceUnit} />
    </SmallShell>
  )
}

// ==================== 7. DualList（上余额下列表） ====================

function DualListSmall(props: SmallCardProps) {
  const showOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const feeAccent = props.isArrear ? RED : BLUE

  const Row = (p: { theme: MetricTheme; label: string; value: string }) => (
    <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
      <Image systemName={p.theme.icon} font={9.5} foregroundStyle={p.theme.tint} frame={{ width: 12 }} widgetAccentable />
      <Text font={10} foregroundStyle={SUB} lineLimit={1} minimumScaleFactor={0.75}>
        {p.label}
      </Text>
      <Spacer minLength={2} />
      <Text font={11.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minimumScaleFactor={0.65}>
        {p.value}
      </Text>
    </HStack>
  )

  return (
    <SmallShell spacing={6} padding={11}>
      <SoftCard cornerRadius={10} bg={props.isArrear ? SOFT_BG.red : SOFT_BG.blue} padding={{ horizontal: 9, vertical: 7 }} spacing={2}>
        <HStack alignment="center" spacing={4}>
          <TelecomLogo size={14} />
          <Text font={9.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1}>
            {props.feeTitle}
          </Text>
          <Spacer />
          <HeaderRefreshButton time={props.updateTime} compact />
        </HStack>
        <HStack alignment="lastTextBaseline" spacing={2}>
          <Text font={12} fontWeight="bold" foregroundStyle={feeAccent}>
            ¥
          </Text>
          <Text font={20} fontWeight="bold" monospacedDigit foregroundStyle={props.isArrear ? RED : FG} lineLimit={1} minimumScaleFactor={0.65}>
            {props.feeBalance}
          </Text>
        </HStack>
      </SoftCard>

      <SoftCard cornerRadius={10} padding={{ horizontal: 9, vertical: 6 }} spacing={showOther ? 4.5 : 7} fillHeight>
        <Spacer minLength={0} />
        <Row theme={metricThemes.flow} label={props.flowLabel} value={`${props.flowValue}${props.flowUnit}`} />
        <ThinDivider />
        {showOther ? (
          <>
            <Row theme={metricThemes.flowDir} label={props.otherFlowLabel || "定向流量"} value={`${props.otherFlowValue}${props.otherFlowUnit}`} />
            <ThinDivider />
          </>
        ) : null}
        <Row theme={metricThemes.voice} label={props.voiceLabel} value={`${props.voiceValue}${props.voiceUnit}`} />
        <Spacer minLength={0} />
      </SoftCard>
    </SmallShell>
  )
}

// ==================== 8. TextList（极简清单） ====================

function TextListSmall(props: SmallCardProps) {
  const showOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const feeAccent = props.isArrear ? RED : BLUE

  const Line = (p: { theme: MetricTheme; title: string; value: string }) => (
    <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
      <Image systemName={p.theme.icon} font={10} foregroundStyle={p.theme.tint} frame={{ width: 13 }} widgetAccentable />
      <Text font={11} foregroundStyle={SUB} lineLimit={1} minimumScaleFactor={0.75}>
        {p.title}
      </Text>
      <Spacer minLength={2} />
      <Text font={12} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minimumScaleFactor={0.65}>
        {p.value}
      </Text>
    </HStack>
  )

  return (
    <SmallShell spacing={6} padding={12}>
      <SmallHeader time={props.updateTime} />
      <HStack alignment="lastTextBaseline" spacing={2}>
        <Text font={13} fontWeight="bold" foregroundStyle={feeAccent}>
          ¥
        </Text>
        <Text font={24} fontWeight="bold" monospacedDigit foregroundStyle={props.isArrear ? RED : FG} lineLimit={1} minimumScaleFactor={0.65}>
          {props.feeBalance}
        </Text>
      </HStack>
      <ThinDivider />
      <VStack alignment="leading" spacing={showOther ? 5.5 : 8} frame={{ maxWidth: "infinity" }}>
        <Line theme={metricThemes.flow} title={props.flowLabel} value={`${props.flowValue}${props.flowUnit}`} />
        {showOther ? (
          <Line theme={metricThemes.flowDir} title={props.otherFlowLabel || "定向流量"} value={`${props.otherFlowValue}${props.otherFlowUnit}`} />
        ) : null}
        <Line theme={metricThemes.voice} title={props.voiceLabel} value={`${props.voiceValue}${props.voiceUnit}`} />
      </VStack>
      <Spacer minLength={0} />
    </SmallShell>
  )
}

// ==================== 9. summary（话费摘要） ====================

function SummarySmall(props: SmallCardProps) {
  const feeAccent = props.isArrear ? RED : BLUE
  return (
    <SmallShell spacing={6} padding={12}>
      <SmallHeader time={props.updateTime} />
      <SoftCard cornerRadius={12} bg={props.isArrear ? SOFT_BG.red : SOFT_BG.blue} padding={10} spacing={4} alignment="center" fillHeight>
        <Spacer minLength={0} />
        <TelecomLogo size={32} />
        <Text font={10.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1}>
          {props.feeTitle}
        </Text>
        <HStack alignment="lastTextBaseline" spacing={2}>
          <Text font={14} fontWeight="bold" foregroundStyle={feeAccent}>
            ¥
          </Text>
          <Text font={26} fontWeight="bold" monospacedDigit foregroundStyle={props.isArrear ? RED : FG} lineLimit={1} minimumScaleFactor={0.65}>
            {props.feeBalance}
          </Text>
        </HStack>
        <Spacer minLength={0} />
      </SoftCard>
    </SmallShell>
  )
}

// ==================== 统一导出 ====================

export function SmallLayout(props: SmallCardProps & { style: SmallCardStyle }) {
  const { style, ...rest } = props
  switch (style) {
    case "CompactList":
      return <CompactListSmall {...rest} />
    case "BalanceFocus":
      return <BalanceFocusSmall {...rest} />
    case "DualGauges":
      return <DualGaugesSmall {...rest} />
    case "TripleRows":
      return <TripleRowsSmall {...rest} />
    case "IconCells":
      return <IconCellsSmall {...rest} />
    case "DualList":
      return <DualListSmall {...rest} />
    case "TextList":
      return <TextListSmall {...rest} />
    case "summary":
      return <SummarySmall {...rest} />
    case "ProgressList":
    default:
      return <ProgressListSmall {...rest} />
  }
}

// widgets/small.tsx — 小号小组件（2×2，一体化无套框设计，9 种样式）

import { Gauge, HStack, Image, Spacer, Text, VStack, ZStack } from "scripting"
import type { SmallCardStyle } from "../settings"
import { clamp01, formatPercent } from "../telecomApi"
import {
  BLUE,
  FG,
  HeaderRefreshButton,
  LinearBar,
  RED,
  SUB,
  TelecomLogo,
  ThinDivider,
  VerticalDivider,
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

function SmallCanvas(props: { children: any; spacing?: number }) {
  return (
    <VStack
      alignment="leading"
      spacing={props.spacing ?? 7}
      padding={{ horizontal: 14, vertical: 13 }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" as any }}
      widgetBackground={WIDGET_BG}
    >
      {props.children}
    </VStack>
  )
}

function SmallTopBar(props: { time: string }) {
  return (
    <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
      <TelecomLogo size={15} />
      <Text font={12.5} fontWeight="bold" foregroundStyle={FG} lineLimit={1}>
        中国电信
      </Text>
      <Spacer minLength={2} />
      <HeaderRefreshButton time={props.time} compact />
    </HStack>
  )
}

function SmallFeeRow(props: { title: string; balance: string; isArrear?: boolean; size?: number }) {
  const accent = props.isArrear ? RED : BLUE
  return (
    <HStack alignment="lastTextBaseline" spacing={2} frame={{ maxWidth: "infinity" }}>
      <Text font={12.5} fontWeight="bold" foregroundStyle={accent} fixedSize>
        ¥
      </Text>
      <Text
        font={props.size ?? 23}
        fontWeight="bold"
        monospacedDigit
        foregroundStyle={props.isArrear ? RED : FG}
        lineLimit={1}
        minScaleFactor={0.55}
        widgetAccentable
      >
        {props.balance}
      </Text>
      <Text font={9.5} foregroundStyle={SUB} padding={{ leading: 2 }} lineLimit={1} fixedSize>
        {props.title}
      </Text>
      <Spacer minLength={0} />
    </HStack>
  )
}

// ==================== 1. ProgressList（进度清单 · 默认） ====================

function ProgressListSmall(props: SmallCardProps) {
  const useTotal = !!props.smallMiniBarUseTotalFlow
  const hasOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const showOther = !useTotal && hasOther

  const flowLabel = useTotal ? props.totalFlowLabel : props.flowLabel
  const flowVal = `${useTotal ? props.totalFlowValue : props.flowValue}${useTotal ? props.totalFlowUnit : props.flowUnit}`
  const flowRatio = useTotal ? props.totalFlowRatio : props.flowRatio
  const otherVal = `${props.otherFlowValue ?? "0"}${props.otherFlowUnit ?? "GB"}`
  const voiceVal = `${props.voiceValue}${props.voiceUnit}`

  const Row = (p: { label: string; value: string; ratio: number; theme: MetricTheme; dense: boolean }) => (
    <VStack alignment="leading" spacing={p.dense ? 2.5 : 3.5} frame={{ maxWidth: "infinity" }}>
      <HStack alignment="center" spacing={4} frame={{ maxWidth: "infinity" }}>
        <Image systemName={p.theme.icon} font={p.dense ? 8.5 : 9.5} foregroundStyle={p.theme.tint} widgetAccentable />
        <Text font={p.dense ? 9.5 : 10.5} foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
          {p.label}
        </Text>
        <Spacer minLength={2} />
        <Text
          font={p.dense ? 11 : 12}
          fontWeight="bold"
          monospacedDigit
          foregroundStyle={FG}
          lineLimit={1}
          minScaleFactor={0.65}
          fixedSize={{ horizontal: true, vertical: false }}
          widgetAccentable
        >
          {p.value}
        </Text>
      </HStack>
      <LinearBar ratio={p.ratio} tint={p.theme.tint} />
    </VStack>
  )

  return (
    <SmallCanvas spacing={showOther ? 5 : 7}>
      <SmallTopBar time={props.updateTime} />
      <SmallFeeRow title={props.feeTitle} balance={props.feeBalance} isArrear={props.isArrear} size={showOther ? 20 : 23} />
      <ThinDivider />
      <VStack alignment="leading" spacing={showOther ? 5 : 8} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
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
      </VStack>
    </SmallCanvas>
  )
}

// ==================== 2. CompactList（紧凑清单） ====================

function CompactListSmall(props: SmallCardProps) {
  const useTotal = !!props.smallMiniBarUseTotalFlow
  const hasOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const showOther = !useTotal && hasOther

  const flowLabel = useTotal ? props.totalFlowLabel : props.flowLabel
  const flowVal = `${useTotal ? props.totalFlowValue : props.flowValue}${useTotal ? props.totalFlowUnit : props.flowUnit}`
  const otherVal = `${props.otherFlowValue ?? "0"}${props.otherFlowUnit ?? "GB"}`
  const voiceVal = `${props.voiceValue}${props.voiceUnit}`

  const Line = (p: { label: string; value: string; theme: MetricTheme }) => (
    <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
      <Image systemName={p.theme.icon} font={10} foregroundStyle={p.theme.tint} frame={{ width: 13 }} widgetAccentable />
      <Text font={10.5} foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
        {p.label}
      </Text>
      <Spacer minLength={2} />
      <Text
        font={12}
        fontWeight="bold"
        monospacedDigit
        foregroundStyle={FG}
        lineLimit={1}
        minScaleFactor={0.65}
        fixedSize={{ horizontal: true, vertical: false }}
      >
        {p.value}
      </Text>
    </HStack>
  )

  return (
    <SmallCanvas spacing={7}>
      <SmallTopBar time={props.updateTime} />
      <SmallFeeRow title={props.feeTitle} balance={props.feeBalance} isArrear={props.isArrear} />
      <ThinDivider />
      <VStack alignment="leading" spacing={showOther ? 7 : 10} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <Spacer minLength={0} />
        <Line label={flowLabel} value={flowVal} theme={metricThemes.flow} />
        {showOther ? <Line label={props.otherFlowLabel || "定向流量"} value={otherVal} theme={metricThemes.flowDir} /> : null}
        <Line label={props.voiceLabel} value={voiceVal} theme={metricThemes.voice} />
        <Spacer minLength={0} />
      </VStack>
    </SmallCanvas>
  )
}

// ==================== 3. BalanceFocus（上下分栏） ====================

function BalanceFocusSmall(props: SmallCardProps) {
  const Col = (p: { theme: MetricTheme; label: string; value: string; unit: string }) => (
    <VStack alignment="leading" spacing={3} frame={{ maxWidth: "infinity", alignment: "leading" as any }}>
      <HStack alignment="center" spacing={3.5}>
        <Image systemName={p.theme.icon} font={9.5} foregroundStyle={p.theme.tint} widgetAccentable />
        <Text font={9.5} foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
          {p.label}
        </Text>
      </HStack>
      <HStack alignment="lastTextBaseline" spacing={1.5}>
        <Text
          font={16}
          fontWeight="bold"
          monospacedDigit
          foregroundStyle={FG}
          lineLimit={1}
          minScaleFactor={0.6}
          widgetAccentable
        >
          {p.value}
        </Text>
        <Text font={9} foregroundStyle={SUB} lineLimit={1} fixedSize>
          {p.unit}
        </Text>
      </HStack>
    </VStack>
  )

  return (
    <SmallCanvas spacing={8}>
      <SmallTopBar time={props.updateTime} />
      <VStack alignment="leading" spacing={1} frame={{ maxWidth: "infinity" }}>
        <Text font={10} foregroundStyle={SUB}>
          {props.feeTitle}
        </Text>
        <HStack alignment="lastTextBaseline" spacing={2}>
          <Text font={14} fontWeight="bold" foregroundStyle={props.isArrear ? RED : BLUE} fixedSize>
            ¥
          </Text>
          <Text
            font={27}
            fontWeight="bold"
            monospacedDigit
            foregroundStyle={props.isArrear ? RED : FG}
            lineLimit={1}
            minScaleFactor={0.55}
            widgetAccentable
          >
            {props.feeBalance}
          </Text>
        </HStack>
      </VStack>
      <ThinDivider />
      <HStack alignment="center" spacing={10} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <Col theme={metricThemes.flow} label={props.totalFlowLabel} value={props.totalFlowValue} unit={props.totalFlowUnit} />
        <VerticalDivider height={32} />
        <Col theme={metricThemes.voice} label={props.voiceLabel} value={props.voiceValue} unit={props.voiceUnit} />
      </HStack>
    </SmallCanvas>
  )
}

// ==================== 4. DualGauges（双环仪表） ====================

function DualGaugesSmall(props: SmallCardProps) {
  const Empty = <Text font={1}> </Text>
  const RingCol = (p: { theme: MetricTheme; label: string; value: string; unit: string; ratio: number }) => {
    const r = clamp01(p.ratio)
    return (
      <VStack alignment="center" spacing={4} frame={{ maxWidth: "infinity" }}>
        <ZStack frame={{ width: 48, height: 48 }}>
          <Gauge
            value={r}
            min={0}
            max={1}
            label={Empty}
            currentValueLabel={Empty}
            gaugeStyle="accessoryCircularCapacity"
            tint={p.theme.tint}
          />
          <Text font={10.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.7}>
            {`${formatPercent(r)}%`}
          </Text>
        </ZStack>
        <Text font={11.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
          {`${p.value}${p.unit}`}
        </Text>
        <Text font={9} foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
          {p.label}
        </Text>
      </VStack>
    )
  }

  return (
    <SmallCanvas spacing={6}>
      <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
        <TelecomLogo size={15} />
        <HStack alignment="lastTextBaseline" spacing={1.5}>
          <Text font={11} fontWeight="bold" foregroundStyle={props.isArrear ? RED : BLUE} fixedSize>
            ¥
          </Text>
          <Text
            font={16}
            fontWeight="bold"
            monospacedDigit
            foregroundStyle={props.isArrear ? RED : FG}
            lineLimit={1}
            minScaleFactor={0.6}
          >
            {props.feeBalance}
          </Text>
        </HStack>
        <Spacer minLength={2} />
        <HeaderRefreshButton time={props.updateTime} compact />
      </HStack>
      <ThinDivider />
      <HStack alignment="center" spacing={6} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <RingCol
          theme={metricThemes.flow}
          label={props.totalFlowLabel}
          value={props.totalFlowValue}
          unit={props.totalFlowUnit}
          ratio={props.totalFlowRatio}
        />
        <VerticalDivider height={74} />
        <RingCol
          theme={metricThemes.voice}
          label={props.voiceLabel}
          value={props.voiceValue}
          unit={props.voiceUnit}
          ratio={props.voiceRatio}
        />
      </HStack>
    </SmallCanvas>
  )
}

// ==================== 5. TripleRows（三行通栏） ====================

function TripleRowsSmall(props: SmallCardProps) {
  const Row = (p: { theme: MetricTheme; title: string; value: string; unit: string; logo?: boolean }) => (
    <HStack alignment="center" spacing={8} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
      <VStack alignment="leading" spacing={1}>
        <Text font={9.5} foregroundStyle={SUB} lineLimit={1}>
          {p.title}
        </Text>
        <HStack alignment="lastTextBaseline" spacing={2}>
          <Text font={16} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
            {p.value}
          </Text>
          <Text font={9.5} foregroundStyle={SUB} lineLimit={1} fixedSize>
            {p.unit}
          </Text>
        </HStack>
      </VStack>
      <Spacer />
      {p.logo ? <TelecomLogo size={18} /> : <Image systemName={p.theme.icon} font={13.5} foregroundStyle={p.theme.tint} widgetAccentable />}
    </HStack>
  )

  return (
    <SmallCanvas spacing={5}>
      <Row theme={props.isArrear ? metricThemes.danger : metricThemes.fee} title={props.feeTitle} value={props.feeBalance} unit={props.feeUnit} logo />
      <ThinDivider />
      <Row theme={metricThemes.flow} title={props.totalFlowLabel} value={props.totalFlowValue} unit={props.totalFlowUnit} />
      <ThinDivider />
      <Row theme={metricThemes.voice} title={props.voiceLabel} value={props.voiceValue} unit={props.voiceUnit} />
    </SmallCanvas>
  )
}

// ==================== 6. IconCells（图标三行） ====================

function IconCellsSmall(props: SmallCardProps) {
  const Row = (p: { theme: MetricTheme; title: string; value: string; unit: string; logo?: boolean }) => (
    <HStack alignment="center" spacing={9} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
      {p.logo ? (
        <TelecomLogo size={20} />
      ) : (
        <Image systemName={p.theme.icon} font={15} foregroundStyle={p.theme.tint} frame={{ width: 20 }} widgetAccentable />
      )}
      <VStack alignment="leading" spacing={1}>
        <HStack alignment="lastTextBaseline" spacing={2}>
          <Text font={15.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
            {p.value}
          </Text>
          <Text font={9.5} foregroundStyle={SUB} lineLimit={1} fixedSize>
            {p.unit}
          </Text>
        </HStack>
        <Text font={9.5} foregroundStyle={SUB} lineLimit={1}>
          {p.title}
        </Text>
      </VStack>
      <Spacer />
    </HStack>
  )

  return (
    <SmallCanvas spacing={5}>
      <Row theme={props.isArrear ? metricThemes.danger : metricThemes.fee} title={props.feeTitle} value={props.feeBalance} unit={props.feeUnit} logo />
      <ThinDivider />
      <Row theme={metricThemes.flow} title={props.totalFlowLabel} value={props.totalFlowValue} unit={props.totalFlowUnit} />
      <ThinDivider />
      <Row theme={metricThemes.voice} title={props.voiceLabel} value={props.voiceValue} unit={props.voiceUnit} />
    </SmallCanvas>
  )
}

// ==================== 7. DualList / 8. TextList ====================

function DualListSmall(props: SmallCardProps) {
  return <CompactListSmall {...props} smallMiniBarUseTotalFlow={false} />
}

function TextListSmall(props: SmallCardProps) {
  const showOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const Line = (p: { theme: MetricTheme; title: string; value: string }) => (
    <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
      <Text font={11} foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
        {p.title}
      </Text>
      <Spacer minLength={2} />
      <Text
        font={12}
        fontWeight="bold"
        monospacedDigit
        foregroundStyle={p.theme.tint}
        lineLimit={1}
        minScaleFactor={0.65}
        fixedSize={{ horizontal: true, vertical: false }}
      >
        {p.value}
      </Text>
    </HStack>
  )

  return (
    <SmallCanvas spacing={7}>
      <SmallTopBar time={props.updateTime} />
      <SmallFeeRow title={props.feeTitle} balance={props.feeBalance} isArrear={props.isArrear} />
      <ThinDivider />
      <VStack alignment="leading" spacing={showOther ? 7 : 10} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <Spacer minLength={0} />
        <Line theme={metricThemes.flow} title={props.flowLabel} value={`${props.flowValue}${props.flowUnit}`} />
        {showOther ? (
          <Line theme={metricThemes.flowDir} title={props.otherFlowLabel || "定向流量"} value={`${props.otherFlowValue}${props.otherFlowUnit}`} />
        ) : null}
        <Line theme={metricThemes.voice} title={props.voiceLabel} value={`${props.voiceValue}${props.voiceUnit}`} />
        <Spacer minLength={0} />
      </VStack>
    </SmallCanvas>
  )
}

// ==================== 9. summary（话费摘要） ====================

function SummarySmall(props: SmallCardProps) {
  const accent = props.isArrear ? RED : BLUE
  return (
    <SmallCanvas spacing={6}>
      <SmallTopBar time={props.updateTime} />
      <VStack alignment="center" spacing={5} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <Spacer minLength={0} />
        <TelecomLogo size={34} />
        <Text font={10.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1}>
          {props.feeTitle}
        </Text>
        <HStack alignment="lastTextBaseline" spacing={2}>
          <Text font={15} fontWeight="bold" foregroundStyle={accent} fixedSize>
            ¥
          </Text>
          <Text
            font={28}
            fontWeight="bold"
            monospacedDigit
            foregroundStyle={props.isArrear ? RED : FG}
            lineLimit={1}
            minScaleFactor={0.55}
            widgetAccentable
          >
            {props.feeBalance}
          </Text>
        </HStack>
        <Spacer minLength={0} />
      </VStack>
    </SmallCanvas>
  )
}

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

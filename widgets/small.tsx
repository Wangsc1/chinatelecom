// widgets/small.tsx — 小号小组件（9 种精美样式，全面适配浅色/深色/透明背景）

import { Button, Gauge, GeometryReader, HStack, Image, RoundedRectangle, Spacer, Text, VStack, Widget, ZStack } from "scripting"
import { RefreshTelecomIntent } from "../app_intents"
import type { SmallCardStyle } from "../settings"
import { clamp01, formatPercent } from "../telecomApi"
import {
  CARD_BG,
  CARD_SUBTLE_BG,
  FG,
  PILL_BG,
  SUB,
  TRACK_BG,
  TRANSPARENT_CARD_BG,
  TRANSPARENT_PILL_BG,
  TRANSPARENT_TRACK_BG,
  TelecomLogo,
  WIDGET_BG,
  metricThemes,
  type DC,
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

function isTransparentWidget(): boolean {
  return !!(Widget.isTransparentMode || Widget.isBlurMode || Widget.isTransparentBackground)
}

function cardSurfaceBg(): DC {
  return isTransparentWidget() ? TRANSPARENT_CARD_BG : CARD_BG
}

function subtleSurfaceBg(): DC {
  return isTransparentWidget() ? TRANSPARENT_CARD_BG : CARD_SUBTLE_BG
}

function trackBg(): DC {
  return isTransparentWidget() ? TRANSPARENT_TRACK_BG : TRACK_BG
}

function pillBg(): DC {
  return isTransparentWidget() ? TRANSPARENT_PILL_BG : PILL_BG
}

function SmallShell(props: { children: any; padding?: { top: number; leading: number; bottom: number; trailing: number } }) {
  const pad = props.padding ?? { top: 11, leading: 11, bottom: 11, trailing: 11 }
  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={pad}
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" as any }}
      widgetBackground={WIDGET_BG}
    >
      {props.children}
    </VStack>
  )
}

function GlassBox(props: {
  children: any
  cornerRadius?: number
  padding?: { top: number; leading: number; bottom: number; trailing: number }
  spacing?: number
  subtle?: boolean
  alignment?: "leading" | "center" | "trailing"
}) {
  const radius = props.cornerRadius ?? 14
  const pad = props.padding ?? { top: 7, leading: 9, bottom: 7, trailing: 9 }
  return (
    <VStack
      alignment={props.alignment ?? "leading"}
      spacing={props.spacing ?? 5}
      padding={pad}
      frame={{ minWidth: 0, maxWidth: "infinity", alignment: (props.alignment ?? "leading") as any }}
      background={{
        style: props.subtle ? subtleSurfaceBg() : cardSurfaceBg(),
        shape: { type: "rect", cornerRadius: radius, style: "continuous" },
      }}
    >
      {props.children}
    </VStack>
  )
}

function RefreshBadge(props: { time: string; compact?: boolean }) {
  return (
    <Button intent={RefreshTelecomIntent(undefined)} buttonStyle="plain">
      <HStack
        alignment="center"
        spacing={2.5}
        padding={props.compact ? { top: 1, leading: 4, bottom: 1, trailing: 4 } : { top: 2, leading: 6, bottom: 2, trailing: 6 }}
        background={{
          style: pillBg(),
          shape: { type: "capsule", style: "continuous" },
        }}
      >
        <Image systemName="arrow.triangle.2.circlepath" font={7.5} fontWeight="semibold" foregroundStyle={SUB} />
        <Text font={8.5} fontWeight="medium" monospacedDigit foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
          {props.time}
        </Text>
      </HStack>
    </Button>
  )
}

function UnitTag(props: { text: string; theme?: MetricTheme }) {
  return (
    <Text
      font={8.5}
      fontWeight="semibold"
      foregroundStyle={props.theme ? props.theme.tint : SUB}
      padding={{ top: 1.5, leading: 5, bottom: 1.5, trailing: 5 }}
      lineLimit={1}
      minScaleFactor={0.75}
      background={{
        style: props.theme ? props.theme.softBg : pillBg(),
        shape: { type: "capsule", style: "continuous" },
      }}
    >
      {props.text}
    </Text>
  )
}

function CapsuleBar(props: { ratio: number; tint: DC; height?: number }) {
  const h = props.height ?? 4.5
  const r = clamp01(props.ratio)
  return (
    <GeometryReader frame={{ maxWidth: "infinity", height: h }}>
      {(proxy: { size: { width: number; height: number } }) => {
        const totalW = Math.max(1, proxy.size.width)
        const fillW = r <= 0 ? 0 : Math.min(totalW, Math.max(h, totalW * r))
        return (
          <ZStack alignment="leading" frame={{ width: totalW, height: h }}>
            <RoundedRectangle cornerRadius={h / 2} fill={trackBg()} frame={{ width: totalW, height: h }} />
            {fillW > 0 ? (
              <RoundedRectangle cornerRadius={h / 2} fill={props.tint} frame={{ width: fillW, height: h }} />
            ) : null}
          </ZStack>
        )
      }}
    </GeometryReader>
  )
}

function HeaderFeeRow(props: {
  feeTitle: string
  feeBalance: string
  feeUnit: string
  isArrear?: boolean
  updateTime: string
  size?: "normal" | "compact"
}) {
  const feeTheme = props.isArrear ? metricThemes.danger : metricThemes.fee
  const bigFont = props.size === "compact" ? 21 : 24
  return (
    <HStack alignment="top" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
      <VStack alignment="leading" spacing={1} frame={{ minWidth: 0, maxWidth: "infinity", alignment: "leading" as any }}>
        <Text font={9.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.8}>
          {props.feeTitle || "剩余话费"}
        </Text>
        <HStack alignment="lastTextBaseline" spacing={2.5}>
          <Text font={12} fontWeight="bold" foregroundStyle={feeTheme.tint} lineLimit={1}>
            ¥
          </Text>
          <Text
            font={bigFont}
            fontWeight="bold"
            monospacedDigit
            foregroundStyle={props.isArrear ? feeTheme.tint : FG}
            lineLimit={1}
            minScaleFactor={0.55}
          >
            {props.feeBalance}
          </Text>
        </HStack>
      </VStack>
      <VStack alignment="trailing" spacing={4}>
        <TelecomLogo size={22} />
        <RefreshBadge time={props.updateTime} compact />
      </VStack>
    </HStack>
  )
}

// ==================== 1. ProgressList（进度清单 · 默认推荐） ====================

function ProgressListSmall(props: SmallCardProps) {
  const useTotal = !!props.smallMiniBarUseTotalFlow
  const hasOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const showOther = !useTotal && hasOther

  const flowLabel = useTotal ? props.totalFlowLabel : props.flowLabel
  const flowValue = useTotal ? props.totalFlowValue : props.flowValue
  const flowUnit = useTotal ? props.totalFlowUnit : props.flowUnit
  const flowRatio = useTotal ? props.totalFlowRatio : props.flowRatio

  const Row = (p: { label: string; value: string; unit: string; ratio: number; theme: MetricTheme; compact: boolean }) => (
    <VStack alignment="leading" spacing={p.compact ? 2.5 : 3.5} frame={{ minWidth: 0, maxWidth: "infinity" }}>
      <HStack alignment="center" spacing={4} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <RoundedRectangle cornerRadius={1.5} fill={p.theme.tint} frame={{ width: 2.5, height: 10 }} />
        <Text font={9.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
          {p.label}
        </Text>
        <Spacer />
        <Text font={11.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.65}>
          {p.value}
        </Text>
        <Text font={8.5} fontWeight="semibold" foregroundStyle={p.theme.tint} lineLimit={1} minScaleFactor={0.75}>
          {p.unit}
        </Text>
      </HStack>
      <CapsuleBar ratio={p.ratio} tint={p.theme.tint} height={p.compact ? 3.5 : 4.5} />
    </VStack>
  )

  return (
    <SmallShell padding={{ top: 10, leading: 11, bottom: 10, trailing: 11 }}>
      <HeaderFeeRow
        feeTitle={props.feeTitle}
        feeBalance={props.feeBalance}
        feeUnit={props.feeUnit}
        isArrear={props.isArrear}
        updateTime={props.updateTime}
        size={showOther ? "compact" : "normal"}
      />
      <Spacer minLength={6} />
      <GlassBox
        cornerRadius={14}
        padding={showOther ? { top: 7, leading: 8, bottom: 7, trailing: 8 } : { top: 9, leading: 9, bottom: 9, trailing: 9 }}
        spacing={showOther ? 6 : 8}
      >
        <Row label={flowLabel} value={flowValue} unit={flowUnit} ratio={flowRatio} theme={metricThemes.flow} compact={showOther} />
        {showOther ? (
          <Row
            label={props.otherFlowLabel || "定向流量"}
            value={props.otherFlowValue || "0"}
            unit={props.otherFlowUnit || "GB"}
            ratio={props.otherFlowRatio ?? 0}
            theme={metricThemes.flowDir}
            compact
          />
        ) : null}
        <Row
          label={props.voiceLabel}
          value={props.voiceValue}
          unit={props.voiceUnit}
          ratio={props.voiceRatio}
          theme={metricThemes.voice}
          compact={showOther}
        />
      </GlassBox>
    </SmallShell>
  )
}

// ==================== 2. CompactList（紧凑清单） ====================

function CompactListSmall(props: SmallCardProps) {
  const useTotal = !!props.smallMiniBarUseTotalFlow
  const hasOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const showOther = !useTotal && hasOther

  const flowLabel = useTotal ? props.totalFlowLabel : props.flowLabel
  const flowValue = `${useTotal ? props.totalFlowValue : props.flowValue}${useTotal ? props.totalFlowUnit : props.flowUnit}`
  const otherValue = `${props.otherFlowValue ?? "0"}${props.otherFlowUnit ?? "GB"}`
  const voiceValue = `${props.voiceValue}${props.voiceUnit}`

  const Item = (p: { label: string; value: string; theme: MetricTheme }) => (
    <HStack alignment="center" spacing={7} frame={{ minWidth: 0, maxWidth: "infinity" }}>
      <ZStack
        frame={{ width: 20, height: 20 }}
        background={{ style: p.theme.softBg, shape: { type: "rect", cornerRadius: 7, style: "continuous" } }}
      >
        <Image systemName={p.theme.icon} font={9.5} fontWeight="semibold" foregroundStyle={p.theme.tint} />
      </ZStack>
      <Text font={10} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.7}>
        {p.label}
      </Text>
      <Spacer />
      <Text font={12} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
        {p.value}
      </Text>
    </HStack>
  )

  return (
    <SmallShell padding={{ top: 10, leading: 11, bottom: 10, trailing: 11 }}>
      <HeaderFeeRow
        feeTitle={props.feeTitle}
        feeBalance={props.feeBalance}
        feeUnit={props.feeUnit}
        isArrear={props.isArrear}
        updateTime={props.updateTime}
      />
      <Spacer minLength={6} />
      <GlassBox cornerRadius={14} padding={{ top: 8, leading: 8, bottom: 8, trailing: 8 }} spacing={showOther ? 6 : 9}>
        <Item label={flowLabel} value={flowValue} theme={metricThemes.flow} />
        {showOther ? <Item label={props.otherFlowLabel || "定向流量"} value={otherValue} theme={metricThemes.flowDir} /> : null}
        <Item label={props.voiceLabel} value={voiceValue} theme={metricThemes.voice} />
      </GlassBox>
    </SmallShell>
  )
}

// ==================== 3. BalanceFocus（余额主卡） ====================

function BalanceFocusSmall(props: SmallCardProps) {
  const feeTheme = props.isArrear ? metricThemes.danger : metricThemes.fee
  const Tile = (p: { theme: MetricTheme; label: string; value: string; unit: string; ratio: number }) => (
    <GlassBox cornerRadius={14} padding={{ top: 8, leading: 8, bottom: 8, trailing: 8 }} spacing={4}>
      <HStack alignment="center" spacing={4}>
        <Image systemName={p.theme.icon} font={10} fontWeight="semibold" foregroundStyle={p.theme.tint} />
        <Text font={9} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.7}>
          {p.label}
        </Text>
      </HStack>
      <HStack alignment="lastTextBaseline" spacing={2}>
        <Text font={14} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.55}>
          {p.value}
        </Text>
        <Text font={8.5} fontWeight="semibold" foregroundStyle={p.theme.tint} lineLimit={1} minScaleFactor={0.7}>
          {p.unit}
        </Text>
      </HStack>
      <CapsuleBar ratio={p.ratio} tint={p.theme.tint} height={3.5} />
    </GlassBox>
  )

  return (
    <SmallShell padding={{ top: 10, leading: 10, bottom: 10, trailing: 10 }}>
      <GlassBox cornerRadius={15} padding={{ top: 9, leading: 10, bottom: 9, trailing: 10 }} spacing={4}>
        <HStack alignment="center" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
          <TelecomLogo size={20} />
          <Text font={10} fontWeight="semibold" foregroundStyle={SUB} lineLimit={1}>
            {props.feeTitle}
          </Text>
          <Spacer />
          <RefreshBadge time={props.updateTime} compact />
        </HStack>
        <HStack alignment="lastTextBaseline" spacing={3}>
          <Text font={13} fontWeight="bold" foregroundStyle={feeTheme.tint}>
            ¥
          </Text>
          <Text
            font={24}
            fontWeight="bold"
            monospacedDigit
            foregroundStyle={props.isArrear ? feeTheme.tint : FG}
            lineLimit={1}
            minScaleFactor={0.55}
          >
            {props.feeBalance}
          </Text>
        </HStack>
      </GlassBox>
      <Spacer minLength={7} />
      <HStack alignment="center" spacing={7} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <Tile
          theme={metricThemes.flow}
          label={props.totalFlowLabel}
          value={props.totalFlowValue}
          unit={props.totalFlowUnit}
          ratio={props.totalFlowRatio}
        />
        <Tile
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

// ==================== 4. DualGauges（双环仪表 · 真实 SwiftUI Gauge） ====================

function DualGaugesSmall(props: SmallCardProps) {
  const Empty = <Text font={1}> </Text>
  const RingTile = (p: { theme: MetricTheme; label: string; value: string; unit: string; ratio: number }) => {
    const r = clamp01(p.ratio)
    return (
      <GlassBox cornerRadius={14} padding={{ top: 7, leading: 6, bottom: 7, trailing: 6 }} spacing={4} alignment="center">
        <ZStack frame={{ width: 46, height: 46 }}>
          <Gauge
            value={r}
            min={0}
            max={1}
            label={Empty}
            currentValueLabel={Empty}
            gaugeStyle="accessoryCircularCapacity"
            tint={p.theme.tint}
          />
          <VStack alignment="center" spacing={0}>
            <Image systemName={p.theme.icon} font={9} fontWeight="semibold" foregroundStyle={p.theme.tint} />
            <Text font={10} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.7}>
              {`${formatPercent(r)}%`}
            </Text>
          </VStack>
        </ZStack>
        <Text font={11} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
          {`${p.value}${p.unit}`}
        </Text>
        <Text font={8.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.7}>
          {p.label}
        </Text>
      </GlassBox>
    )
  }

  return (
    <SmallShell padding={{ top: 9, leading: 10, bottom: 9, trailing: 10 }}>
      <HStack alignment="center" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <TelecomLogo size={20} />
        <HStack alignment="lastTextBaseline" spacing={2}>
          <Text font={11} fontWeight="bold" foregroundStyle={metricThemes.fee.tint}>
            ¥
          </Text>
          <Text font={18} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
            {props.feeBalance}
          </Text>
        </HStack>
        <Spacer />
        <RefreshBadge time={props.updateTime} compact />
      </HStack>
      <Spacer minLength={6} />
      <HStack alignment="center" spacing={7} frame={{ minWidth: 0, maxWidth: "infinity" }}>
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
  const CardRow = (p: {
    theme: MetricTheme
    title: string
    value: string
    unit: string
    useLogo?: boolean
    ratio?: number
  }) => (
    <GlassBox cornerRadius={13} padding={{ top: 7, leading: 9, bottom: 7, trailing: 9 }} spacing={3}>
      <HStack alignment="center" spacing={8} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <VStack alignment="leading" spacing={1} frame={{ minWidth: 0, maxWidth: "infinity", alignment: "leading" as any }}>
          <Text font={9} fontWeight="medium" foregroundStyle={SUB} lineLimit={1}>
            {p.title}
          </Text>
          <HStack alignment="lastTextBaseline" spacing={3}>
            <Text font={16} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
              {p.value}
            </Text>
            <Text font={9.5} fontWeight="semibold" foregroundStyle={p.theme.tint} lineLimit={1}>
              {p.unit}
            </Text>
          </HStack>
        </VStack>
        {p.useLogo ? (
          <TelecomLogo size={22} />
        ) : (
          <ZStack
            frame={{ width: 24, height: 24 }}
            background={{ style: p.theme.softBg, shape: { type: "rect", cornerRadius: 8, style: "continuous" } }}
          >
            <Image systemName={p.theme.icon} font={11} fontWeight="semibold" foregroundStyle={p.theme.tint} />
          </ZStack>
        )}
      </HStack>
      {typeof p.ratio === "number" ? <CapsuleBar ratio={p.ratio} tint={p.theme.tint} height={3} /> : null}
    </GlassBox>
  )

  return (
    <SmallShell padding={{ top: 9, leading: 10, bottom: 9, trailing: 10 }}>
      <VStack alignment="leading" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <CardRow
          theme={props.isArrear ? metricThemes.danger : metricThemes.fee}
          title={props.feeTitle}
          value={props.feeBalance}
          unit={props.feeUnit}
          useLogo
        />
        <CardRow
          theme={metricThemes.flow}
          title={props.totalFlowLabel}
          value={props.totalFlowValue}
          unit={props.totalFlowUnit}
          ratio={props.totalFlowRatio}
        />
        <CardRow
          theme={metricThemes.voice}
          title={props.voiceLabel}
          value={props.voiceValue}
          unit={props.voiceUnit}
          ratio={props.voiceRatio}
        />
      </VStack>
    </SmallShell>
  )
}

// ==================== 6. IconCells（圆标信息卡） ====================

function IconCellsSmall(props: SmallCardProps) {
  const Cell = (p: { theme: MetricTheme; title: string; value: string; unit: string; useLogo?: boolean }) => (
    <GlassBox cornerRadius={13} padding={{ top: 6.5, leading: 8, bottom: 6.5, trailing: 8 }} spacing={0}>
      <HStack alignment="center" spacing={9} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        {p.useLogo ? (
          <TelecomLogo size={28} />
        ) : (
          <ZStack
            frame={{ width: 28, height: 28 }}
            background={{ style: p.theme.softBg, shape: { type: "capsule", style: "continuous" } }}
          >
            <Image systemName={p.theme.icon} font={12} fontWeight="semibold" foregroundStyle={p.theme.tint} />
          </ZStack>
        )}
        <VStack alignment="leading" spacing={1} frame={{ minWidth: 0, maxWidth: "infinity", alignment: "leading" as any }}>
          <HStack alignment="lastTextBaseline" spacing={2.5}>
            <Text font={15} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
              {p.value}
            </Text>
            <Text font={9} fontWeight="semibold" foregroundStyle={p.theme.tint} lineLimit={1}>
              {p.unit}
            </Text>
          </HStack>
          <Text font={9} fontWeight="medium" foregroundStyle={SUB} lineLimit={1}>
            {p.title}
          </Text>
        </VStack>
      </HStack>
    </GlassBox>
  )

  return (
    <SmallShell padding={{ top: 10, leading: 10, bottom: 10, trailing: 10 }}>
      <VStack alignment="leading" spacing={7} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <Cell theme={metricThemes.fee} title={props.feeTitle} value={props.feeBalance} unit={props.feeUnit} useLogo />
        <Cell theme={metricThemes.flow} title={props.totalFlowLabel} value={props.totalFlowValue} unit={props.totalFlowUnit} />
        <Cell theme={metricThemes.voice} title={props.voiceLabel} value={props.voiceValue} unit={props.voiceUnit} />
      </VStack>
    </SmallShell>
  )
}

// ==================== 7. DualList（上余额下列表） ====================

function DualListSmall(props: SmallCardProps) {
  const showOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const Row = (p: { theme: MetricTheme; label: string; value: string; unit: string }) => (
    <HStack alignment="center" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
      <RoundedRectangle cornerRadius={1.5} fill={p.theme.tint} frame={{ width: 2.5, height: 14 }} />
      <Text font={9.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.7}>
        {p.label}
      </Text>
      <Spacer />
      <Text font={12} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
        {p.value}
      </Text>
      <UnitTag text={p.unit} theme={p.theme} />
    </HStack>
  )

  return (
    <SmallShell padding={{ top: 10, leading: 10, bottom: 10, trailing: 10 }}>
      <GlassBox cornerRadius={14} padding={{ top: 8, leading: 9, bottom: 8, trailing: 9 }} spacing={2}>
        <HeaderFeeRow
          feeTitle={props.feeTitle}
          feeBalance={props.feeBalance}
          feeUnit={props.feeUnit}
          isArrear={props.isArrear}
          updateTime={props.updateTime}
          size="compact"
        />
      </GlassBox>
      <Spacer minLength={6} />
      <GlassBox cornerRadius={14} padding={{ top: 7, leading: 9, bottom: 7, trailing: 9 }} spacing={showOther ? 5 : 7} subtle>
        <Row theme={metricThemes.flow} label={props.flowLabel} value={props.flowValue} unit={props.flowUnit} />
        {showOther ? (
          <Row
            theme={metricThemes.flowDir}
            label={props.otherFlowLabel || "定向流量"}
            value={props.otherFlowValue || "0"}
            unit={props.otherFlowUnit || "GB"}
          />
        ) : null}
        <Row theme={metricThemes.voice} label={props.voiceLabel} value={props.voiceValue} unit={props.voiceUnit} />
      </GlassBox>
    </SmallShell>
  )
}

// ==================== 8. TextList（极简清单） ====================

function TextListSmall(props: SmallCardProps) {
  const showOther = !!(props.otherFlowLabel && props.otherFlowValue != null)
  const Line = (p: { theme: MetricTheme; title: string; value: string }) => (
    <HStack alignment="center" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
      <Image systemName={p.theme.icon} font={10.5} fontWeight="semibold" foregroundStyle={p.theme.tint} frame={{ width: 14 }} />
      <Text font={11} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.7}>
        {p.title}
      </Text>
      <Spacer />
      <Text font={12} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
        {p.value}
      </Text>
    </HStack>
  )

  return (
    <SmallShell padding={{ top: 11, leading: 12, bottom: 11, trailing: 12 }}>
      <HStack alignment="center" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <TelecomLogo size={20} />
        <Text font={11} fontWeight="semibold" foregroundStyle={FG} lineLimit={1}>
          中国电信
        </Text>
        <Spacer />
        <RefreshBadge time={props.updateTime} compact />
      </HStack>
      <Spacer minLength={6} />
      <HStack alignment="lastTextBaseline" spacing={3}>
        <Text font={12} fontWeight="bold" foregroundStyle={metricThemes.fee.tint}>
          ¥
        </Text>
        <Text font={24} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.6}>
          {props.feeBalance}
        </Text>
        <Text font={9.5} fontWeight="medium" foregroundStyle={SUB}>
          {props.feeTitle}
        </Text>
      </HStack>
      <Spacer minLength={8} />
      <VStack alignment="leading" spacing={showOther ? 5.5 : 7.5} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <Line theme={metricThemes.flow} title={props.flowLabel} value={`${props.flowValue}${props.flowUnit}`} />
        {showOther ? (
          <Line
            theme={metricThemes.flowDir}
            title={props.otherFlowLabel || "定向流量"}
            value={`${props.otherFlowValue}${props.otherFlowUnit}`}
          />
        ) : null}
        <Line theme={metricThemes.voice} title={props.voiceLabel} value={`${props.voiceValue}${props.voiceUnit}`} />
      </VStack>
    </SmallShell>
  )
}

// ==================== 9. summary（话费摘要） ====================

function SummarySmall(props: SmallCardProps) {
  const feeTheme = props.isArrear ? metricThemes.danger : metricThemes.fee
  return (
    <SmallShell padding={{ top: 12, leading: 12, bottom: 12, trailing: 12 }}>
      <VStack alignment="center" spacing={6} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <Spacer />
        <TelecomLogo size={38} />
        <Text font={10.5} fontWeight="semibold" foregroundStyle={SUB} lineLimit={1}>
          {props.feeTitle}
        </Text>
        <HStack alignment="lastTextBaseline" spacing={2.5}>
          <Text font={15} fontWeight="bold" foregroundStyle={feeTheme.tint}>
            ¥
          </Text>
          <Text
            font={28}
            fontWeight="bold"
            monospacedDigit
            foregroundStyle={props.isArrear ? feeTheme.tint : FG}
            lineLimit={1}
            minScaleFactor={0.55}
          >
            {props.feeBalance}
          </Text>
        </HStack>
        <RefreshBadge time={props.updateTime} />
        <Spacer />
      </VStack>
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

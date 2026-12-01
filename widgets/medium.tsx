// widgets/medium.tsx — 中号与大号小组件（现代仪表卡 / 全圆环 / 仪表盘 + 大号全景面板）

import { Button, Gauge, GeometryReader, HStack, Image, RoundedRectangle, Spacer, Text, VStack, Widget, ZStack } from "scripting"
import { RefreshTelecomIntent } from "../app_intents"
import type { MediumStyleKey } from "../settings"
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

export type MediumAndLargeProps = {
  layout: MediumStyleKey
  showRemainRatio: boolean
  mobileMasked?: string

  feeTitle: string
  feeBalance: string
  feeUnit: string
  isArrear?: boolean
  updateTime: string
  sourceTag?: string

  flowTitle: string
  flowValueText: string
  flowTotalText: string
  flowRatio: number

  otherTitle?: string
  otherValueText?: string
  otherTotalText?: string
  otherRatio?: number

  voiceTitle: string
  voiceValueText: string
  voiceTotalText: string
  voiceRatio: number
}

const EMPTY_LABEL = <Text font={1}> </Text>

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

function RefreshChip(props: { time: string; sourceTag?: string }) {
  const label = props.sourceTag && props.sourceTag !== "实时" ? `${props.time} · ${props.sourceTag}` : props.time
  return (
    <Button intent={RefreshTelecomIntent(undefined)} buttonStyle="plain">
      <HStack
        alignment="center"
        spacing={3}
        padding={{ top: 2.5, leading: 7, bottom: 2.5, trailing: 7 }}
        background={{
          style: pillBg(),
          shape: { type: "capsule", style: "continuous" },
        }}
      >
        <Image systemName="arrow.triangle.2.circlepath" font={8} fontWeight="semibold" foregroundStyle={SUB} />
        <Text font={9.5} fontWeight="medium" monospacedDigit foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
          {label}
        </Text>
      </HStack>
    </Button>
  )
}

function CapsuleBar(props: { ratio: number; tint: DC; height?: number }) {
  const h = props.height ?? 5.5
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

// ==================== 通用环/仪表盘卡片（中号 & 大号复用） ====================

function FeeRingTile(props: {
  title: string
  balance: string
  unit: string
  isArrear?: boolean
  updateTime: string
  compact?: boolean
}) {
  const feeTheme = props.isArrear ? metricThemes.danger : metricThemes.fee
  return (
    <VStack
      alignment="center"
      spacing={0}
      padding={{ top: 10, leading: 7, bottom: 10, trailing: 7 }}
      frame={{ minWidth: 0, maxWidth: "infinity", maxHeight: "infinity" }}
      background={{
        style: cardSurfaceBg(),
        shape: { type: "rect", cornerRadius: 18, style: "continuous" },
      }}
    >
      <Spacer minLength={2} />
      <VStack alignment="center" spacing={5} frame={{ height: 56 }}>
        <TelecomLogo size={props.compact ? 30 : 34} />
        <RefreshChip time={props.updateTime} />
      </VStack>
      <Spacer minLength={8} />
      <HStack alignment="lastTextBaseline" spacing={1.5}>
        <Text font={10.5} fontWeight="bold" foregroundStyle={feeTheme.tint}>
          ¥
        </Text>
        <Text
          font={props.compact ? 14.5 : 16}
          fontWeight="bold"
          monospacedDigit
          foregroundStyle={props.isArrear ? feeTheme.tint : FG}
          lineLimit={1}
          minScaleFactor={0.6}
        >
          {props.balance}
        </Text>
      </HStack>
      <Spacer minLength={2} />
      <Text font={10} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
        {props.title}
      </Text>
      <Spacer minLength={2} />
    </VStack>
  )
}

function GaugeStatTile(props: {
  title: string
  valueText: string
  theme: MetricTheme
  ratio: number
  dial?: boolean
  compact?: boolean
}) {
  const r = clamp01(props.ratio)
  const ringSize = props.compact ? 52 : 56
  return (
    <VStack
      alignment="center"
      spacing={0}
      padding={{ top: 10, leading: 6, bottom: 10, trailing: 6 }}
      frame={{ minWidth: 0, maxWidth: "infinity", maxHeight: "infinity" }}
      background={{
        style: cardSurfaceBg(),
        shape: { type: "rect", cornerRadius: 18, style: "continuous" },
      }}
    >
      <Spacer minLength={2} />
      <ZStack frame={{ width: ringSize, height: ringSize }}>
        <Gauge
          value={r}
          min={0}
          max={1}
          label={EMPTY_LABEL}
          currentValueLabel={EMPTY_LABEL}
          gaugeStyle={props.dial ? "accessoryCircular" : "accessoryCircularCapacity"}
          tint={props.theme.tint}
        />
        <VStack alignment="center" spacing={1}>
          <Image systemName={props.theme.icon} font={10.5} fontWeight="semibold" foregroundStyle={props.theme.tint} />
          <Text font={11.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.7}>
            {`${formatPercent(r)}%`}
          </Text>
        </VStack>
      </ZStack>
      <Spacer minLength={8} />
      <Text
        font={props.compact ? 14 : 15}
        fontWeight="bold"
        monospacedDigit
        foregroundStyle={FG}
        lineLimit={1}
        minScaleFactor={0.6}
      >
        {props.valueText}
      </Text>
      <Spacer minLength={2} />
      <Text font={10} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.72}>
        {props.title}
      </Text>
      <Spacer minLength={2} />
    </VStack>
  )
}

// ==================== 中号：现代仪表卡（ModernCard） ====================

function MediumModernLayout(props: MediumAndLargeProps) {
  const showOther = !!(props.otherTitle && props.otherValueText)
  const feeTheme = props.isArrear ? metricThemes.danger : metricThemes.fee

  const MetricRow = (p: { theme: MetricTheme; title: string; valueText: string; ratio: number }) => (
    <VStack alignment="leading" spacing={4} frame={{ minWidth: 0, maxWidth: "infinity" }}>
      <HStack alignment="center" spacing={5} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <ZStack
          frame={{ width: 18, height: 18 }}
          background={{ style: p.theme.softBg, shape: { type: "rect", cornerRadius: 6, style: "continuous" } }}
        >
          <Image systemName={p.theme.icon} font={9} fontWeight="semibold" foregroundStyle={p.theme.tint} />
        </ZStack>
        <Text font={11} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
          {p.title}
        </Text>
        <Spacer />
        <Text font={13} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minScaleFactor={0.65}>
          {p.valueText}
        </Text>
        <Text
          font={9.5}
          fontWeight="semibold"
          monospacedDigit
          foregroundStyle={p.theme.tint}
          padding={{ top: 1.5, leading: 5, bottom: 1.5, trailing: 5 }}
          background={{ style: p.theme.softBg, shape: { type: "capsule", style: "continuous" } }}
        >
          {`${formatPercent(p.ratio)}%`}
        </Text>
      </HStack>
      <CapsuleBar ratio={p.ratio} tint={p.theme.tint} height={showOther ? 4.5 : 5.5} />
    </VStack>
  )

  return (
    <HStack
      alignment="center"
      spacing={10}
      padding={{ top: 11, leading: 11, bottom: 11, trailing: 11 }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      widgetBackground={WIDGET_BG}
    >
      {/* 左侧：话费品牌主卡 */}
      <VStack
        alignment="leading"
        spacing={0}
        padding={{ top: 11, leading: 11, bottom: 10, trailing: 10 }}
        frame={{ width: 118, maxHeight: "infinity", alignment: "topLeading" as any }}
        background={{
          style: cardSurfaceBg(),
          shape: { type: "rect", cornerRadius: 18, style: "continuous" },
        }}
      >
        <HStack alignment="center" spacing={6}>
          <TelecomLogo size={24} />
          <VStack alignment="leading" spacing={0.5}>
            <Text font={11} fontWeight="bold" foregroundStyle={FG} lineLimit={1}>
              中国电信
            </Text>
            {props.mobileMasked ? (
              <Text font={8.5} monospacedDigit foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
                {props.mobileMasked}
              </Text>
            ) : null}
          </VStack>
        </HStack>
        <Spacer />
        <Text font={9.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1}>
          {props.feeTitle}
        </Text>
        <HStack alignment="lastTextBaseline" spacing={2}>
          <Text font={12.5} fontWeight="bold" foregroundStyle={feeTheme.tint}>
            ¥
          </Text>
          <Text
            font={23}
            fontWeight="bold"
            monospacedDigit
            foregroundStyle={props.isArrear ? feeTheme.tint : FG}
            lineLimit={1}
            minScaleFactor={0.55}
          >
            {props.feeBalance}
          </Text>
        </HStack>
        <Spacer minLength={6} />
        <RefreshChip time={props.updateTime} />
      </VStack>

      {/* 右侧：流量与语音进度面板 */}
      <VStack
        alignment="leading"
        spacing={showOther ? 9 : 14}
        padding={{ top: 11, leading: 11, bottom: 11, trailing: 11 }}
        frame={{ minWidth: 0, maxWidth: "infinity", maxHeight: "infinity" }}
        background={{
          style: cardSurfaceBg(),
          shape: { type: "rect", cornerRadius: 18, style: "continuous" },
        }}
      >
        <Spacer minLength={0} />
        <MetricRow theme={metricThemes.flow} title={props.flowTitle} valueText={props.flowValueText} ratio={props.flowRatio} />
        {showOther ? (
          <MetricRow
            theme={metricThemes.flowDir}
            title={props.otherTitle || "定向流量"}
            valueText={props.otherValueText || "0MB"}
            ratio={props.otherRatio ?? 0}
          />
        ) : null}
        <MetricRow theme={metricThemes.voice} title={props.voiceTitle} valueText={props.voiceValueText} ratio={props.voiceRatio} />
        <Spacer minLength={0} />
      </VStack>
    </HStack>
  )
}

// ==================== 中号：全圆环 / 仪表盘 ====================

function MediumRingLayout(props: MediumAndLargeProps) {
  const showOther = !!(props.otherTitle && props.otherValueText)
  const dial = props.layout === "DialRing"
  return (
    <HStack
      alignment="center"
      spacing={showOther ? 8 : 10}
      padding={{ top: 11, leading: 11, bottom: 11, trailing: 11 }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      widgetBackground={WIDGET_BG}
    >
      <FeeRingTile
        title={props.feeTitle}
        balance={props.feeBalance}
        unit={props.feeUnit}
        isArrear={props.isArrear}
        updateTime={props.updateTime}
        compact={showOther}
      />
      <GaugeStatTile
        title={props.flowTitle}
        valueText={props.flowValueText}
        theme={metricThemes.flow}
        ratio={props.flowRatio}
        dial={dial}
        compact={showOther}
      />
      {showOther ? (
        <GaugeStatTile
          title={props.otherTitle || "定向流量"}
          valueText={props.otherValueText || "0MB"}
          theme={metricThemes.flowDir}
          ratio={props.otherRatio ?? 0}
          dial={dial}
          compact={showOther}
        />
      ) : null}
      <GaugeStatTile
        title={props.voiceTitle}
        valueText={props.voiceValueText}
        theme={metricThemes.voice}
        ratio={props.voiceRatio}
        dial={dial}
        compact={showOther}
      />
    </HStack>
  )
}

export function MediumLayout(props: MediumAndLargeProps) {
  if (props.layout === "ModernCard") return <MediumModernLayout {...props} />
  return <MediumRingLayout {...props} />
}

// ==================== 大号：中国电信全景仪表盘 ====================

export function LargeLayout(props: MediumAndLargeProps) {
  const showOther = !!(props.otherTitle && props.otherValueText)
  const dial = props.layout === "DialRing"
  const feeTheme = props.isArrear ? metricThemes.danger : metricThemes.fee
  const modeLabel = props.showRemainRatio ? "按剩余显示" : "按已用显示"

  const DetailBarRow = (p: {
    theme: MetricTheme
    title: string
    valueText: string
    totalText: string
    ratio: number
  }) => (
    <VStack alignment="leading" spacing={4.5} frame={{ minWidth: 0, maxWidth: "infinity" }}>
      <HStack alignment="center" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <ZStack
          frame={{ width: 20, height: 20 }}
          background={{ style: p.theme.softBg, shape: { type: "rect", cornerRadius: 6, style: "continuous" } }}
        >
          <Image systemName={p.theme.icon} font={9.5} fontWeight="semibold" foregroundStyle={p.theme.tint} />
        </ZStack>
        <Text font={12} fontWeight="semibold" foregroundStyle={FG} lineLimit={1}>
          {p.title}
        </Text>
        <Text font={10.5} monospacedDigit foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.7}>
          {p.totalText}
        </Text>
        <Spacer />
        <Text font={12.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1}>
          {p.valueText}
        </Text>
        <Text
          font={9.5}
          fontWeight="semibold"
          monospacedDigit
          foregroundStyle={p.theme.tint}
          padding={{ top: 1.5, leading: 6, bottom: 1.5, trailing: 6 }}
          background={{ style: p.theme.softBg, shape: { type: "capsule", style: "continuous" } }}
        >
          {`${formatPercent(p.ratio)}%`}
        </Text>
      </HStack>
      <CapsuleBar ratio={p.ratio} tint={p.theme.tint} height={5.5} />
    </VStack>
  )

  return (
    <VStack
      alignment="leading"
      spacing={10}
      padding={{ top: 13, leading: 13, bottom: 13, trailing: 13 }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" as any }}
      widgetBackground={WIDGET_BG}
    >
      {/* 顶部话费英雄卡 */}
      <VStack
        alignment="leading"
        spacing={8}
        padding={{ top: 11, leading: 13, bottom: 11, trailing: 13 }}
        frame={{ minWidth: 0, maxWidth: "infinity" }}
        background={{
          style: cardSurfaceBg(),
          shape: { type: "rect", cornerRadius: 18, style: "continuous" },
        }}
      >
        <HStack alignment="center" spacing={8} frame={{ minWidth: 0, maxWidth: "infinity" }}>
          <TelecomLogo size={28} />
          <VStack alignment="leading" spacing={1}>
            <Text font={13.5} fontWeight="bold" foregroundStyle={FG} lineLimit={1}>
              中国电信
            </Text>
            <Text font={10} monospacedDigit foregroundStyle={SUB} lineLimit={1}>
              {props.mobileMasked || "套餐余量实时看板"}
            </Text>
          </VStack>
          <Spacer />
          <RefreshChip time={props.updateTime} sourceTag={props.sourceTag} />
        </HStack>

        <HStack alignment="lastTextBaseline" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
          <VStack alignment="leading" spacing={1}>
            <Text font={10} fontWeight="medium" foregroundStyle={SUB}>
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
                minScaleFactor={0.6}
              >
                {props.feeBalance}
              </Text>
              <Text font={11} fontWeight="medium" foregroundStyle={SUB}>
                {props.feeUnit}
              </Text>
            </HStack>
          </VStack>
          <Spacer />
          <Text
            font={10}
            fontWeight="semibold"
            foregroundStyle={metricThemes.fee.tint}
            padding={{ top: 3, leading: 8, bottom: 3, trailing: 8 }}
            background={{ style: metricThemes.fee.softBg, shape: { type: "capsule", style: "continuous" } }}
          >
            {modeLabel}
          </Text>
        </HStack>
      </VStack>

      {/* 中段：环形仪表行 */}
      <HStack alignment="center" spacing={8} frame={{ minWidth: 0, maxWidth: "infinity", height: 112 }}>
        <GaugeStatTile
          title={props.flowTitle}
          valueText={props.flowValueText}
          theme={metricThemes.flow}
          ratio={props.flowRatio}
          dial={dial}
          compact={showOther}
        />
        {showOther ? (
          <GaugeStatTile
            title={props.otherTitle || "定向流量"}
            valueText={props.otherValueText || "0MB"}
            theme={metricThemes.flowDir}
            ratio={props.otherRatio ?? 0}
            dial={dial}
            compact
          />
        ) : null}
        <GaugeStatTile
          title={props.voiceTitle}
          valueText={props.voiceValueText}
          theme={metricThemes.voice}
          ratio={props.voiceRatio}
          dial={dial}
          compact={showOther}
        />
      </HStack>

      {/* 底部：详细进度面板 */}
      <VStack
        alignment="leading"
        spacing={showOther ? 8 : 11}
        padding={{ top: 10, leading: 12, bottom: 10, trailing: 12 }}
        frame={{ minWidth: 0, maxWidth: "infinity", maxHeight: "infinity" }}
        background={{
          style: subtleSurfaceBg(),
          shape: { type: "rect", cornerRadius: 18, style: "continuous" },
        }}
      >
        <Spacer minLength={0} />
        <DetailBarRow
          theme={metricThemes.flow}
          title={props.flowTitle}
          valueText={props.flowValueText}
          totalText={props.flowTotalText}
          ratio={props.flowRatio}
        />
        {showOther ? (
          <DetailBarRow
            theme={metricThemes.flowDir}
            title={props.otherTitle || "定向流量"}
            valueText={props.otherValueText || "0MB"}
            totalText={props.otherTotalText || ""}
            ratio={props.otherRatio ?? 0}
          />
        ) : null}
        <DetailBarRow
          theme={metricThemes.voice}
          title={props.voiceTitle}
          valueText={props.voiceValueText}
          totalText={props.voiceTotalText}
          ratio={props.voiceRatio}
        />
        <Spacer minLength={0} />
      </VStack>
    </VStack>
  )
}

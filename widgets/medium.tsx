// widgets/medium.tsx — 中号(4×2)与大号(4×4)小组件（对齐 scriptgit 精致细描边玻璃卡 + 原生线性进度条）

import { Gauge, HStack, Image, Spacer, Text, VStack, ZStack } from "scripting"
import type { MediumStyleKey } from "../settings"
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
  StatusPill,
  TelecomLogo,
  ThinDivider,
  WIDGET_BG,
  metricThemes,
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

function TopBrandBar(props: { mobileMasked?: string; time: string; sourceTag?: string }) {
  return (
    <HStack alignment="center" spacing={6} frame={{ maxWidth: "infinity" }}>
      <TelecomLogo size={16} />
      <Text font={13.5} fontWeight="bold" foregroundStyle={FG} lineLimit={1}>
        中国电信
      </Text>
      {props.mobileMasked ? (
        <Text font={10.5} monospacedDigit foregroundStyle={SUB} lineLimit={1}>
          {props.mobileMasked}
        </Text>
      ) : null}
      <Spacer minLength={4} />
      <HeaderRefreshButton time={props.time} sourceTag={props.sourceTag} />
    </HStack>
  )
}

// ==================== 环形单卡（中号 & 大号复用） ====================

function FeeRingCard(props: {
  title: string
  balance: string
  isArrear?: boolean
  compact?: boolean
}) {
  const accent = props.isArrear ? RED : BLUE
  return (
    <SoftCard
      cornerRadius={12}
      bg={props.isArrear ? SOFT_BG.red : SOFT_BG.blue}
      padding={{ horizontal: 6, vertical: 8 }}
      spacing={0}
      alignment="center"
      fillHeight
    >
      <Spacer minLength={0} />
      <VStack alignment="center" frame={{ height: props.compact ? 44 : 50 }}>
        <Spacer minLength={0} />
        <TelecomLogo size={props.compact ? 26 : 30} />
        <Spacer minLength={0} />
      </VStack>
      <Spacer minLength={5} />
      <HStack alignment="lastTextBaseline" spacing={1}>
        <Text font={10} fontWeight="bold" foregroundStyle={accent}>
          ¥
        </Text>
        <Text
          font={props.compact ? 14 : 15.5}
          fontWeight="bold"
          monospacedDigit
          foregroundStyle={props.isArrear ? RED : FG}
          lineLimit={1}
          minimumScaleFactor={0.65}
          widgetAccentable
        >
          {props.balance}
        </Text>
      </HStack>
      <Spacer minLength={2} />
      <Text font={9.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minimumScaleFactor={0.75}>
        {props.title}
      </Text>
      <Spacer minLength={0} />
    </SoftCard>
  )
}

function GaugeCard(props: {
  title: string
  valueText: string
  theme: MetricTheme
  ratio: number
  dial?: boolean
  compact?: boolean
}) {
  const r = clamp01(props.ratio)
  const size = props.compact ? 44 : 50
  return (
    <SoftCard cornerRadius={12} padding={{ horizontal: 6, vertical: 8 }} spacing={0} alignment="center" fillHeight>
      <Spacer minLength={0} />
      <ZStack frame={{ width: size, height: size }}>
        <Gauge
          value={r}
          min={0}
          max={1}
          label={EMPTY_LABEL}
          currentValueLabel={EMPTY_LABEL}
          gaugeStyle={props.dial ? "accessoryCircular" : "accessoryCircularCapacity"}
          tint={props.theme.tint}
        />
        <Text
          font={props.compact ? 10.5 : 11.5}
          fontWeight="bold"
          monospacedDigit
          foregroundStyle={FG}
          lineLimit={1}
          minimumScaleFactor={0.7}
          widgetAccentable
        >
          {`${formatPercent(r)}%`}
        </Text>
      </ZStack>
      <Spacer minLength={5} />
      <Text
        font={props.compact ? 13 : 14.5}
        fontWeight="bold"
        monospacedDigit
        foregroundStyle={FG}
        lineLimit={1}
        minimumScaleFactor={0.65}
        widgetAccentable
      >
        {props.valueText}
      </Text>
      <Spacer minLength={2} />
      <Text font={9.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minimumScaleFactor={0.75}>
        {props.title}
      </Text>
      <Spacer minLength={0} />
    </SoftCard>
  )
}

// ==================== 中号：现代仪表卡（ModernCard · 默认） ====================

function MediumModern(props: MediumAndLargeProps) {
  const showOther = !!(props.otherTitle && props.otherValueText)
  const feeAccent = props.isArrear ? RED : BLUE

  const MetricRow = (p: { theme: MetricTheme; title: string; valueText: string; ratio: number }) => (
    <VStack alignment="leading" spacing={3} frame={{ maxWidth: "infinity" }}>
      <HStack alignment="center" spacing={5} frame={{ maxWidth: "infinity" }}>
        <Image systemName={p.theme.icon} font={10} fontWeight="semibold" foregroundStyle={p.theme.tint} frame={{ width: 13 }} widgetAccentable />
        <Text font={10.5} fontWeight="medium" foregroundStyle={SUB} lineLimit={1} minimumScaleFactor={0.75}>
          {p.title}
        </Text>
        <Spacer minLength={2} />
        <Text font={12.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} minimumScaleFactor={0.7} widgetAccentable>
          {p.valueText}
        </Text>
        <Text font={9.5} fontWeight="semibold" monospacedDigit foregroundStyle={p.theme.tint} lineLimit={1}>
          {`${formatPercent(p.ratio)}%`}
        </Text>
      </HStack>
      <LinearBar ratio={p.ratio} tint={p.theme.tint} />
    </VStack>
  )

  return (
    <VStack
      alignment="leading"
      spacing={8}
      padding={{ horizontal: 13, vertical: 11 }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" as any }}
      widgetBackground={WIDGET_BG}
    >
      <TopBrandBar mobileMasked={props.mobileMasked} time={props.updateTime} sourceTag={props.sourceTag} />

      <HStack alignment="center" spacing={8} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        {/* 左侧：柔蓝话费主卡 */}
        <VStack frame={{ width: 112, maxHeight: "infinity" }}>
          <SoftCard
            cornerRadius={12}
            bg={props.isArrear ? SOFT_BG.red : SOFT_BG.blue}
            padding={{ horizontal: 10, vertical: 9 }}
            spacing={0}
            fillHeight
          >
            <HStack alignment="center" spacing={4}>
              <Image systemName="yensign.circle.fill" font={11} foregroundStyle={feeAccent} widgetAccentable />
              <Text font={10} fontWeight="semibold" foregroundStyle={SUB} lineLimit={1}>
                {props.feeTitle}
              </Text>
            </HStack>
            <Spacer />
            <HStack alignment="lastTextBaseline" spacing={1.5}>
              <Text font={12.5} fontWeight="bold" foregroundStyle={feeAccent}>
                ¥
              </Text>
              <Text
                font={23}
                fontWeight="bold"
                monospacedDigit
                foregroundStyle={props.isArrear ? RED : FG}
                lineLimit={1}
                minimumScaleFactor={0.6}
                widgetAccentable
              >
                {props.feeBalance}
              </Text>
            </HStack>
            <Spacer minLength={6} />
            <StatusPill
              text={props.isArrear ? "账户欠费" : props.showRemainRatio ? "按剩余" : "按已用"}
              color={props.isArrear ? RED : BLUE}
              bg={props.isArrear ? SOFT_BG.red : SOFT_BG.blue}
              font={9}
            />
          </SoftCard>
        </VStack>

        {/* 右侧：玻璃细描边余量面板 */}
        <SoftCard
          cornerRadius={12}
          padding={{ horizontal: 10, vertical: showOther ? 7 : 9 }}
          spacing={showOther ? 6 : 11}
          fillHeight
        >
          <Spacer minLength={0} />
          <MetricRow theme={metricThemes.flow} title={props.flowTitle} valueText={props.flowValueText} ratio={props.flowRatio} />
          {showOther ? (
            <>
              <ThinDivider />
              <MetricRow
                theme={metricThemes.flowDir}
                title={props.otherTitle || "定向流量"}
                valueText={props.otherValueText || "0MB"}
                ratio={props.otherRatio ?? 0}
              />
            </>
          ) : null}
          <ThinDivider />
          <MetricRow theme={metricThemes.voice} title={props.voiceTitle} valueText={props.voiceValueText} ratio={props.voiceRatio} />
          <Spacer minLength={0} />
        </SoftCard>
      </HStack>
    </VStack>
  )
}

// ==================== 中号：全圆环 / 仪表盘 ====================

function MediumRings(props: MediumAndLargeProps) {
  const showOther = !!(props.otherTitle && props.otherValueText)
  const dial = props.layout === "DialRing"

  return (
    <VStack
      alignment="leading"
      spacing={8}
      padding={{ horizontal: 13, vertical: 11 }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" as any }}
      widgetBackground={WIDGET_BG}
    >
      <TopBrandBar mobileMasked={props.mobileMasked} time={props.updateTime} sourceTag={props.sourceTag} />

      <HStack alignment="center" spacing={showOther ? 6 : 8} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <FeeRingCard
          title={props.feeTitle}
          balance={props.feeBalance}
          isArrear={props.isArrear}
          compact={showOther}
        />
        <GaugeCard
          title={props.flowTitle}
          valueText={props.flowValueText}
          theme={metricThemes.flow}
          ratio={props.flowRatio}
          dial={dial}
          compact={showOther}
        />
        {showOther ? (
          <GaugeCard
            title={props.otherTitle || "定向流量"}
            valueText={props.otherValueText || "0MB"}
            theme={metricThemes.flowDir}
            ratio={props.otherRatio ?? 0}
            dial={dial}
            compact
          />
        ) : null}
        <GaugeCard
          title={props.voiceTitle}
          valueText={props.voiceValueText}
          theme={metricThemes.voice}
          ratio={props.voiceRatio}
          dial={dial}
          compact={showOther}
        />
      </HStack>
    </VStack>
  )
}

export function MediumLayout(props: MediumAndLargeProps) {
  if (props.layout === "ModernCard") return <MediumModern {...props} />
  return <MediumRings {...props} />
}

// ==================== 大号：中国电信全景看板 ====================

export function LargeLayout(props: MediumAndLargeProps) {
  const showOther = !!(props.otherTitle && props.otherValueText)
  const dial = props.layout === "DialRing"
  const feeAccent = props.isArrear ? RED : BLUE

  const DetailRow = (p: {
    theme: MetricTheme
    title: string
    valueText: string
    totalText: string
    ratio: number
  }) => (
    <VStack alignment="leading" spacing={4.5} frame={{ maxWidth: "infinity" }}>
      <HStack alignment="center" spacing={6} frame={{ maxWidth: "infinity" }}>
        <Image systemName={p.theme.icon} font={11} fontWeight="semibold" foregroundStyle={p.theme.tint} frame={{ width: 14 }} widgetAccentable />
        <Text font={12} fontWeight="semibold" foregroundStyle={FG} lineLimit={1}>
          {p.title}
        </Text>
        {p.totalText ? (
          <Text font={10.5} monospacedDigit foregroundStyle={SUB} lineLimit={1}>
            {p.totalText}
          </Text>
        ) : null}
        <Spacer minLength={4} />
        <Text font={13} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1} widgetAccentable>
          {p.valueText}
        </Text>
        <StatusPill text={`${formatPercent(p.ratio)}%`} color={p.theme.tint} bg={p.theme.softBg} font={9.5} />
      </HStack>
      <LinearBar ratio={p.ratio} tint={p.theme.tint} />
    </VStack>
  )

  return (
    <VStack
      alignment="leading"
      spacing={9}
      padding={{ horizontal: 14, vertical: 13 }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" as any }}
      widgetBackground={WIDGET_BG}
    >
      <TopBrandBar mobileMasked={props.mobileMasked} time={props.updateTime} sourceTag={props.sourceTag} />

      {/* 话费主卡 */}
      <SoftCard
        cornerRadius={14}
        bg={props.isArrear ? SOFT_BG.red : SOFT_BG.blue}
        padding={{ horizontal: 13, vertical: 10 }}
        spacing={2}
      >
        <HStack alignment="center" frame={{ maxWidth: "infinity" }}>
          <VStack alignment="leading" spacing={2}>
            <Text font={10.5} fontWeight="medium" foregroundStyle={SUB}>
              {props.feeTitle}
            </Text>
            <HStack alignment="lastTextBaseline" spacing={2.5}>
              <Text font={15} fontWeight="bold" foregroundStyle={feeAccent}>
                ¥
              </Text>
              <Text
                font={28}
                fontWeight="bold"
                monospacedDigit
                foregroundStyle={props.isArrear ? RED : FG}
                lineLimit={1}
                minimumScaleFactor={0.65}
                widgetAccentable
              >
                {props.feeBalance}
              </Text>
              <Text font={11} foregroundStyle={SUB} padding={{ leading: 2 }}>
                {props.feeUnit}
              </Text>
            </HStack>
          </VStack>
          <Spacer />
          <StatusPill
            text={props.showRemainRatio ? "按剩余显示" : "按已用显示"}
            color={feeAccent}
            bg={props.isArrear ? SOFT_BG.red : SOFT_BG.blue}
            font={10}
          />
        </HStack>
      </SoftCard>

      {/* 中段环形仪表 */}
      <HStack alignment="center" spacing={7} frame={{ maxWidth: "infinity", height: 104 }}>
        <GaugeCard
          title={props.flowTitle}
          valueText={props.flowValueText}
          theme={metricThemes.flow}
          ratio={props.flowRatio}
          dial={dial}
          compact={showOther}
        />
        {showOther ? (
          <GaugeCard
            title={props.otherTitle || "定向流量"}
            valueText={props.otherValueText || "0MB"}
            theme={metricThemes.flowDir}
            ratio={props.otherRatio ?? 0}
            dial={dial}
            compact
          />
        ) : null}
        <GaugeCard
          title={props.voiceTitle}
          valueText={props.voiceValueText}
          theme={metricThemes.voice}
          ratio={props.voiceRatio}
          dial={dial}
          compact={showOther}
        />
      </HStack>

      {/* 底部明细进度卡 */}
      <SoftCard
        cornerRadius={14}
        padding={{ horizontal: 12, vertical: 10 }}
        spacing={showOther ? 7 : 11}
        fillHeight
      >
        <Spacer minLength={0} />
        <DetailRow
          theme={metricThemes.flow}
          title={props.flowTitle}
          valueText={props.flowValueText}
          totalText={props.flowTotalText}
          ratio={props.flowRatio}
        />
        {showOther ? (
          <>
            <ThinDivider />
            <DetailRow
              theme={metricThemes.flowDir}
              title={props.otherTitle || "定向流量"}
              valueText={props.otherValueText || "0MB"}
              totalText={props.otherTotalText || ""}
              ratio={props.otherRatio ?? 0}
            />
          </>
        ) : null}
        <ThinDivider />
        <DetailRow
          theme={metricThemes.voice}
          title={props.voiceTitle}
          valueText={props.voiceValueText}
          totalText={props.voiceTotalText}
          ratio={props.voiceRatio}
        />
        <Spacer minLength={0} />
      </SoftCard>
    </VStack>
  )
}

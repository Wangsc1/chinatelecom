// index.tsx — 中国电信 App 仪表盘与设置页

import {
  Button,
  Form,
  HStack,
  Image,
  Navigation,
  NavigationLink,
  NavigationStack,
  Picker,
  RoundedRectangle,
  Script,
  Section,
  SecureField,
  Spacer,
  Text,
  TextField,
  Toggle,
  VStack,
  Widget,
  ZStack,
  useState,
} from "scripting"

import {
  APP_VERSION,
  MEDIUM_STYLE_OPTIONS,
  REFRESH_OPTIONS,
  SMALL_STYLE_OPTIONS,
  loadChinaTelecomSettings,
  normalizeCacheConfig,
  readFullscreenPref,
  saveChinaTelecomSettings,
  saveFullscreenPref,
  type CacheConfig,
  type CacheMode,
  type ChinaTelecomSettings,
  type MediumStyleKey,
  type SmallCardStyle,
} from "./settings"

import { errToString, formatDuration } from "./storage"
import {
  buildUsageStat,
  clamp01,
  clearTelecomCache,
  formatFlowMB,
  formatPercent,
  loadCarrierData,
  maskMobile,
  readCachedCarrierData,
  type CarrierData,
} from "./telecomApi"
import {
  APP_TILE_BG,
  DIVIDER,
  FG,
  PILL_BG,
  SUB,
  TRACK_BG,
  TelecomLogo,
  metricThemes,
  type DC,
  type MetricTheme,
} from "./theme"
import { applyOnlineUpdate, checkRemoteVersion } from "./updater"

declare const Dialog: any

// ==================== 公共视觉小组件 ====================

function Pill(props: { text: string; color?: DC; bg?: DC }) {
  return (
    <Text
      font={10}
      fontWeight="semibold"
      monospacedDigit
      foregroundStyle={props.color ?? SUB}
      lineLimit={1}
      padding={{ top: 2.5, leading: 7, bottom: 2.5, trailing: 7 }}
      background={{
        style: props.bg ?? PILL_BG,
        shape: { type: "capsule", style: "continuous" },
      }}
    >
      {props.text}
    </Text>
  )
}

function StatusNotice(props: { text: string; icon?: string; color?: DC }) {
  return (
    <HStack alignment="center" spacing={7} padding={{ top: 3, leading: 0, bottom: 3, trailing: 0 }}>
      <Image systemName={props.icon ?? "exclamationmark.triangle.fill"} font={12.5} foregroundStyle={props.color ?? metricThemes.voice.tint} />
      <Text font={12} foregroundStyle={props.color ?? metricThemes.voice.tint} fixedSize={{ horizontal: false, vertical: true }}>
        {props.text}
      </Text>
    </HStack>
  )
}

function SegmentedBar(props: { ratio: number; tint: DC; segments?: number }) {
  const count = props.segments ?? 16
  const lit = Math.round(clamp01(props.ratio) * count)
  return (
    <HStack spacing={2.5} frame={{ minWidth: 0, maxWidth: "infinity" }}>
      {Array.from({ length: count }, (_, idx) => (
        <RoundedRectangle
          key={String(idx)}
          cornerRadius={2}
          fill={idx < lit ? props.tint : TRACK_BG}
          frame={{ maxWidth: "infinity", height: 5 }}
        />
      ))}
    </HStack>
  )
}

function HeroMetricRow(props: {
  theme: MetricTheme
  label: string
  valueText: string
  subText: string
  ratio: number
}) {
  return (
    <VStack alignment="leading" spacing={5} frame={{ minWidth: 0, maxWidth: "infinity" }}>
      <HStack alignment="center" spacing={6} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <ZStack
          frame={{ width: 20, height: 20 }}
          background={{ style: props.theme.softBg, shape: { type: "rect", cornerRadius: 6, style: "continuous" } }}
        >
          <Image systemName={props.theme.icon} font={9.5} fontWeight="semibold" foregroundStyle={props.theme.tint} />
        </ZStack>
        <Text font={12.5} fontWeight="semibold" foregroundStyle={FG} lineLimit={1}>
          {props.label}
        </Text>
        {props.subText ? (
          <Text font={11} monospacedDigit foregroundStyle={SUB} lineLimit={1} minScaleFactor={0.75}>
            {props.subText}
          </Text>
        ) : null}
        <Spacer />
        <Text font={13.5} fontWeight="bold" monospacedDigit foregroundStyle={FG} lineLimit={1}>
          {props.valueText}
        </Text>
        <Pill text={`${formatPercent(props.ratio)}%`} color={props.theme.tint} bg={props.theme.softBg} />
      </HStack>
      <SegmentedBar ratio={props.ratio} tint={props.theme.tint} />
    </VStack>
  )
}

function TelecomHeroCard(props: {
  data: CarrierData | null
  mobile: string
  showRemainRatio: boolean
  busy: boolean
  notice: string
}) {
  const { data, mobile, showRemainRatio, busy, notice } = props
  const masked = maskMobile(mobile) || data?.mobileMasked || ""

  if (!data) {
    return (
      <VStack alignment="leading" spacing={10} padding={{ top: 6, leading: 2, bottom: 6, trailing: 2 }}>
        <HStack alignment="center" spacing={10}>
          <TelecomLogo size={38} />
          <VStack alignment="leading" spacing={2}>
            <Text font={16} fontWeight="bold" foregroundStyle={FG}>
              中国电信余量看板
            </Text>
            <Text font={12} foregroundStyle={SUB}>
              {masked ? `当前账号：${masked}` : "请在下方填写手机号与服务密码开始使用"}
            </Text>
          </VStack>
          <Spacer />
          <Pill text={busy ? "刷新中" : "待刷新"} color={metricThemes.fee.tint} bg={metricThemes.fee.softBg} />
        </HStack>
        {notice ? <StatusNotice text={notice} /> : null}
      </VStack>
    )
  }

  const feeTheme = data.fee.isArrear ? metricThemes.danger : metricThemes.fee
  const flowStat = buildUsageStat(data.flow.total, data.flow.used, showRemainRatio)
  const flowDisp = formatFlowMB(flowStat.display)
  const flowTot = formatFlowMB(flowStat.total)

  const hasOther = !!(data.otherFlow && data.otherFlow.total > 0)
  const otherStat = buildUsageStat(data.otherFlow?.total ?? 0, data.otherFlow?.used ?? 0, showRemainRatio)
  const otherDisp = formatFlowMB(otherStat.display)
  const otherTot = formatFlowMB(otherStat.total)

  const voiceStat = buildUsageStat(data.voice.total, data.voice.used, showRemainRatio)
  const voiceUnit = data.voice.unit || "分钟"

  return (
    <VStack alignment="leading" spacing={12} padding={{ top: 6, leading: 2, bottom: 6, trailing: 2 }}>
      {/* 品牌与状态栏 */}
      <HStack alignment="center" spacing={10} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <TelecomLogo size={36} />
        <VStack alignment="leading" spacing={1.5}>
          <Text font={15.5} fontWeight="bold" foregroundStyle={FG} lineLimit={1}>
            中国电信
          </Text>
          <Text font={11.5} monospacedDigit foregroundStyle={SUB} lineLimit={1}>
            {masked || "已连接账号"}
          </Text>
        </VStack>
        <Spacer />
        <VStack alignment="trailing" spacing={3}>
          <Pill
            text={busy ? "刷新中…" : data.sourceTag || "已同步"}
            color={busy ? metricThemes.fee.tint : metricThemes.flow.tint}
            bg={busy ? metricThemes.fee.softBg : metricThemes.flow.softBg}
          />
          <Text font={10} monospacedDigit foregroundStyle={SUB}>
            {`更新于 ${data.updateTime}`}
          </Text>
        </VStack>
      </HStack>

      {/* 话费主卡 */}
      <HStack
        alignment="center"
        spacing={10}
        padding={{ top: 12, leading: 14, bottom: 12, trailing: 14 }}
        frame={{ minWidth: 0, maxWidth: "infinity" }}
        background={{
          style: data.fee.isArrear ? metricThemes.danger.softBg : APP_TILE_BG,
          shape: { type: "rect", cornerRadius: 14, style: "continuous" },
        }}
      >
        <VStack alignment="leading" spacing={2}>
          <Text font={11.5} fontWeight="medium" foregroundStyle={SUB}>
            {data.fee.title}
          </Text>
          <HStack alignment="lastTextBaseline" spacing={3}>
            <Text font={16} fontWeight="bold" foregroundStyle={feeTheme.tint}>
              ¥
            </Text>
            <Text
              font={30}
              fontWeight="bold"
              monospacedDigit
              foregroundStyle={data.fee.isArrear ? feeTheme.tint : FG}
              lineLimit={1}
              minScaleFactor={0.65}
            >
              {data.fee.balance}
            </Text>
            <Text font={12} fontWeight="medium" foregroundStyle={SUB}>
              {data.fee.unit}
            </Text>
          </HStack>
        </VStack>
        <Spacer />
        <Pill
          text={showRemainRatio ? "剩余视角" : "已用视角"}
          color={feeTheme.tint}
          bg={feeTheme.softBg}
        />
      </HStack>

      <RoundedRectangle cornerRadius={0.5} fill={DIVIDER} frame={{ maxWidth: "infinity", height: 1 }} />

      {/* 流量与语音明细 */}
      <VStack alignment="leading" spacing={10} frame={{ minWidth: 0, maxWidth: "infinity" }}>
        <HeroMetricRow
          theme={metricThemes.flow}
          label={showRemainRatio ? "通用流量" : "已用通用"}
          valueText={`${flowDisp.balance} ${flowDisp.unit}`}
          subText={flowStat.total > 0 ? `/ ${flowTot.balance}${flowTot.unit}` : ""}
          ratio={flowStat.ratio}
        />
        {hasOther ? (
          <HeroMetricRow
            theme={metricThemes.flowDir}
            label={showRemainRatio ? "定向流量" : "已用定向"}
            valueText={`${otherDisp.balance} ${otherDisp.unit}`}
            subText={`/ ${otherTot.balance}${otherTot.unit}`}
            ratio={otherStat.ratio}
          />
        ) : null}
        <HeroMetricRow
          theme={metricThemes.voice}
          label={showRemainRatio ? "剩余语音" : "已用语音"}
          valueText={`${voiceStat.display.toFixed(0)} ${voiceUnit}`}
          subText={voiceStat.total > 0 ? `/ ${voiceStat.total.toFixed(0)}${voiceUnit}` : ""}
          ratio={voiceStat.ratio}
        />
      </VStack>

      {notice ? <StatusNotice text={notice} /> : null}
    </VStack>
  )
}

// ==================== 二级页面：缓存与高级设置 ====================

const CACHE_MODE_OPTIONS: Array<{ label: string; value: CacheMode }> = [
  { label: "自动（推荐）", value: "auto" },
  { label: "只走网络", value: "network_only" },
  { label: "只用缓存", value: "cache_only" },
]

const TTL_FIXED_OPTIONS = [
  { label: "4 小时", value: 240 },
  { label: "6 小时", value: 360 },
  { label: "12 小时", value: 720 },
  { label: "1 天", value: 1440 },
]

const STALE_OPTIONS = [
  { label: "4 小时", value: 240 },
  { label: "6 小时", value: 360 },
  { label: "12 小时", value: 720 },
  { label: "1 天", value: 1440 },
  { label: "2 天", value: 2880 },
  { label: "3 天", value: 4320 },
  { label: "7 天", value: 10080 },
]

function AdvancedSettingsPage(props: {
  settings: ChinaTelecomSettings
  onUpdate: (next: ChinaTelecomSettings) => void
  onCleared: () => void
}) {
  const [cache, setCache] = useState<CacheConfig>(props.settings.cache)
  const [scopeKey, setScopeKey] = useState<string>(props.settings.cacheScopeKey)
  const [fullscreen, setFullscreen] = useState<boolean>(() => readFullscreenPref(true))

  const ttlActualMinutes = Math.max(
    240,
    cache.ttlPolicy === "fixed" ? cache.ttlMinutesFixed : props.settings.refreshInterval,
  )

  function patchCache(patch: Partial<CacheConfig>) {
    const merged = normalizeCacheConfig({ ...cache, ...patch }, props.settings.refreshInterval)
    setCache(merged)
    const next: ChinaTelecomSettings = { ...props.settings, cache: merged, cacheScopeKey: scopeKey.trim() }
    props.onUpdate(next)
  }

  async function handleClearCache(includeAuth: boolean) {
    clearTelecomCache(includeAuth)
    props.onCleared()
    try {
      await Dialog?.alert?.({
        title: includeAuth ? "已清除缓存与登录态" : "已清除数据缓存",
        message: includeAuth ? "下次刷新将重新登录中国电信接口。" : "本地余量缓存已清空，下次刷新将从网络获取最新数据。",
        buttonLabel: "知道了",
      })
    } catch {}
  }

  return (
    <Form navigationTitle="缓存与高级设置" navigationBarTitleDisplayMode="inline">
      <Section
        header={<Text>缓存策略</Text>}
        footer={
          <Text font="caption2" foregroundStyle="secondaryLabel">
            {`当前生效 TTL：${formatDuration(ttlActualMinutes)}；失败兜底窗口：${
              cache.allowStaleOnError ? formatDuration(cache.maxStaleMinutes) : "已关闭"
            }。`}
          </Text>
        }
      >
        <Toggle title="启用本地缓存" value={cache.enabled} onChanged={(v: boolean) => patchCache({ enabled: v })} />

        {cache.enabled ? (
          <>
            <Picker
              title="缓存模式"
              value={cache.mode}
              pickerStyle="menu"
              onChanged={(v: string) => patchCache({ mode: v as CacheMode })}
            >
              {CACHE_MODE_OPTIONS.map((opt) => (
                <Text key={opt.value} tag={opt.value as any}>
                  {opt.label}
                </Text>
              ))}
            </Picker>

            <Picker
              title="缓存有效期策略"
              value={cache.ttlPolicy}
              pickerStyle="menu"
              onChanged={(v: string) => patchCache({ ttlPolicy: v === "fixed" ? "fixed" : "auto" })}
            >
              <Text tag={"auto" as any}>自动（与刷新间隔联动）</Text>
              <Text tag={"fixed" as any}>固定时长</Text>
            </Picker>

            {cache.ttlPolicy === "fixed" ? (
              <Picker
                title="固定有效期"
                value={cache.ttlMinutesFixed}
                pickerStyle="menu"
                onChanged={(v: number) => patchCache({ ttlMinutesFixed: Number(v) })}
              >
                {TTL_FIXED_OPTIONS.map((opt) => (
                  <Text key={String(opt.value)} tag={opt.value as any}>
                    {opt.label}
                  </Text>
                ))}
              </Picker>
            ) : null}

            <Toggle
              title="网络失败时允许兜底旧缓存"
              value={cache.allowStaleOnError}
              onChanged={(v: boolean) => patchCache({ allowStaleOnError: v })}
            />

            {cache.allowStaleOnError ? (
              <Picker
                title="兜底旧缓存最长允许"
                value={cache.maxStaleMinutes}
                pickerStyle="menu"
                onChanged={(v: number) => patchCache({ maxStaleMinutes: Number(v) })}
              >
                {STALE_OPTIONS.map((opt) => (
                  <Text key={String(opt.value)} tag={opt.value as any}>
                    {opt.label}
                  </Text>
                ))}
              </Picker>
            ) : null}

            <Toggle
              title="允许复用旧指纹缓存"
              value={cache.allowStaleOnKeyMismatch}
              onChanged={(v: boolean) => patchCache({ allowStaleOnKeyMismatch: v })}
            />
          </>
        ) : null}
      </Section>

      <Section
        header={<Text>缓存隔离与展示</Text>}
        footer={
          <Text font="caption2" foregroundStyle="secondaryLabel">
            切换全屏/弹层显示模式后，下次打开脚本时生效。
          </Text>
        }
      >
        <TextField
          title="缓存隔离标识"
          value={scopeKey}
          prompt="选填，例如：主号 / 副号"
          onChanged={(v: string) => {
            setScopeKey(v)
            props.onUpdate({ ...props.settings, cache, cacheScopeKey: v.trim() })
          }}
        />
        <Toggle
          title="以全屏页面打开设置"
          value={fullscreen}
          onChanged={(v: boolean) => {
            setFullscreen(v)
            saveFullscreenPref(v)
          }}
        />
      </Section>

      <Section header={<Text>维护操作</Text>}>
        <Button
          title="清除本地余量缓存"
          systemImage="trash"
          action={() => handleClearCache(false)}
        />
        <Button
          title="清除缓存并重置登录态"
          systemImage="arrow.counterclockwise"
          role="destructive"
          action={() => handleClearCache(true)}
        />
      </Section>
    </Form>
  )
}

// ==================== 主页面 ====================

function SettingsView() {
  const dismiss = Navigation.useDismiss()
  const [settings, setSettings] = useState<ChinaTelecomSettings>(() => loadChinaTelecomSettings())
  const [mobile, setMobile] = useState<string>(settings.mobile)
  const [password, setPassword] = useState<string>(settings.password)
  const [deviceID, setDeviceID] = useState<string>(settings.deviceID)
  const [showPassword, setShowPassword] = useState<boolean>(false)

  const [carrierData, setCarrierData] = useState<CarrierData | null>(() => readCachedCarrierData()?.data ?? null)
  const [busy, setBusy] = useState<boolean>(false)
  const [updating, setUpdating] = useState<boolean>(false)
  const [notice, setNotice] = useState<string>("")

  function persistSettings(next: ChinaTelecomSettings, reloadWidgets = true) {
    setSettings(next)
    saveChinaTelecomSettings(next)
    if (reloadWidgets) {
      try {
        Widget.reloadAll()
      } catch {}
    }
  }

  function patchUi(patch: Partial<ChinaTelecomSettings>) {
    const next: ChinaTelecomSettings = {
      ...settings,
      ...patch,
      mobile: mobile.trim(),
      password: password.trim(),
      deviceID: deviceID.trim(),
    }
    persistSettings(next, true)
  }

  async function refreshData(forceRefresh = true, overrideSettings?: ChinaTelecomSettings) {
    if (busy) return
    const active = overrideSettings ?? {
      ...settings,
      mobile: mobile.trim(),
      password: password.trim(),
      deviceID: deviceID.trim(),
    }
    persistSettings(active, false)

    if (!active.mobile || !active.password) {
      setNotice("请先填写中国电信手机号与服务密码")
      return
    }

    setBusy(true)
    setNotice("")
    try {
      const res = await loadCarrierData({ forceRefresh })
      if (res.data) {
        setCarrierData(res.data)
        setNotice(res.stale && res.error ? res.error : "")
      } else {
        setNotice(res.error || "刷新失败，请检查账号或网络")
      }
      try {
        await Widget.reloadAll()
      } catch {}
    } catch (e) {
      setNotice(`刷新异常：${errToString(e)}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleSaveAccountAndRefresh() {
    const m = mobile.trim()
    const p = password.trim()
    const d = deviceID.trim()
    if (!m || !p) {
      setNotice("手机号和服务密码不能为空")
      return
    }
    const accountChanged = m !== settings.mobile || p !== settings.password || d !== settings.deviceID
    if (accountChanged) {
      clearTelecomCache(true)
    }
    const next: ChinaTelecomSettings = { ...settings, mobile: m, password: p, deviceID: d }
    await refreshData(true, next)
  }

  function handlePreview(family: "systemSmall" | "systemMedium" | "systemLarge") {
    const next: ChinaTelecomSettings = {
      ...settings,
      mobile: mobile.trim(),
      password: password.trim(),
      deviceID: deviceID.trim(),
    }
    persistSettings(next, false)
    Widget.preview({ family })
  }

  async function handleCheckUpdate(force = false) {
    if (updating) return
    setUpdating(true)
    try {
      if (!force) {
        const check = await checkRemoteVersion()
        if (!check.ok || !check.hasUpdate) {
          await Dialog?.alert?.({
            title: check.ok ? "检查更新" : "检查失败",
            message: check.message,
            buttonLabel: "知道了",
          })
          return
        }
        const confirmed = await Dialog?.confirm?.({
          title: `发现新版本 v${check.remoteVersion}`,
          message: `当前版本：v${check.localVersion}\n将原地下载最新脚本文件，保留你的账号与全部配置。`,
          confirmLabel: "立即更新",
          cancelLabel: "稍后",
        })
        if (!confirmed) return
      }
      const res = await applyOnlineUpdate(true)
      await Dialog?.alert?.({
        title: res.ok ? "更新完成" : "更新失败",
        message: res.message,
        buttonLabel: "知道了",
      })
      if (res.ok && res.updatedCount > 0) {
        try {
          await Widget.reloadAll()
        } catch {}
        dismiss()
      }
    } finally {
      setUpdating(false)
    }
  }

  const isCompactOrProgress =
    settings.smallCardStyle === "CompactList" || settings.smallCardStyle === "ProgressList"
  const activeSmallMeta = SMALL_STYLE_OPTIONS.find((o) => o.key === settings.smallCardStyle)
  const activeMediumMeta = MEDIUM_STYLE_OPTIONS.find((o) => o.key === settings.mediumStyle)

  return (
    <NavigationStack>
      <Form
        navigationTitle="中国电信"
        navigationBarTitleDisplayMode="inline"
        toolbar={{
          cancellationAction: <Button title="完成" systemImage="xmark" action={dismiss} />,
          primaryAction: (
            <Button
              title={busy ? "刷新中…" : "刷新"}
              systemImage="arrow.clockwise"
              disabled={busy}
              action={() => refreshData(true)}
            />
          ),
        }}
      >
        {/* 1. 顶部实时余量仪表盘 */}
        <Section>
          <TelecomHeroCard
            data={carrierData}
            mobile={mobile}
            showRemainRatio={settings.showRemainRatio}
            busy={busy}
            notice={notice}
          />
        </Section>

        {/* 2. 小组件即时预览 */}
        <Section
          header={<Text>小组件预览</Text>}
          footer={
            <Text font="caption2" foregroundStyle="secondaryLabel">
              修改下方样式后实时生效，可直接点击预览效果；桌面小组件也支持轻点右上角时间胶囊即时刷新。
            </Text>
          }
        >
          <Button
            title="预览小号小组件"
            systemImage="square.grid.2x2"
            action={() => handlePreview("systemSmall")}
          />
          <Button
            title="预览中号小组件"
            systemImage="rectangle.split.2x1"
            action={() => handlePreview("systemMedium")}
          />
          <Button
            title="预览大号小组件"
            systemImage="rectangle.grid.2x2"
            action={() => handlePreview("systemLarge")}
          />
        </Section>

        {/* 3. 中国电信账号 */}
        <Section
          header={<Text>电信账号</Text>}
          footer={
            <Text font="caption2" foregroundStyle="secondaryLabel">
              账号与服务密码仅保存在本机 Scripting Storage，用于直接向中国电信官方接口查询余量；设备 ID 一般可留空。
            </Text>
          }
        >
          <TextField title="手机号" value={mobile} prompt="请输入中国电信手机号" onChanged={setMobile} />
          {showPassword ? (
            <TextField title="服务密码" value={password} prompt="请输入服务密码" onChanged={setPassword} />
          ) : (
            <SecureField title="服务密码" value={password} prompt="请输入服务密码" onChanged={setPassword} />
          )}
          <Toggle title="显示明文密码" value={showPassword} onChanged={setShowPassword} />
          <TextField title="设备 ID（选填）" value={deviceID} prompt="留空自动生成" onChanged={setDeviceID} />
          <Button
            title={busy ? "正在查询…" : "保存账号并立即刷新"}
            systemImage="checkmark.circle.fill"
            disabled={busy}
            action={handleSaveAccountAndRefresh}
          />
        </Section>

        {/* 4. 小组件外观与样式 */}
        <Section
          header={<Text>外观与布局</Text>}
          footer={
            <Text font="caption2" foregroundStyle="secondaryLabel">
              {`小号：${activeSmallMeta?.desc ?? ""}\n中号/大号：${activeMediumMeta?.desc ?? ""}`}
            </Text>
          }
        >
          <Toggle
            title={settings.showRemainRatio ? "指标视角：显示剩余余量" : "指标视角：显示已用额度"}
            value={settings.showRemainRatio}
            onChanged={(v: boolean) => patchUi({ showRemainRatio: v })}
          />

          <Picker
            title="小号组件样式"
            value={settings.smallCardStyle}
            pickerStyle="menu"
            onChanged={(v: string) => patchUi({ smallCardStyle: v as SmallCardStyle })}
          >
            {SMALL_STYLE_OPTIONS.map((opt) => (
              <Text key={opt.key} tag={opt.key as any}>
                {opt.label}
              </Text>
            ))}
          </Picker>

          {isCompactOrProgress ? (
            <Toggle
              title={
                settings.smallMiniBarUseTotalFlow
                  ? "清单模式：总流量 + 语音（2 行）"
                  : "清单模式：通用 + 定向 + 语音（3 行）"
              }
              value={settings.smallMiniBarUseTotalFlow}
              onChanged={(v: boolean) => patchUi({ smallMiniBarUseTotalFlow: v })}
            />
          ) : null}

          <Picker
            title="中号 / 大号样式"
            value={settings.mediumStyle}
            pickerStyle="menu"
            onChanged={(v: string) => patchUi({ mediumStyle: v as MediumStyleKey })}
          >
            {MEDIUM_STYLE_OPTIONS.map((opt) => (
              <Text key={opt.key} tag={opt.key as any}>
                {opt.label}
              </Text>
            ))}
          </Picker>

          <Toggle
            title={settings.mediumUseThreeCard ? "中号 / 大号布局：三卡（合并流量）" : "中号 / 大号布局：四卡（含定向）"}
            value={settings.mediumUseThreeCard}
            onChanged={(v: boolean) => patchUi({ mediumUseThreeCard: v })}
          />

          <Toggle
            title={settings.includeDirectionalInTotal ? "总流量统计：包含定向流量" : "总流量统计：仅通用流量"}
            value={settings.includeDirectionalInTotal}
            onChanged={(v: boolean) => patchUi({ includeDirectionalInTotal: v })}
          />

          <Picker
            title="自动刷新间隔"
            value={settings.refreshInterval}
            pickerStyle="menu"
            onChanged={(v: number) => patchUi({ refreshInterval: Number(v) || 180 })}
          >
            {REFRESH_OPTIONS.map((opt) => (
              <Text key={String(opt.value)} tag={opt.value as any}>
                {opt.label}
              </Text>
            ))}
          </Picker>
        </Section>

        {/* 5. 高级设置与在线更新 */}
        <Section
          header={
            <HStack frame={{ maxWidth: "infinity" }}>
              <Text>更多与更新</Text>
              <Spacer />
              <Text font={11} fontWeight="medium" monospacedDigit foregroundStyle={SUB}>
                {`v${APP_VERSION}`}
              </Text>
            </HStack>
          }
        >
          <NavigationLink
            destination={
              <AdvancedSettingsPage
                settings={settings}
                onUpdate={(next) => persistSettings(next, true)}
                onCleared={() => setCarrierData(null)}
              />
            }
          >
            <HStack alignment="center" spacing={8}>
              <Image systemName="slider.horizontal.3" foregroundStyle={metricThemes.fee.tint} />
              <Text>缓存与高级设置</Text>
            </HStack>
          </NavigationLink>

          <Button
            title={updating ? "正在检查更新…" : "检查在线更新"}
            systemImage="arrow.down.circle"
            disabled={updating}
            action={() => handleCheckUpdate(false)}
          />

          <Button
            title={updating ? "正在下载…" : "强制重新下载脚本"}
            systemImage="arrow.clockwise.icloud"
            disabled={updating}
            action={() => handleCheckUpdate(true)}
          />
        </Section>
      </Form>
    </NavigationStack>
  )
}

async function main() {
  try {
    const fullscreen = readFullscreenPref(true)
    await Navigation.present({
      element: <SettingsView />,
      ...(fullscreen ? { modalPresentationStyle: "fullScreen" } : {}),
    })
    Script.exit()
  } catch (e) {
    try {
      await Dialog?.alert?.({
        title: "脚本运行异常",
        message: errToString(e),
        buttonLabel: "知道了",
      })
    } catch {}
    Script.exit()
  }
}

main()

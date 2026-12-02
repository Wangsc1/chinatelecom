// index.tsx — 中国电信设置页

import {
  Button,
  Capsule,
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
import { clearTelecomCache, loadCarrierData, maskMobile } from "./telecomApi"
import { BLUE, FG, GREEN, INDIGO, ORANGE, PILL_BG, RED, SUB, type DC } from "./theme"

declare const Dialog: any

const ICON_BG = {
  blue: { light: "rgba(0, 122, 255, 0.12)", dark: "rgba(10, 132, 255, 0.22)" },
  green: { light: "rgba(52, 199, 89, 0.13)", dark: "rgba(48, 209, 88, 0.22)" },
  orange: { light: "rgba(255, 149, 0, 0.13)", dark: "rgba(255, 159, 10, 0.22)" },
  indigo: { light: "rgba(88, 86, 214, 0.12)", dark: "rgba(142, 140, 255, 0.22)" },
} as const

function reloadWidgetsSafely(): void {
  try {
    if (typeof Widget !== "undefined" && typeof Widget.reloadAll === "function") {
      void Widget.reloadAll()
    }
  } catch {}
}

function readScriptVersion(): string {
  try {
    const v = String((Script as any)?.metadata?.version ?? "").trim()
    if (v) return v
  } catch {}
  return APP_VERSION
}

// ==================== 公共行与提示 ====================

function StatusNotice(props: { text: string; icon?: string; color?: DC }) {
  return (
    <HStack alignment="center" spacing={6} padding={{ vertical: 2 }}>
      <Image systemName={props.icon ?? "exclamationmark.triangle.fill"} font={12} foregroundStyle={props.color ?? ORANGE} />
      <Text font={12} foregroundStyle={props.color ?? ORANGE} fixedSize={{ horizontal: false, vertical: true }}>
        {props.text}
      </Text>
    </HStack>
  )
}

function SettingIconRow(props: {
  icon: string
  title: string
  subtitle?: string
  trailing?: string
  trailingColor?: DC
  fgColor: DC
  bgColor: DC
  showChevron?: boolean
}) {
  return (
    <HStack alignment="center" spacing={12} padding={{ vertical: 2 }}>
      <ZStack
        alignment="center"
        frame={{ width: 32, height: 32 }}
        background={<RoundedRectangle cornerRadius={8.5} fill={props.bgColor} />}
        fixedSize
      >
        <Image systemName={props.icon} font={14} fontWeight="semibold" foregroundStyle={props.fgColor} />
      </ZStack>
      <VStack alignment="leading" spacing={2}>
        <Text font={15} fontWeight="medium" foregroundStyle={FG} lineLimit={1}>
          {props.title}
        </Text>
        {props.subtitle ? (
          <Text font={12} foregroundStyle={SUB} lineLimit={1}>
            {props.subtitle}
          </Text>
        ) : null}
      </VStack>
      <Spacer minLength={6} />
      {props.trailing ? (
        <Text font={13} monospacedDigit foregroundStyle={props.trailingColor ?? SUB} lineLimit={1}>
          {props.trailing}
        </Text>
      ) : null}
      {props.showChevron ? (
        <Image systemName="chevron.right" font={11} fontWeight="semibold" foregroundStyle={SUB} />
      ) : null}
    </HStack>
  )
}

// ==================== 二级页面：电信账号配置 ====================

function AccountSettingsPage(props: {
  settings: ChinaTelecomSettings
  onSaved: (next: ChinaTelecomSettings) => void
}) {
  const dismiss = Navigation.useDismiss()
  const [mobile, setMobile] = useState<string>(props.settings.mobile)
  const [password, setPassword] = useState<string>(props.settings.password)
  const [deviceID, setDeviceID] = useState<string>(props.settings.deviceID)
  const [showPwd, setShowPwd] = useState<boolean>(false)
  const [saving, setSaving] = useState<boolean>(false)
  const [err, setErr] = useState<string>("")

  async function handleSave() {
    if (saving) return
    const m = mobile.trim()
    const p = password.trim()
    const d = deviceID.trim()
    if (!m || !p) {
      setErr("手机号和服务密码不能为空")
      return
    }
    setSaving(true)
    setErr("")
    try {
      const changed = m !== props.settings.mobile || p !== props.settings.password || d !== props.settings.deviceID
      if (changed) clearTelecomCache(true)
      const next: ChinaTelecomSettings = { ...props.settings, mobile: m, password: p, deviceID: d }
      saveChinaTelecomSettings(next)
      const res = await loadCarrierData({ forceRefresh: true })
      reloadWidgetsSafely()
      props.onSaved(next)
      if (res.data) {
        dismiss()
      } else {
        setErr(res.error || "登录或查询失败，请核对手机号与服务密码")
      }
    } catch (e) {
      setErr(errToString(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Form navigationTitle="电信账号" navigationBarTitleDisplayMode="inline">
      <Section
        header={<Text>登录凭据</Text>}
        footer={
          <Text font="caption2" foregroundStyle="secondaryLabel">
            手机号与服务密码仅保存在本机 Scripting Storage，用于直接请求中国电信官方接口；设备 ID 通常可留空。
          </Text>
        }
      >
        <TextField title="手机号" value={mobile} prompt="请输入中国电信手机号" onChanged={setMobile} />
        {showPwd ? (
          <TextField title="服务密码" value={password} prompt="请输入服务密码" onChanged={setPassword} />
        ) : (
          <SecureField title="服务密码" value={password} prompt="请输入服务密码" onChanged={setPassword} />
        )}
        <Toggle title="显示明文密码" value={showPwd} onChanged={setShowPwd} />
        <TextField title="设备 ID" value={deviceID} prompt="选填，留空自动生成" onChanged={setDeviceID} />
      </Section>

      <Section>
        {err ? <StatusNotice text={err} icon="exclamationmark.circle.fill" color={RED} /> : null}
        <Button
          title={saving ? "验证并刷新中…" : "保存并测试连接"}
          systemImage="checkmark.circle.fill"
          disabled={saving}
          action={handleSave}
        />
      </Section>
    </Form>
  )
}

// ==================== 二级页面：缓存与高级设置 ====================

const CACHE_MODE_OPTIONS: Array<{ label: string; value: CacheMode }> = [
  { label: "自动", value: "auto" },
  { label: "仅网络", value: "network_only" },
  { label: "仅缓存", value: "cache_only" },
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
    props.onUpdate({ ...props.settings, cache: merged, cacheScopeKey: scopeKey.trim() })
  }

  async function handleClear(includeAuth: boolean) {
    clearTelecomCache(includeAuth)
    reloadWidgetsSafely()
    try {
      await Dialog?.alert?.({
        title: includeAuth ? "已重置缓存与登录态" : "已清除本地缓存",
        message: includeAuth ? "下次刷新将重新登录电信账号。" : "本地数据缓存已清空。",
        buttonLabel: "知道了",
      })
    } catch {}
  }

  return (
    <Form navigationTitle="缓存与高级" navigationBarTitleDisplayMode="inline">
      <Section
        header={<Text>缓存策略</Text>}
        footer={
          <Text font="caption2" foregroundStyle="secondaryLabel">
            {`当前有效期 ${formatDuration(ttlActualMinutes)}，失败兜底 ${
              cache.allowStaleOnError ? formatDuration(cache.maxStaleMinutes) : "关闭"
            }。`}
          </Text>
        }
      >
        <Toggle title="启用缓存" value={cache.enabled} onChanged={(v: boolean) => patchCache({ enabled: v })} />
        {cache.enabled ? (
          <>
            <Picker
              title="读取模式"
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
              title="有效期方式"
              value={cache.ttlPolicy}
              pickerStyle="menu"
              onChanged={(v: string) => patchCache({ ttlPolicy: v === "fixed" ? "fixed" : "auto" })}
            >
              <Text tag={"auto" as any}>自动</Text>
              <Text tag={"fixed" as any}>固定</Text>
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
              title="失败时兜底旧缓存"
              value={cache.allowStaleOnError}
              onChanged={(v: boolean) => patchCache({ allowStaleOnError: v })}
            />

            {cache.allowStaleOnError ? (
              <Picker
                title="兜底最长保留"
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
              title="复用旧指纹缓存"
              value={cache.allowStaleOnKeyMismatch}
              onChanged={(v: boolean) => patchCache({ allowStaleOnKeyMismatch: v })}
            />
          </>
        ) : null}
      </Section>

      <Section header={<Text>显示与隔离</Text>}>
        <TextField
          title="隔离标识"
          value={scopeKey}
          prompt="选填（如：主号 / 副号）"
          onChanged={(v: string) => {
            setScopeKey(v)
            props.onUpdate({ ...props.settings, cache, cacheScopeKey: v.trim() })
          }}
        />
        <Toggle
          title="全屏打开设置"
          value={fullscreen}
          onChanged={(v: boolean) => {
            setFullscreen(v)
            saveFullscreenPref(v)
          }}
        />
      </Section>

      <Section header={<Text>数据清理</Text>}>
        <Button title="清除本地余量缓存" systemImage="trash" action={() => handleClear(false)} />
        <Button title="重置缓存与登录态" systemImage="arrow.counterclockwise" role="destructive" action={() => handleClear(true)} />
      </Section>
    </Form>
  )
}

// ==================== 主页面 ====================

function SettingsView() {
  const dismiss = Navigation.useDismiss()
  const scriptVersion = readScriptVersion()
  const [settings, setSettings] = useState<ChinaTelecomSettings>(() => loadChinaTelecomSettings())
  const [busy, setBusy] = useState<boolean>(false)

  function persist(next: ChinaTelecomSettings, reload = true) {
    setSettings(next)
    saveChinaTelecomSettings(next)
    if (reload) reloadWidgetsSafely()
  }

  function patchUi(patch: Partial<ChinaTelecomSettings>) {
    persist({ ...settings, ...patch }, true)
  }

  async function refreshNow() {
    if (busy) return
    if (!settings.mobile || !settings.password) {
      try {
        await Dialog?.alert?.({
          title: "尚未配置账号",
          message: "请先进入「电信账号」填写手机号与服务密码。",
          buttonLabel: "知道了",
        })
      } catch {}
      return
    }
    setBusy(true)
    try {
      const res = await loadCarrierData({ forceRefresh: true })
      reloadWidgetsSafely()
      if (!res.data || (res.stale && res.error)) {
        await Dialog?.alert?.({
          title: res.data ? "已使用兜底缓存" : "刷新失败",
          message: res.error || "请检查账号、密码或网络连接。",
          buttonLabel: "知道了",
        })
      }
    } catch (e) {
      try {
        await Dialog?.alert?.({
          title: "刷新异常",
          message: errToString(e),
          buttonLabel: "知道了",
        })
      } catch {}
    } finally {
      setBusy(false)
    }
  }

  async function handlePreviewWidget() {
    try {
      if (typeof Widget !== "undefined" && typeof Widget.preview === "function") {
        await Widget.preview({ family: "systemMedium" })
        return
      }
      await Dialog?.alert?.({
        title: "无法预览",
        message: "当前 Scripting 版本不支持小组件预览。",
        buttonLabel: "知道了",
      })
    } catch (e) {
      try {
        await Dialog?.alert?.({
          title: "预览小组件失败",
          message: errToString(e),
          buttonLabel: "知道了",
        })
      } catch {}
    }
  }

  async function handleReloadWidgets() {
    reloadWidgetsSafely()
    try {
      await Dialog?.alert?.({
        title: "已请求刷新",
        message: "已将当前余量与外观设置同步至桌面小组件。",
        buttonLabel: "好",
      })
    } catch {}
  }

  const isListSmallStyle = settings.smallCardStyle === "CompactList" || settings.smallCardStyle === "ProgressList"
  const masked = maskMobile(settings.mobile)
  const cacheSummary = !settings.cache.enabled
    ? "已关闭"
    : settings.cache.mode === "network_only"
      ? "仅网络"
      : settings.cache.mode === "cache_only"
        ? "仅缓存"
        : `自动 · ${formatDuration(
            Math.max(240, settings.cache.ttlPolicy === "fixed" ? settings.cache.ttlMinutesFixed : settings.refreshInterval),
          )}`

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
              action={refreshNow}
            />
          ),
        }}
      >
        {/* 1. 账号与策略（置顶） */}
        <Section
          header={
            <HStack frame={{ maxWidth: "infinity" }}>
              <Text>账号与策略</Text>
              <Spacer />
              <ZStack alignment="center" background={<Capsule fill={PILL_BG} />} fixedSize>
                <Text font={11} fontWeight="semibold" monospacedDigit foregroundStyle={SUB} padding={{ horizontal: 8, vertical: 2 }}>
                  {`v${scriptVersion}`}
                </Text>
              </ZStack>
            </HStack>
          }
        >
          <NavigationLink
            destination={
              <AccountSettingsPage
                settings={settings}
                onSaved={(next) => setSettings(next)}
              />
            }
          >
            <SettingIconRow
              icon="person.crop.circle.fill"
              title="电信账号"
              subtitle="手机号、服务密码与设备标识"
              trailing={masked || "未配置"}
              trailingColor={masked ? SUB : ORANGE}
              fgColor={INDIGO}
              bgColor={ICON_BG.indigo}
            />
          </NavigationLink>

          <NavigationLink
            destination={
              <AdvancedSettingsPage
                settings={settings}
                onUpdate={(next) => persist(next, true)}
              />
            }
          >
            <SettingIconRow
              icon="slider.horizontal.3"
              title="缓存与高级"
              subtitle="TTL、失败兜底与清理本地缓存"
              trailing={cacheSummary}
              fgColor={ORANGE}
              bgColor={ICON_BG.orange}
            />
          </NavigationLink>
        </Section>

        {/* 2. 桌面小组件（参考 scriptgit 原生预览与刷新入口） */}
        <Section header={<Text>桌面小组件</Text>}>
          <Button
            buttonStyle="plain"
            contentShape={{ kind: "interaction", shape: "rect" }}
            action={() => void handlePreviewWidget()}
          >
            <SettingIconRow
              icon="rectangle.on.rectangle.angled"
              title="预览桌面小组件"
              subtitle="实时查看小号、中号与大号效果"
              fgColor={BLUE}
              bgColor={ICON_BG.blue}
              showChevron
            />
          </Button>

          <Button
            buttonStyle="plain"
            contentShape={{ kind: "interaction", shape: "rect" }}
            action={() => void handleReloadWidgets()}
          >
            <SettingIconRow
              icon="arrow.clockwise.circle.fill"
              title="立即刷新桌面小组件"
              subtitle="将当前话费、流量与语音同步到桌面"
              fgColor={GREEN}
              bgColor={ICON_BG.green}
            />
          </Button>
        </Section>

        {/* 3. 小组件外观 */}
        <Section header={<Text>小组件外观</Text>}>
          <Picker
            title="小号样式"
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

          {isListSmallStyle ? (
            <Toggle
              title="小号合并总流量"
              value={settings.smallMiniBarUseTotalFlow}
              onChanged={(v: boolean) => patchUi({ smallMiniBarUseTotalFlow: v })}
            />
          ) : null}

          <Picker
            title="中 / 大号样式"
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
            title="三卡简洁布局"
            value={settings.mediumUseThreeCard}
            onChanged={(v: boolean) => patchUi({ mediumUseThreeCard: v })}
          />

          <Toggle
            title="显示剩余比例"
            value={settings.showRemainRatio}
            onChanged={(v: boolean) => patchUi({ showRemainRatio: v })}
          />

          <Toggle
            title="总流量含定向"
            value={settings.includeDirectionalInTotal}
            onChanged={(v: boolean) => patchUi({ includeDirectionalInTotal: v })}
          />

          <Picker
            title="刷新间隔"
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

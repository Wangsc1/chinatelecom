// updater.ts — 原地在线更新（保留本地账号、设置与 script.json 远程来源信息）

import { fetch, Script } from "scripting"
import { APP_VERSION, REPO_BRANCH, REPO_NAME, REPO_OWNER } from "./settings"
import { errToString } from "./storage"

declare const FileManager: any

const RAW_BASE = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${REPO_BRANCH}`

// 更新文件清单：刻意不包含 script.json，避免覆盖 Scripting 导入时记录的本地远程来源信息
const UPDATE_FILES = [
  "storage.ts",
  "settings.ts",
  "theme.tsx",
  "telecomApi.ts",
  "updater.ts",
  "app_intents.tsx",
  "widgets/small.tsx",
  "widgets/medium.tsx",
  "widgets/root.tsx",
  "widget.tsx",
  "index.tsx",
]

export type UpdateCheckResult = {
  ok: boolean
  hasUpdate: boolean
  localVersion: string
  remoteVersion: string
  message: string
}

export type UpdateApplyResult = {
  ok: boolean
  updatedCount: number
  remoteVersion: string
  message: string
}

function compareVersions(a: string, b: string): number {
  const pa = String(a || "0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0)
  const pb = String(b || "0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0)
  const len = Math.max(pa.length, pb.length)
  for (let i = 0; i < len; i++) {
    const va = pa[i] ?? 0
    const vb = pb[i] ?? 0
    if (va !== vb) return va > vb ? 1 : -1
  }
  return 0
}

async function fetchTextNoCache(url: string): Promise<string> {
  const sep = url.includes("?") ? "&" : "?"
  const resp = await fetch(`${url}${sep}_t=${Date.now()}`, {
    headers: { "Cache-Control": "no-cache" },
  })
  if (!resp || !resp.ok) {
    throw new Error(`下载失败（HTTP ${(resp as any)?.status ?? "未知"}）：${url}`)
  }
  const text = await resp.text()
  if (!text || !text.trim()) {
    throw new Error(`下载内容为空：${url}`)
  }
  return text
}

export async function checkRemoteVersion(): Promise<UpdateCheckResult> {
  try {
    const raw = await fetchTextNoCache(`${RAW_BASE}/script.json`)
    const meta = JSON.parse(raw)
    const remoteVersion = String(meta?.version || "").trim()
    if (!remoteVersion) {
      return {
        ok: false,
        hasUpdate: false,
        localVersion: APP_VERSION,
        remoteVersion: "",
        message: "远端 script.json 未包含有效版本号",
      }
    }
    const cmp = compareVersions(remoteVersion, APP_VERSION)
    return {
      ok: true,
      hasUpdate: cmp > 0,
      localVersion: APP_VERSION,
      remoteVersion,
      message:
        cmp > 0
          ? `发现新版本 v${remoteVersion}（当前 v${APP_VERSION}）`
          : `当前已是最新版本（v${APP_VERSION}）`,
    }
  } catch (e) {
    return {
      ok: false,
      hasUpdate: false,
      localVersion: APP_VERSION,
      remoteVersion: "",
      message: `检查更新失败：${errToString(e)}`,
    }
  }
}

function ensureDir(dirPath: string) {
  try {
    if (!FileManager) return
    const exists =
      typeof FileManager.existsSync === "function"
        ? FileManager.existsSync(dirPath)
        : typeof FileManager.fileExists === "function"
          ? FileManager.fileExists(dirPath)
          : false
    if (!exists) {
      if (typeof FileManager.createDirectorySync === "function") {
        FileManager.createDirectorySync(dirPath, true)
      } else if (typeof FileManager.createDirectory === "function") {
        FileManager.createDirectory(dirPath, true)
      }
    }
  } catch {}
}

function writeScriptFile(fullPath: string, content: string) {
  if (!FileManager) throw new Error("当前环境不支持 FileManager 写入")
  if (typeof FileManager.writeAsStringSync === "function") {
    FileManager.writeAsStringSync(fullPath, content)
    return
  }
  if (typeof FileManager.writeString === "function") {
    FileManager.writeString(fullPath, content)
    return
  }
  throw new Error("未找到可用的文件写入接口")
}

export async function applyOnlineUpdate(force = false): Promise<UpdateApplyResult> {
  const check = await checkRemoteVersion()
  if (!check.ok) {
    return {
      ok: false,
      updatedCount: 0,
      remoteVersion: check.remoteVersion,
      message: check.message,
    }
  }

  if (!force && !check.hasUpdate) {
    return {
      ok: true,
      updatedCount: 0,
      remoteVersion: check.remoteVersion,
      message: `当前已是最新版本（v${APP_VERSION}）`,
    }
  }

  const baseDir = String((Script as any)?.directory || "").replace(/\/+$/, "")
  if (!baseDir) {
    return {
      ok: false,
      updatedCount: 0,
      remoteVersion: check.remoteVersion,
      message: "无法获取当前脚本目录（Script.directory）",
    }
  }

  // 全部下载并校验非空后再统一写入，减少网络中断造成的部分更新风险
  const downloaded: Array<{ relPath: string; content: string }> = []
  try {
    for (const relPath of UPDATE_FILES) {
      const content = await fetchTextNoCache(`${RAW_BASE}/${relPath}`)
      downloaded.push({ relPath, content })
    }
  } catch (e) {
    return {
      ok: false,
      updatedCount: 0,
      remoteVersion: check.remoteVersion,
      message: `下载更新文件失败（未修改本地脚本）：${errToString(e)}`,
    }
  }

  try {
    ensureDir(`${baseDir}/widgets`)
    for (const item of downloaded) {
      const target = `${baseDir}/${item.relPath}`
      writeScriptFile(target, item.content)
    }
    return {
      ok: true,
      updatedCount: downloaded.length,
      remoteVersion: check.remoteVersion,
      message: `已更新至 v${check.remoteVersion}（共 ${downloaded.length} 个文件）。请关闭后重新打开脚本以生效。`,
    }
  } catch (e) {
    return {
      ok: false,
      updatedCount: 0,
      remoteVersion: check.remoteVersion,
      message: `写入本地文件时出错：${errToString(e)}。建议重新执行「强制重新下载」。`,
    }
  }
}

// app_intents.tsx — 桌面小组件点击一键刷新意图（支持按当前小组件所属账号定向刷新）

import { AppIntentManager, AppIntentProtocol, Widget } from "scripting"
import { loadTelecomAccounts } from "./settings"
import { loadAccountCarrierData, refreshAllAccounts } from "./telecomApi"

export const RefreshTelecomIntent = AppIntentManager.register({
  name: "RefreshTelecomIntent",
  protocol: AppIntentProtocol.AppIntent,
  perform: async (accountId: string) => {
    try {
      const targetId = String(accountId ?? "").trim()
      const accounts = loadTelecomAccounts()
      const target = targetId ? accounts.find((a) => a.id === targetId) : undefined
      if (target) {
        await loadAccountCarrierData(target, { forceRefresh: true })
      } else {
        await refreshAllAccounts()
      }
    } finally {
      await Widget.reloadAll()
    }
  },
})

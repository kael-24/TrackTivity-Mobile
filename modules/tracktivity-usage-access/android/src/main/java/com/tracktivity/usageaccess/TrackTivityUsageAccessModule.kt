package com.tracktivity.usageaccess

import android.Manifest
import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class TrackTivityUsageAccessModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TrackTivityUsageAccess")

    Function("hasUsageAccess") {
      val context = requireContext()
      hasUsageAccess(context)
    }

    Function("openUsageAccessSettings") {
      val context = requireContext()
      val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      context.startActivity(intent)
    }

    AsyncFunction("queryUsageEvents") { startMs: Double, endMs: Double ->
      val context = requireContext()
      if (!hasUsageAccess(context)) {
        return@AsyncFunction emptyList<Map<String, Any?>>()
      }

      val usageStatsManager = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
      val events = usageStatsManager.queryEvents(startMs.toLong(), endMs.toLong())
      val event = UsageEvents.Event()
      val results = mutableListOf<Map<String, Any?>>()

      while (events.hasNextEvent()) {
        events.getNextEvent(event)
        val eventType = normalizeEventType(event.eventType)

        if (eventType != null) {
          results.add(
            mapOf(
              "packageName" to event.packageName,
              "className" to event.className,
              "eventType" to eventType,
              "timestampMs" to event.timeStamp.toDouble()
            )
          )
        }
      }

      results
    }

    Function("getInstalledAppLabel") { packageName: String ->
      val context = requireContext()
      val packageManager = context.packageManager

      try {
        val applicationInfo = packageManager.getApplicationInfo(packageName, 0)
        packageManager.getApplicationLabel(applicationInfo).toString()
      } catch (_: PackageManager.NameNotFoundException) {
        null
      }
    }
  }

  private fun requireContext(): Context {
    return appContext.reactContext ?: throw Exceptions.ReactContextLost()
  }

  private fun hasUsageAccess(context: Context): Boolean {
    val appOpsManager = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
    val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      appOpsManager.unsafeCheckOpNoThrow(
        AppOpsManager.OPSTR_GET_USAGE_STATS,
        android.os.Process.myUid(),
        context.packageName
      )
    } else {
      @Suppress("DEPRECATION")
      appOpsManager.checkOpNoThrow(
        AppOpsManager.OPSTR_GET_USAGE_STATS,
        android.os.Process.myUid(),
        context.packageName
      )
    }

    if (mode == AppOpsManager.MODE_ALLOWED) {
      return true
    }

    return context.checkCallingOrSelfPermission(Manifest.permission.PACKAGE_USAGE_STATS) ==
      PackageManager.PERMISSION_GRANTED
  }

  private fun normalizeEventType(type: Int): String? {
    return when (type) {
      UsageEvents.Event.MOVE_TO_FOREGROUND -> "foreground"
      UsageEvents.Event.MOVE_TO_BACKGROUND -> "background"
      UsageEvents.Event.ACTIVITY_RESUMED -> "foreground"
      UsageEvents.Event.ACTIVITY_PAUSED -> "background"
      else -> null
    }
  }
}

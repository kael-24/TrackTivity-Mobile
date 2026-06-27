const { AndroidConfig, withAndroidManifest } = require('@expo/config-plugins');

const usageStatsPermission = 'android.permission.PACKAGE_USAGE_STATS';
const foregroundServicePermission = 'android.permission.FOREGROUND_SERVICE';

module.exports = function withTrackTivityUsageAccess(config) {
  return withAndroidManifest(config, (configWithManifest) => {
    const manifest = configWithManifest.modResults;

    AndroidConfig.Permissions.addPermission(manifest, usageStatsPermission);
    AndroidConfig.Permissions.addPermission(manifest, foregroundServicePermission);

    return configWithManifest;
  });
};

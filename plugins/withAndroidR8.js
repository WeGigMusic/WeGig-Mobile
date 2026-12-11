const { withAppBuildGradle, withGradleProperties } = require('expo/config-plugins');

module.exports = function withAndroidR8(config) {
  if (process.env.WEGIG_ANDROID_R8 !== '1') return config;

  config = withGradleProperties(config, (config) => {
    const key = 'android.enableMinifyInReleaseBuilds';
    config.modResults = config.modResults.filter(
      (entry) => entry.type !== 'property' || entry.key !== key
    );
    config.modResults.push({ type: 'property', key, value: 'true' });
    return config;
  });

  return withAppBuildGradle(config, (config) => {
    const original = 'getDefaultProguardFile("proguard-android.txt")';
    if (!config.modResults.contents.includes(original)) {
      throw new Error('Unable to select the optimising R8 rules in the Expo Android template.');
    }

    config.modResults.contents = config.modResults.contents.replace(
      original,
      'getDefaultProguardFile("proguard-android-optimize.txt")'
    );
    return config;
  });
};

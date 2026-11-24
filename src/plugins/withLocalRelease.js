// Expo config plugin: ρυθμίσεις για τοπικό build μέσω Android Studio / Gradle.
// Εφαρμόζεται αυτόματα σε κάθε `npx expo prebuild`, ώστε να μη χρειάζεται να
// ξαναγίνονται χειροκίνητα οι αλλαγές στον φάκελο android.
//
// Τι κάνει:
//  1. Manifest: android.hardware.screen.portrait ως ΠΡΟΑΙΡΕΤΙΚΟ (αλλιώς το Play Console
//     το θεωρεί απαιτούμενο και περιορίζει τις συσκευές).
//  2. gradle.properties: περισσότερη μνήμη (διορθώνει το σφάλμα "Metaspace") + R8/mapping.txt.
//  3. build.gradle: release υπογραφή από το keystore του EAS (credentials.json) αντί για debug.
//  4. local.properties: sdk.dir (μόνο σε Windows, τοπικά).
//
// Στο EAS cloud build (EAS_BUILD=true) δεν κάνει τίποτα από τα 3 και 4, ώστε να μη
// συγκρούεται με τη δική του διαχείριση credentials.

const fs = require('fs');
const path = require('path');

const SDK_DIR = 'C:/Users/makni/AppData/Local/Android/Sdk';
const MARKER = 'easCredsFile';

const CREDS_BLOCK = `
// --- withLocalRelease: κλειδί υπογραφής release από το credentials.json ---
def easCredsFile = new File(projectRoot, "credentials.json")
if (!easCredsFile.exists()) {
    throw new GradleException("Λείπει το credentials.json στη ρίζα του project: " + easCredsFile)
}
def easCreds = new groovy.json.JsonSlurper().parse(easCredsFile).android.keystore
// -----------------------------------------------------------------------
`;

const RELEASE_SIGNING = `        release {
            storeFile new File(projectRoot, easCreds.keystorePath)
            storePassword easCreds.keystorePassword
            keyAlias easCreds.keyAlias
            keyPassword easCreds.keyPassword
        }
`;

// Καθαρή συνάρτηση (testable): παίρνει το κείμενο του app/build.gradle και το επιστρέφει τροποποιημένο.
function patchBuildGradle(src) {
  if (src.includes(MARKER)) return src; // ήδη εφαρμοσμένο
  let out = src;

  const rootDef = 'def projectRoot = rootDir.getAbsoluteFile().getParentFile().getAbsolutePath()\n';
  if (!out.includes(rootDef)) throw new Error('withLocalRelease: δεν βρέθηκε το projectRoot στο build.gradle');
  out = out.replace(rootDef, rootDef + CREDS_BLOCK);

  // νέο signingConfigs.release, μετά το debug
  const debugBlock = /(signingConfigs\s*\{\s*debug\s*\{[^}]*\}\s*\n)/;
  if (!debugBlock.test(out)) throw new Error('withLocalRelease: δεν βρέθηκε το signingConfigs.debug');
  out = out.replace(debugBlock, (m) => m + RELEASE_SIGNING);

  // το buildTypes.release να χρησιμοποιεί το release signing
  const releaseType = /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/;
  if (!releaseType.test(out)) throw new Error('withLocalRelease: δεν βρέθηκε το signingConfig στο buildTypes.release');
  out = out.replace(releaseType, '$1signingConfig signingConfigs.release');

  return out;
}

function setProp(list, key, value) {
  const existing = list.find((p) => p.type === 'property' && p.key === key);
  if (existing) existing.value = value;
  else list.push({ type: 'property', key, value });
}

function withLocalRelease(config) {
  const {
    withAndroidManifest,
    withAppBuildGradle,
    withGradleProperties,
    withDangerousMod,
  } = require('expo/config-plugins');

  const isEas = !!process.env.EAS_BUILD;

  // 1. Manifest
  config = withAndroidManifest(config, (c) => {
    const manifest = c.modResults.manifest;
    manifest['uses-feature'] = manifest['uses-feature'] || [];
    const name = 'android.hardware.screen.portrait';
    const found = manifest['uses-feature'].find((f) => f.$ && f.$['android:name'] === name);
    if (found) found.$['android:required'] = 'false';
    else manifest['uses-feature'].push({ $: { 'android:name': name, 'android:required': 'false' } });
    return c;
  });

  if (isEas) return config;

  // 2. gradle.properties
  config = withGradleProperties(config, (c) => {
    setProp(c.modResults, 'org.gradle.jvmargs', '-Xmx4096m -XX:MaxMetaspaceSize=1024m');
    setProp(c.modResults, 'kotlin.daemon.jvmargs', '-Xmx2048m -XX:MaxMetaspaceSize=1024m');
    setProp(c.modResults, 'android.enableMinifyInReleaseBuilds', 'true');
    return c;
  });

  // 3. build.gradle — μόνο αν υπάρχει credentials.json (αλλιώς μένει debug υπογραφή)
  const credsPath = path.join(config._internal?.projectRoot || process.cwd(), 'credentials.json');
  if (fs.existsSync(credsPath)) {
    config = withAppBuildGradle(config, (c) => {
      if (c.modResults.language !== 'groovy') throw new Error('withLocalRelease: αναμενόταν groovy build.gradle');
      c.modResults.contents = patchBuildGradle(c.modResults.contents);
      return c;
    });
  } else {
    console.warn('[withLocalRelease] Δεν βρέθηκε credentials.json — το release build θα υπογραφεί με debug κλειδί!');
  }

  // 4. local.properties (Windows, τοπικά)
  if (process.platform === 'win32') {
    config = withDangerousMod(config, [
      'android',
      async (c) => {
        const file = path.join(c.modRequest.platformProjectRoot, 'local.properties');
        if (!fs.existsSync(file)) fs.writeFileSync(file, `sdk.dir=${SDK_DIR}\n`);
        return c;
      },
    ]);
  }

  return config;
}

module.exports = withLocalRelease;
module.exports.patchBuildGradle = patchBuildGradle;

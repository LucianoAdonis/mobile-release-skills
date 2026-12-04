# Android signing, the parts that bite

## Create an upload key (once per app)

```bash
keytool -genkeypair -v -keystore upload-keystore.jks -alias upload \
  -keyalg RSA -keysize 2048 -validity 10000
```

Store it outside the repo or in an ignored path, and back it up somewhere the
owner controls. Record **where** it lives in `release/RELEASE.md`.

## Wire it into Gradle without committing secrets

`keystore.properties` (ignored):

```properties
storeFile=/absolute/path/upload-keystore.jks
storePassword=...
keyAlias=upload
keyPassword=...
```

`app/build.gradle.kts`:

```kotlin
val keystoreProps = java.util.Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) load(f.inputStream())
}
android {
    signingConfigs {
        create("release") {
            storeFile = keystoreProps["storeFile"]?.let { file(it as String) }
            storePassword = keystoreProps["storePassword"] as String?
            keyAlias = keystoreProps["keyAlias"] as String?
            keyPassword = keystoreProps["keyPassword"] as String?
        }
    }
    buildTypes { release { signingConfig = signingConfigs.getByName("release") } }
}
```

In CI, decode the keystore from a base64 secret into a temp path and write
`keystore.properties` at job start. Never echo either.

## Verify before upload

```bash
bundletool dump manifest --bundle app/build/outputs/bundle/release/app-release.aab \
  | grep -E 'package=|versionCode|versionName'
jarsigner -verify -verbose -certs app/build/outputs/bundle/release/app-release.aab | tail -5
```

The upload certificate's SHA-256 must match the one shown in Play Console >
Setup > App signing > Upload key certificate.

## Lost or leaked upload key

Request an upload key reset from Play Console (App signing page). Google
re-registers a new upload certificate; users are unaffected because Google
holds the app signing key. This is an owner go-ahead step.

## Third-party sign-in and APIs

Google Sign-In, Firebase and Maps restrict by **app signing** certificate
fingerprint, not the upload one. Register the SHA-1/SHA-256 from Play Console's
app signing page, plus the debug and upload ones for local and internal builds.

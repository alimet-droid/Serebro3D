import java.io.File

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val runNumber = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 1
val keystorePath = System.getenv("KEYSTORE_FILE") ?: "../release.keystore"
val keystoreFile = file(keystorePath)
val hasReleaseKeystore = keystoreFile.exists()

android {
    namespace = "com.serebrovaskuler.atlas"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.serebrovaskuler.atlas"
        minSdk = 26
        targetSdk = 35
        versionCode = 100 + runNumber
        versionName = "2.0.$runNumber"
    }

    signingConfigs {
        if (hasReleaseKeystore) {
            create("release") {
                storeFile = keystoreFile
                storePassword = System.getenv("KEYSTORE_PASSWORD") ?: "serebrovaskuler2026"
                keyAlias = System.getenv("KEY_ALIAS") ?: "serebrovaskuler"
                keyPassword = System.getenv("KEY_PASSWORD") ?: "serebrovaskuler2026"
                enableV1Signing = true
                enableV2Signing = true
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            signingConfig = if (hasReleaseKeystore) {
                signingConfigs.getByName("release")
            } else {
                signingConfigs.getByName("debug")
            }
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}

plugins { id("com.android.application") }
android {
    namespace = "app.plainled.remote"
    compileSdk = 35
    buildFeatures { buildConfig = true }
    defaultConfig {
        applicationId = "app.plainled.remote"
        minSdk = 24
        targetSdk = 35
        versionCode = 4
        versionName = "0.3.1"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
    sourceSets.getByName("main").assets.srcDir("../../web")
}
dependencies { testImplementation("junit:junit:4.13.2") }

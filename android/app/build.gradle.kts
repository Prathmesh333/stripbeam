plugins { id("com.android.application") }
android {
    namespace = "app.plainled.remote"
    compileSdk = 35
    buildFeatures { buildConfig = true }
    defaultConfig {
        applicationId = "app.plainled.remote"
        minSdk = 24
        targetSdk = 35
        versionCode = 8
        versionName = "0.3.5"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
    sourceSets.getByName("main").assets.srcDir("../../web")
    sourceSets.getByName("main").assets.srcDir(layout.buildDirectory.dir("generated/legalAssets"))
}
dependencies { testImplementation("junit:junit:4.13.2") }

val prepareLegalAssets by tasks.registering(Sync::class) {
    from(rootProject.file("../LICENSE.txt")) { rename { "StripBeam-Personal-Use.txt" } }
    from(rootProject.file("LICENSE")) { rename { "BeamBlaster-MIT.txt" } }
    into(layout.buildDirectory.dir("generated/legalAssets/legal"))
}
tasks.named("preBuild") { dependsOn(prepareLegalAssets) }

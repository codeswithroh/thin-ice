plugins {
    alias(libs.plugins.kotlin.multiplatform)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.kover)
}

kotlin {
    jvmToolchain(21)

    jvm()

    js {
        outputModuleName = "thin-ice-engine"
        useEsModules()
        nodejs()
        binaries.library()
        generateTypeScriptDefinitions()
        compilerOptions {
            target = "es2015"
        }
    }

    sourceSets {
        all {
            languageSettings.optIn("kotlin.js.ExperimentalJsExport")
        }
        commonMain.dependencies {
            implementation(libs.serialization.json)
        }
        commonTest.dependencies {
            implementation(kotlin("test"))
        }
        jvmMain.dependencies {
            implementation(libs.coroutines.core)
        }
    }
}

val jvmRuntime = kotlin.jvm().compilations.getByName("main").let { it.output.allOutputs + it.runtimeDependencyFiles!! }

fun registerTool(name: String, entryPoint: String, summary: String) = tasks.register<JavaExec>(name) {
    group = "thin ice"
    description = summary
    classpath = jvmRuntime
    mainClass = entryPoint
    workingDir = rootDir
}

registerTool("ingest", "gg.thinice.tools.IngestKt", "Packs raw match records into data/archive.txt")
registerTool("study", "gg.thinice.tools.StudyKt", "Replays every series and writes data/study.json")
registerTool("caseStudy", "gg.thinice.tools.CaseStudyKt", "Writes the landing page example to data/case.json")

tasks.register<Sync>("syncWeb") {
    group = "thin ice"
    description = "Copies the compiled engine into the web app"
    from(tasks.named("jsNodeProductionLibraryDistribution"))
    into(rootDir.resolve("web/vendor/engine"))
    exclude("*.map")
}

kover {
    reports {
        filters.excludes.packages("gg.thinice.tools")
        verify.rule { minBound(90) }
    }
}

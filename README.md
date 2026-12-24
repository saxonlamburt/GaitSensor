# GaitSensorfrom pathlib import Path

PROJECT_DIR = Path("GaitSensor")

FILES = {
    ".github/workflows/build-apk.yml": """name: Build & Release Android Debug APK

on:
  push:
    branches: [ "main", "master" ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: 1. 拉取仓库代码
        uses: actions/checkout@v4

      - name: 2. 配置 JDK 17 环境
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: 3. 配置 Gradle 8.9（免上传 gradlew 和 jar）
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: 4. 使用云端 Gradle 编译 Debug APK
        run: gradle assembleDebug --no-daemon

      - name: 5. 自动发布 APK 到 GitHub Releases
        uses: softprops/action-gh-release@v2
        with:
          tag_name: latest
          name: "步态分析测试版 (最新构建)"
          body: |
            由 GitHub Actions 自动云端编译生成（免 gradlew 构建）。
            手机浏览器点击下方 `app-debug.apk` 即可直接下载安装，无需解压 zip。
          files: app/build/outputs/apk/debug/app-debug.apk
          make_latest: true
""",

    "settings.gradle.kts": """pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "GaitSensor"
include(":app")
""",

    "build.gradle.kts": """plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
""",

    "gradle.properties": """org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
""",

    "app/build.gradle.kts": """plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.example.gaitsensor"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.example.gaitsensor"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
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
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
""",

    "app/src/main/AndroidManifest.xml": """<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-feature
        android:name="android.hardware.sensor.gyroscope"
        android:required="false" />
    <uses-feature
        android:name="android.hardware.sensor.accelerometer"
        android:required="false" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:label="陀螺仪步态分析"
        android:supportsRtl="true"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>

</manifest>
""",

    "app/src/main/res/drawable/ic_launcher_background.xml": """<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <path
        android:fillColor="#0D1117"
        android:pathData="M0,0h108v108h-108z" />

    <path
        android:pathData="M18,54L90,54"
        android:strokeWidth="0.8"
        android:strokeColor="#212936" />

    <path
        android:pathData="M54,22L54,86"
        android:strokeWidth="0.8"
        android:strokeColor="#212936" />

</vector>
""",

    "app/src/main/res/drawable/ic_launcher_foreground.xml": """<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <path
        android:pathData="M24,56 C30,56 33,44 40,44 C47,44 49,66 56,66 C63,66 66,46 73,46 C79,46 81,56 84,56"
        android:strokeWidth="2.8"
        android:strokeColor="#2F81F7"
        android:strokeAlpha="0.45"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />

    <path
        android:pathData="M24,54 L36,54 L42,38 L50,70 L58,30 L66,64 L72,54 L84,54"
        android:strokeWidth="4.2"
        android:strokeColor="#3FB950"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />

    <path
        android:fillColor="#00E5FF"
        android:pathData="M58,26 a4,4 0 1,0 0,8 a4,4 0 1,0 0,-8" />

</vector>
""",

    "app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml": """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
""",

    "app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml": """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
""",

    "app/src/main/res/layout/activity_main.xml": """<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#0D1117"
    android:fillViewport="true"
    android:overScrollMode="never">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:paddingHorizontal="18dp"
        android:paddingTop="22dp"
        android:paddingBottom="28dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="GaitSense · 步态监测"
            android:textColor="#F0F6FC"
            android:textSize="22sp"
            android:textStyle="bold"
            android:letterSpacing="0.02" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:layout_marginBottom="16dp"
            android:text="陀螺仪与加速度计实时融合分析"
            android:textColor="#8B949E"
            android:textSize="12sp" />

        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardActivityStatus"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="12dp"
            app:cardBackgroundColor="#161B22"
            app:cardCornerRadius="18dp"
            app:cardElevation="0dp"
            app:strokeColor="#2A3441"
            app:strokeWidth="1.5dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="18dp">

                <TextView
                    android:id="@+id/tvActivityType"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="当前状态：检测中..."
                    android:textColor="#3FB950"
                    android:textSize="24sp"
                    android:textStyle="bold"
                    android:letterSpacing="0.01" />

                <View
                    android:layout_width="match_parent"
                    android:layout_height="1dp"
                    android:layout_marginVertical="12dp"
                    android:background="#262D38" />

                <TextView
                    android:id="@+id/tvGaitMetrics"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:lineSpacingExtra="8dp"
                    android:text="步数：0\\n步频：0 步/分钟\\n步态特征：等待采样..."
                    android:textColor="#E6EDF3"
                    android:textSize="15sp" />

            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <com.google.android.material.card.MaterialCardView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="12dp"
            app:cardBackgroundColor="#161B22"
            app:cardCornerRadius="18dp"
            app:cardElevation="0dp"
            app:strokeColor="#262D38"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginBottom="10dp"
                    android:text="运动状态时长分布"
                    android:textColor="#8B949E"
                    android:textSize="12sp"
                    android:textStyle="bold" />

                <com.example.gaitsensor.DurationBarView
                    android:id="@+id/durationBarView"
                    android:layout_width="match_parent"
                    android:layout_height="12dp"
                    android:layout_marginBottom="12dp" />

                <TextView
                    android:id="@+id/tvDurationStats"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:lineSpacingExtra="6dp"
                    android:text="静止 00:00 (0%)  |  慢走 00:00 (0%)\\n快走 00:00 (0%)  |  跑步 00:00 (0%)  |  剧烈 00:00 (0%)"
                    android:textColor="#C9D1D9"
                    android:textSize="12sp" />

            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <com.google.android.material.card.MaterialCardView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="14dp"
            app:cardBackgroundColor="#161B22"
            app:cardCornerRadius="18dp"
            app:cardElevation="0dp"
            app:strokeColor="#262D38"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="14dp">

                <TextView
                    android:id="@+id/tvRawData"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginBottom="10dp"
                    android:fontFamily="monospace"
                    android:lineSpacingExtra="4dp"
                    android:text="陀螺仪 X: +0.00 | Y: +0.00 | Z: +0.00 rad/s\\n角速度幅值: 0.00 rad/s | 加速度: 9.81 m/s²"
                    android:textColor="#9ECBFF"
                    android:textSize="11.5sp" />

                <com.example.gaitsensor.WaveformView
                    android:id="@+id/waveformView"
                    android:layout_width="match_parent"
                    android:layout_height="190dp" />

            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnLocation"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginBottom="4dp"
            android:text="佩戴位置：裤兜 (点击切换)"
            android:textColor="#FFFFFF"
            android:textSize="14sp"
            android:textStyle="bold"
            app:backgroundTint="#1F6F68"
            app:cornerRadius="12dp"
            app:elevation="0dp" />

        <TextView
            android:id="@+id/tvThresholdInfo"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="12dp"
            android:gravity="center"
            android:text="当前阈值：加速度峰值 > 1.90 m/s² | 陀螺仪 > 0.50 rad/s | 最小间隔 320ms"
            android:textColor="#79C0B5"
            android:textSize="11sp" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginBottom="10dp"
            android:orientation="horizontal">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnToggleWave"
                android:layout_width="0dp"
                android:layout_height="46dp"
                android:layout_marginEnd="5dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="暂停波形"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                app:backgroundTint="#D27A1E"
                app:cornerRadius="12dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnScale"
                android:layout_width="0dp"
                android:layout_height="46dp"
                android:layout_marginHorizontal="3dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="量程 ±6"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                app:backgroundTint="#5B4B9A"
                app:cornerRadius="12dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnReset"
                android:layout_width="0dp"
                android:layout_height="46dp"
                android:layout_marginStart="5dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="重置数据"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                app:backgroundTint="#2D5A88"
                app:cornerRadius="12dp" />

        </LinearLayout>

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnRecord"
            android:layout_width="match_parent"
            android:layout_height="50dp"
            android:text="● 开始录制 CSV"
            android:textColor="#FFFFFF"
            android:textSize="14sp"
            android:textStyle="bold"
            app:backgroundTint="#C2255C"
            app:cornerRadius="12dp" />

    </LinearLayout>
</ScrollView>
""",

    "app/src/main/java/com/example/gaitsensor/DurationBarView.kt": """package com.example.gaitsensor

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.util.AttributeSet
import android.view.View

class DurationBarView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    data class Segment(val color: Int, val value: Long)

    private var segments: List<Segment> = emptyList()

    private val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#2A2A2A")
        style = Paint.Style.FILL
    }

    private val segPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }

    private val clipPath = Path()
    private val rectF = RectF()

    fun setData(durationsMs: Map<String, Long>) {
        segments = listOf(
            Segment(Color.parseColor("#78909C"), durationsMs["静止 / 站立"] ?: 0L),
            Segment(Color.parseColor("#4CAF50"), durationsMs["慢走 / 步行"] ?: 0L),
            Segment(Color.parseColor("#FF9800"), durationsMs["快走"] ?: 0L),
            Segment(Color.parseColor("#F44336"), durationsMs["跑步"] ?: 0L),
            Segment(Color.parseColor("#AB47BC"), durationsMs["剧烈运动 / 晃动"] ?: 0L)
        )
        postInvalidate()
    }

    fun clear() {
        segments = emptyList()
        postInvalidate()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f) return

        val radius = h / 2f
        rectF.set(0f, 0f, w, h)

        canvas.save()
        clipPath.reset()
        clipPath.addRoundRect(rectF, radius, radius, Path.Direction.CW)
        canvas.clipPath(clipPath)

        canvas.drawRect(rectF, bgPaint)

        val total = segments.sumOf { it.value }
        if (total > 0L) {
            var currentX = 0f
            for (seg in segments) {
                if (seg.value <= 0L) continue
                val segWidth = (seg.value.toFloat() / total.toFloat()) * w
                segPaint.color = seg.color
                canvas.drawRect(currentX, 0f, currentX + segWidth + 0.5f, h, segPaint)
                currentX += segWidth
            }
        }

        canvas.restore()
    }
}
""",

    "app/src/main/java/com/example/gaitsensor/WaveformView.kt": """package com.example.gaitsensor

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.util.AttributeSet
import android.view.View

class WaveformView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    private val maxPoints = 120
    private val xPoints = ArrayDeque<Float>()
    private val yPoints = ArrayDeque<Float>()
    private val zPoints = ArrayDeque<Float>()

    private var maxAbsScale = 6.0f

    private val bgPaint = Paint().apply {
        color = Color.parseColor("#161B22")
        style = Paint.Style.FILL
    }

    private val gridPaint = Paint().apply {
        color = Color.parseColor("#262D38")
        strokeWidth = 1.5f
        style = Paint.Style.STROKE
    }

    private val zeroLinePaint = Paint().apply {
        color = Color.parseColor("#546172")
        strokeWidth = 2.5f
        style = Paint.Style.STROKE
    }

    private val xPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#FF5252")
        strokeWidth = 3.5f
        style = Paint.Style.STROKE
        strokeJoin = Paint.Join.ROUND
    }

    private val yPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#69F0AE")
        strokeWidth = 3.5f
        style = Paint.Style.STROKE
        strokeJoin = Paint.Join.ROUND
    }

    private val zPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#40C4FF")
        strokeWidth = 3.5f
        style = Paint.Style.STROKE
        strokeJoin = Paint.Join.ROUND
    }

    private val legendPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textSize = 26f
    }

    private val pathX = Path()
    private val pathY = Path()
    private val pathZ = Path()

    fun setScale(scale: Float) {
        maxAbsScale = scale
        postInvalidate()
    }

    fun getScale(): Float = maxAbsScale

    fun addGyroSample(gx: Float, gy: Float, gz: Float) {
        if (xPoints.size >= maxPoints) xPoints.removeFirst()
        if (yPoints.size >= maxPoints) yPoints.removeFirst()
        if (zPoints.size >= maxPoints) zPoints.removeFirst()

        xPoints.addLast(gx)
        yPoints.addLast(gy)
        zPoints.addLast(gz)
        postInvalidate()
    }

    fun clear() {
        xPoints.clear()
        yPoints.clear()
        zPoints.clear()
        postInvalidate()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        val topPadding = 52f
        val bottomPadding = 16f
        val drawHeight = (h - topPadding - bottomPadding).coerceAtLeast(1f)
        val centerY = topPadding + drawHeight / 2f

        canvas.drawRect(0f, 0f, w, h, bgPaint)

        canvas.drawLine(0f, topPadding, w, topPadding, gridPaint)
        canvas.drawLine(0f, topPadding + drawHeight * 0.25f, w, topPadding + drawHeight * 0.25f, gridPaint)
        canvas.drawLine(0f, centerY, w, centerY, zeroLinePaint)
        canvas.drawLine(0f, topPadding + drawHeight * 0.75f, w, topPadding + drawHeight * 0.75f, gridPaint)
        canvas.drawLine(0f, topPadding + drawHeight, w, topPadding + drawHeight, gridPaint)

        legendPaint.color = Color.parseColor("#FF5252")
        canvas.drawText("● X(前后)", 16f, 34f, legendPaint)
        legendPaint.color = Color.parseColor("#69F0AE")
        canvas.drawText("● Y(左右)", 170f, 34f, legendPaint)
        legendPaint.color = Color.parseColor("#40C4FF")
        canvas.drawText("● Z(旋转)", 324f, 34f, legendPaint)

        val scaleLabel = maxAbsScale.toInt()
        legendPaint.color = Color.parseColor("#8B949E")
        canvas.drawText("+$scaleLabel", w - 58f, topPadding + 24f, legendPaint)
        canvas.drawText("0", w - 34f, centerY - 6f, legendPaint)
        canvas.drawText("-$scaleLabel", w - 58f, topPadding + drawHeight - 6f, legendPaint)

        drawSeries(canvas, xPoints, centerY, drawHeight, w, pathX, xPaint)
        drawSeries(canvas, yPoints, centerY, drawHeight, w, pathY, yPaint)
        drawSeries(canvas, zPoints, centerY, drawHeight, w, pathZ, zPaint)
    }

    private fun drawSeries(
        canvas: Canvas,
        data: ArrayDeque<Float>,
        centerY: Float,
        drawHeight: Float,
        width: Float,
        path: Path,
        paint: Paint
    ) {
        if (data.size < 2) return
        path.reset()
        val stepX = width / (maxPoints - 1).toFloat()
        val halfHeight = drawHeight / 2f
        var index = 0
        for (value in data) {
            val x = index * stepX
            val clamped = value.coerceIn(-maxAbsScale, maxAbsScale)
            val normalized = clamped / maxAbsScale
            val y = centerY - normalized * halfHeight
            if (index == 0) path.moveTo(x, y) else path.lineTo(x, y)
            index++
        }
        canvas.drawPath(path, paint)
    }
}
""",

    "app/src/main/java/com/example/gaitsensor/MainActivity.kt": """package com.example.gaitsensor

import android.content.Context
import android.graphics.Color
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.net.Uri
import android.os.Bundle
import android.text.SpannableStringBuilder
import android.text.Spanned
import android.text.style.ForegroundColorSpan
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.card.MaterialCardView
import java.io.OutputStreamWriter
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.abs
import kotlin.math.sqrt

data class ThresholdConfig(
    val label: String,
    val stepThreshold: Float,
    val stepGyroMin: Float,
    val minIntervalMs: Long,
    val stillGyroMax: Float,
    val stillAccMax: Float,
    val walkGyroMax: Float,
    val walkAccMax: Float,
    val briskGyroMax: Float,
    val briskAccMax: Float,
    val runGyroMax: Float,
    val runAccMax: Float
)

class MainActivity : AppCompatActivity(), SensorEventListener {

    private lateinit var sensorManager: SensorManager
    private var gyroscope: Sensor? = null
    private var accelerometer: Sensor? = null

    private lateinit var cardActivityStatus: MaterialCardView
    private lateinit var tvActivityType: TextView
    private lateinit var tvGaitMetrics: TextView
    private lateinit var tvDurationStats: TextView
    private lateinit var durationBarView: DurationBarView
    private lateinit var tvRawData: TextView
    private lateinit var waveformView: WaveformView
    private lateinit var btnLocation: Button
    private lateinit var tvThresholdInfo: TextView
    private lateinit var btnToggleWave: Button
    private lateinit var btnScale: Button
    private lateinit var btnRecord: Button

    // 实时传感器值
    private var lastGx = 0f
    private var lastGy = 0f
    private var lastGz = 0f
    private var lastAx = 0f
    private var lastAy = 0f
    private var lastAz = 0f
    private var lastGyroMag = 0f
    private var lastAccMag = 9.81f
    private var gravityFiltered = 9.81f

    // 波形控制
    private var isWavePaused = false
    private val scaleOptions = floatArrayOf(3f, 6f, 12f)
    private var currentScaleIndex = 1 // 默认 ±6 rad/s

    // 步数与步频
    private var stepCount = 0
    private var lastStepTimestamp = 0L
    private val stepIntervalsMs = ArrayDeque<Long>()

    // 滑动窗口
    private val gyroWindow = ArrayDeque<Float>()
    private val accDynWindow = ArrayDeque<Float>()
    private val windowSize = 40

    // 状态切换防抖
    private var currentStableMotion = "检测中..."
    private var candidateMotion = ""
    private var candidateHitCount = 0
    private val requiredStableHits = 8

    // 各状态累计时长（毫秒）
    private val stateDurationsMs = mutableMapOf(
        "静止 / 站立" to 0L,
        "慢走 / 步行" to 0L,
        "快走" to 0L,
        "跑步" to 0L,
        "剧烈运动 / 晃动" to 0L
    )
    private var lastAccumulateTimestamp = 0L

    // 佩戴位置预设
    private val locationConfigs = listOf(
        ThresholdConfig(
            label = "裤兜",
            stepThreshold = 1.90f, stepGyroMin = 0.50f, minIntervalMs = 320L,
            stillGyroMax = 0.15f, stillAccMax = 0.25f,
            walkGyroMax = 1.30f, walkAccMax = 1.60f,
            briskGyroMax = 2.60f, briskAccMax = 3.20f,
            runGyroMax = 5.00f, runAccMax = 6.50f
        ),
        ThresholdConfig(
            label = "手持(看手机)",
            stepThreshold = 1.30f, stepGyroMin = 0.20f, minIntervalMs = 350L,
            stillGyroMax = 0.15f, stillAccMax = 0.20f,
            walkGyroMax = 0.65f, walkAccMax = 1.10f,
            briskGyroMax = 1.20f, briskAccMax = 2.00f,
            runGyroMax = 2.50f, runAccMax = 4.20f
        ),
        ThresholdConfig(
            label = "臂包",
            stepThreshold = 1.45f, stepGyroMin = 0.45f, minIntervalMs = 300L,
            stillGyroMax = 0.15f, stillAccMax = 0.20f,
            walkGyroMax = 1.10f, walkAccMax = 1.25f,
            briskGyroMax = 2.30f, briskAccMax = 2.40f,
            runGyroMax = 4.80f, runAccMax = 5.00f
        )
    )
    private var currentLocationIndex = 0
    private val activeConfig: ThresholdConfig
        get() = locationConfigs[currentLocationIndex]

    // CSV 录制
    private var isRecording = false
    private val recordedCsvLines = StringBuilder()
    private var recordedRowCount = 0

    private val createCsvLauncher = registerForActivityResult(
        ActivityResultContracts.CreateDocument("text/csv")
    ) { uri: Uri? ->
        if (uri != null) {
            saveCsvToUri(uri)
        } else {
            Toast.makeText(this, "已取消保存 CSV", Toast.LENGTH_SHORT).show()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        cardActivityStatus = findViewById(R.id.cardActivityStatus)
        tvActivityType = findViewById(R.id.tvActivityType)
        tvGaitMetrics = findViewById(R.id.tvGaitMetrics)
        tvDurationStats = findViewById(R.id.tvDurationStats)
        durationBarView = findViewById(R.id.durationBarView)
        tvRawData = findViewById(R.id.tvRawData)
        waveformView = findViewById(R.id.waveformView)
        btnLocation = findViewById(R.id.btnLocation)
        tvThresholdInfo = findViewById(R.id.tvThresholdInfo)
        btnToggleWave = findViewById(R.id.btnToggleWave)
        btnScale = findViewById(R.id.btnScale)
        btnRecord = findViewById(R.id.btnRecord)

        // 初始化显示
        tvDurationStats.text = buildDurationSummary()
        updateThresholdInfo()

        btnLocation.setOnClickListener {
            currentLocationIndex = (currentLocationIndex + 1) % locationConfigs.size
            btnLocation.text = "佩戴位置：${activeConfig.label} (点击切换)"
            updateThresholdInfo()
            gyroWindow.clear()
            accDynWindow.clear()
            currentStableMotion = "检测中..."
            candidateMotion = ""
            candidateHitCount = 0
        }

        btnToggleWave.setOnClickListener {
            isWavePaused = !isWavePaused
            if (isWavePaused) {
                btnToggleWave.text = "继续波形"
                btnToggleWave.setBackgroundColor(Color.parseColor("#3FB950"))
            } else {
                btnToggleWave.text = "暂停波形"
                btnToggleWave.setBackgroundColor(Color.parseColor("#D27A1E"))
            }
        }

        btnScale.setOnClickListener {
            currentScaleIndex = (currentScaleIndex + 1) % scaleOptions.size
            val newScale = scaleOptions[currentScaleIndex]
            waveformView.setScale(newScale)
            btnScale.text = "量程 ±${newScale.toInt()}"
        }

        findViewById<Button>(R.id.btnReset).setOnClickListener {
            stepCount = 0
            lastStepTimestamp = 0L
            stepIntervalsMs.clear()
            gyroWindow.clear()
            accDynWindow.clear()
            waveformView.clear()
            durationBarView.clear()
            isWavePaused = false
            btnToggleWave.text = "暂停波形"
            btnToggleWave.setBackgroundColor(Color.parseColor("#D27A1E"))
            currentStableMotion = "已重置"
            candidateMotion = ""
            candidateHitCount = 0
            stateDurationsMs.keys.forEach { stateDurationsMs[it] = 0L }
            lastAccumulateTimestamp = 0L
            updateUI("已重置", 0, "等待采样...")
        }

        btnRecord.setOnClickListener {
            if (!isRecording) {
                recordedCsvLines.clear()
                recordedCsvLines.append("timestamp_ms,time_str,location,motion_state,gx,gy,gz,ax,ay,az\\n")
                recordedRowCount = 0
                isRecording = true
                btnRecord.text = "■ 停止录制并导出 (0 条)"
                btnRecord.setBackgroundColor(Color.parseColor("#607D8B"))
                Toast.makeText(this, "开始录制传感器数据...", Toast.LENGTH_SHORT).show()
            } else {
                isRecording = false
                btnRecord.text = "● 开始录制 CSV"
                btnRecord.setBackgroundColor(Color.parseColor("#C2255C"))

                if (recordedRowCount == 0) {
                    Toast.makeText(this, "未采集到数据，取消导出", Toast.LENGTH_SHORT).show()
                    return@setOnClickListener
                }
                val timeTag = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(Date())
                createCsvLauncher.launch("gait_data_$timeTag.csv")
            }
        }

        sensorManager = getSystemService(Context.SENSOR_SERVICE) as SensorManager
        gyroscope = sensorManager.getDefaultSensor(Sensor.TYPE_GYROSCOPE)
        accelerometer = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

        if (gyroscope == null) {
            tvActivityType.text = "当前设备不支持陀螺仪"
        }
    }

    override fun onResume() {
        super.onResume()
        gyroscope?.let {
            sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME)
        }
        accelerometer?.let {
            sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME)
        }
    }

    override fun onPause() {
        super.onPause()
        sensorManager.unregisterListener(this)
        lastAccumulateTimestamp = 0L
    }

    override fun onSensorChanged(event: SensorEvent?) {
        event ?: return
        val now = System.currentTimeMillis()

        when (event.sensor.type) {
            Sensor.TYPE_GYROSCOPE -> {
                lastGx = event.values[0]
                lastGy = event.values[1]
                lastGz = event.values[2]
                lastGyroMag = sqrt(lastGx * lastGx + lastGy * lastGy + lastGz * lastGz)
                pushToWindow(gyroWindow, lastGyroMag)

                if (!isWavePaused) {
                    waveformView.addGyroSample(lastGx, lastGy, lastGz)
                }

                if (isRecording) {
                    val timeStr = SimpleDateFormat("HH:mm:ss.SSS", Locale.getDefault()).format(Date(now))
                    recordedCsvLines.append(
                        String.format(
                            Locale.US,
                            "%d,%s,%s,%s,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f\\n",
                            now, timeStr, activeConfig.label, currentStableMotion,
                            lastGx, lastGy, lastGz,
                            lastAx, lastAy, lastAz
                        )
                    )
                    recordedRowCount++
                    if (recordedRowCount % 10 == 0) {
                        btnRecord.text = "■ 停止录制并导出 ($recordedRowCount 条)"
                    }
                }
            }
            Sensor.TYPE_ACCELEROMETER -> {
                lastAx = event.values[0]
                lastAy = event.values[1]
                lastAz = event.values[2]
                lastAccMag = sqrt(lastAx * lastAx + lastAy * lastAy + lastAz * lastAz)

                val alpha = 0.85f
                gravityFiltered = alpha * gravityFiltered + (1 - alpha) * lastAccMag
                val dynamicAcc = abs(lastAccMag - gravityFiltered)
                pushToWindow(accDynWindow, dynamicAcc)

                detectStep(dynamicAcc, now)
            }
        }

        analyzeMotionAndGait()
    }

    private fun detectStep(dynamicAcc: Float, now: Long) {
        val cfg = activeConfig
        if (dynamicAcc > cfg.stepThreshold &&
            lastGyroMag > cfg.stepGyroMin &&
            (now - lastStepTimestamp) > cfg.minIntervalMs
        ) {
            if (lastStepTimestamp != 0L) {
                val interval = now - lastStepTimestamp
                if (interval in cfg.minIntervalMs..2500L) {
                    stepIntervalsMs.addLast(interval)
                    if (stepIntervalsMs.size > 6) stepIntervalsMs.removeFirst()
                }
            }
            lastStepTimestamp = now
            stepCount++
        }
    }

    private fun analyzeMotionAndGait() {
        if (gyroWindow.size < 10 || accDynWindow.size < 10) return

        val avgGyro = gyroWindow.average().toFloat()
        val avgAccDyn = accDynWindow.average().toFloat()
        val cfg = activeConfig

        val rawMotionType = when {
            avgGyro < cfg.stillGyroMax && avgAccDyn < cfg.stillAccMax -> "静止 / 站立"
            avgGyro < cfg.walkGyroMax && avgAccDyn < cfg.walkAccMax -> "慢走 / 步行"
            avgGyro < cfg.briskGyroMax && avgAccDyn < cfg.briskAccMax -> "快走"
            avgGyro < cfg.runGyroMax && avgAccDyn < cfg.runAccMax -> "跑步"
            else -> "剧烈运动 / 晃动"
        }

        // 防抖逻辑
        if (rawMotionType == currentStableMotion) {
            candidateMotion = ""
            candidateHitCount = 0
        } else {
            if (rawMotionType == candidateMotion) {
                candidateHitCount++
                if (candidateHitCount >= requiredStableHits) {
                    currentStableMotion = rawMotionType
                    candidateMotion = ""
                    candidateHitCount = 0
                }
            } else {
                candidateMotion = rawMotionType
                candidateHitCount = 1
            }
        }

        // 累加时长
        val now = System.currentTimeMillis()
        if (lastAccumulateTimestamp != 0L && stateDurationsMs.containsKey(currentStableMotion)) {
            val delta = now - lastAccumulateTimestamp
            if (delta in 1L..1000L) {
                stateDurationsMs[currentStableMotion] = (stateDurationsMs[currentStableMotion] ?: 0L) + delta
            }
        }
        lastAccumulateTimestamp = now

        val cadence = if (stepIntervalsMs.isNotEmpty()) {
            val avgInterval = stepIntervalsMs.average()
            (60000.0 / avgInterval).toInt()
        } else 0

        val gaitHint = when {
            cadence == 0 -> "当前无明显连续步态"
            cadence in 1..90 -> "步幅较舒缓，节奏平稳"
            cadence in 91..130 -> "标准步行节奏"
            cadence in 131..165 -> "快走/慢跑节奏"
            else -> "高频跑步节奏"
        }

        updateUI(currentStableMotion, cadence, gaitHint)
    }

    private fun updateThresholdInfo() {
        val cfg = activeConfig
        tvThresholdInfo.text = String.format(
            "当前阈值：加速度峰值 > %.2f m/s² | 陀螺仪 > %.2f rad/s | 最小间隔 %dms",
            cfg.stepThreshold, cfg.stepGyroMin, cfg.minIntervalMs
        )
    }

    private fun getStatusColor(motionType: String): Int {
        val hex = when (motionType) {
            "静止 / 站立" -> "#78909C"
            "慢走 / 步行" -> "#4CAF50"
            "快走" -> "#FF9800"
            "跑步" -> "#F44336"
            "剧烈运动 / 晃动" -> "#AB47BC"
            else -> "#3FB950"
        }
        return Color.parseColor(hex)
    }

    private fun applyStatusColor(motionType: String) {
        val color = getStatusColor(motionType)
        tvActivityType.setTextColor(color)
        cardActivityStatus.strokeColor = color
    }

    private fun formatDuration(ms: Long): String {
        val totalSec = ms / 1000
        val min = totalSec / 60
        val sec = totalSec % 60
        return String.format("%02d:%02d", min, sec)
    }

    private fun buildDurationSummary(): CharSequence {
        val totalMs = stateDurationsMs.values.sum().coerceAtLeast(1L)
        val ssb = SpannableStringBuilder()

        fun appendItem(key: String, shortLabel: String, hexColor: String) {
            val ms = stateDurationsMs[key] ?: 0L
            val pct = (ms * 100.0 / totalMs).toInt()

            val dotStart = ssb.length
            ssb.append("● ")
            ssb.setSpan(
                ForegroundColorSpan(Color.parseColor(hexColor)),
                dotStart,
                dotStart + 1,
                Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
            )
            ssb.append("$shortLabel ${formatDuration(ms)} ($pct%)")
        }

        appendItem("静止 / 站立", "静止", "#78909C")
        ssb.append("   |   ")
        appendItem("慢走 / 步行", "慢走", "#4CAF50")
        ssb.append("\\n")

        appendItem("快走", "快走", "#FF9800")
        ssb.append("   |   ")
        appendItem("跑步", "跑步", "#F44336")
        ssb.append("   |   ")
        appendItem("剧烈运动 / 晃动", "剧烈", "#AB47BC")

        return ssb
    }

    private fun updateUI(motionType: String, cadence: Int, gaitHint: String) {
        tvActivityType.text = "当前状态：$motionType"
        applyStatusColor(motionType)
        tvGaitMetrics.text = "步数：$stepCount\\n步频：$cadence 步/分钟\\n步态特征：$gaitHint"
        durationBarView.setData(stateDurationsMs)
        tvDurationStats.text = buildDurationSummary()
        tvRawData.text = String.format(
            "陀螺仪 X: %+.2f | Y: %+.2f | Z: %+.2f rad/s\\n角速度幅值: %.2f rad/s | 加速度: %.2f m/s²",
            lastGx, lastGy, lastGz, lastGyroMag, lastAccMag
        )
    }

    private fun saveCsvToUri(uri: Uri) {
        try {
            contentResolver.openOutputStream(uri)?.use { outputStream ->
                OutputStreamWriter(outputStream, Charsets.UTF_8).use { writer ->
                    writer.write("\\uFEFF")
                    writer.write(recordedCsvLines.toString())
                }
            }
            Toast.makeText(this, "成功导出 $recordedRowCount 条记录！", Toast.LENGTH_LONG).show()
        } catch (e: Exception) {
            Toast.makeText(this, "导出失败: ${e.message}", Toast.LENGTH_LONG).show()
        }
    }

    private fun pushToWindow(window: ArrayDeque<Float>, value: Float) {
        window.addLast(value)
        if (window.size > windowSize) window.removeFirst()
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
}
"""
}

def main():
    for rel_path, content in FILES.items():
        file_path = PROJECT_DIR / rel_path
        file_path.parent.mkdir(parents=True, exist_ok=True)
        with open(file_path, "w", encoding="utf-8", newline="\n") as f:
            f.write(content)
        print(f"已生成: {file_path}")

    print(f"\n全部文件已同步生成到: {PROJECT_DIR.resolve()}")
    print("进入 GaitSensor 目录执行 git add . && git commit -m 'Update full GaitSense app' && git push 即可自动云端编译发布 APK。")

if __name__ == "__main__":
    main()

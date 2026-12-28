# 0. إنشاء أيقونتي 192x192 و 512x512 محلياً بدون ملفات خارجية (باستخدام System.Drawing في ويندوز)
New-Item -ItemType Directory -Force -Path ".\icons", ".\.well-known" | Out-Null
Add-Type -AssemblyName System.Drawing
foreach ($size in 192, 512) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.Clear([System.Drawing.Color]::FromArgb(13, 19, 33))
  $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(56, 189, 248))
  $pad = [int]($size * 0.2)
  $g.FillEllipse($brush, $pad, $pad, $size - 2*$pad, $size - 2*$pad)
  $bmp.Save(".\icons\icon-$size.png", [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

# 1. إنشاء مفتاح التوقيع (Keystore)
keytool -genkeypair `
  -v -keystore .\android.keystore `
  -alias sensoryvr `
  -keyalg RSA -keysize 2048 -validity 10000

# 2. استخراج بصمة SHA-256 (انسخ السطر الناتج إلى twa-manifest.json و .well-known/assetlinks.json)
keytool -list -v -keystore .\android.keystore -alias sensoryvr | Select-String "SHA256:"

# 3. تثبيت Bubblewrap عالمياً (مرة واحدة فقط)
npm install -g @bubblewrap/cli

# 4. تحديث وبناء APK الموقّع من ملف twa-manifest.json
bubblewrap update
bubblewrap build --skipPwaValidation

# 5. تثبيت APK على نظارة Meta Quest 2 عبر ADB (أو بسحب الملف داخل SideQuest)
adb devices
adb install -r .\app-release-signed.apk
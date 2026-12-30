# Voegt de eigen plugins (update, tekstherkenning) en permissies toe aan het Capacitor-Android-project.
import os, re, shutil
J = 'android/app/src/main/java/be/maatkaart/app/'
for f in ['MainActivity', 'AppUpdatePlugin', 'OcrPlugin', 'PrintPlugin', 'DriveSyncPlugin']:
    shutil.copy('android-extra/%s.java' % f, J + f + '.java')
for root, _, files in os.walk('android-extra/res'):
    for f in files:
        src = os.path.join(root, f)
        dst = 'android/app/src/main/res/' + os.path.relpath(src, 'android-extra/res')
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy(src, dst)

# permissies: updates installeren, meldingen (ook na herstart)
M = 'android/app/src/main/AndroidManifest.xml'
s = open(M, encoding='utf-8').read()
add = ''.join('    <uses-permission android:name="android.permission.%s" />\n' % p
              for p in ['REQUEST_INSTALL_PACKAGES', 'POST_NOTIFICATIONS', 'RECEIVE_BOOT_COMPLETED']
              if 'android.permission.%s"' % p not in s)
if add:
    i = s.rindex('</manifest>')
    s = s[:i] + add + s[i:]
open(M, 'w', encoding='utf-8').write(s)

# tekstherkenning (ML Kit, werkt zonder internet) voor het scannen van maatlabels
G = 'android/app/build.gradle'
g = open(G, encoding='utf-8').read()
if 'text-recognition' not in g:
    g, n = re.subn(r'(?m)^dependencies \{', 'dependencies {\n    implementation "com.google.mlkit:text-recognition:16.0.0"', g, count=1)
    assert n == 1, 'dependencies-blok niet gevonden'
open(G, 'w', encoding='utf-8').write(g)
print('android gepatcht')

# vaste handtekening: altijd dezelfde sleutel, zodat elke nieuwe apk over de vorige heen installeert
shutil.copy('android-extra/debug.keystore', 'android/app/maatkaart.keystore')
g = open(G, encoding='utf-8').read()
if 'signingConfigs.maatkaart' not in g:
    g, n = re.subn(r'(?m)^android \{', 'android {\n    signingConfigs {\n        maatkaart {\n            storeFile file("maatkaart.keystore")\n'
                   '            storePassword "android"\n            keyAlias "androiddebugkey"\n            keyPassword "android"\n        }\n    }', g, count=1)
    assert n == 1, 'android-blok niet gevonden'
    g, n = re.subn(r'(?m)^(\s*)buildTypes \{', r'\1buildTypes {\n\1    debug { signingConfig signingConfigs.maatkaart }', g, count=1)
    assert n == 1, 'buildTypes niet gevonden'
open(G, 'w', encoding='utf-8').write(g)
print('vaste sleutel ingesteld')

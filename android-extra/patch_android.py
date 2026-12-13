# Voegt de update-plugin toe aan het Capacitor-Android-project.
import os, shutil
J = 'android/app/src/main/java/be/maatkaart/app/'
for f in ['MainActivity', 'AppUpdatePlugin']:
    shutil.copy('android-extra/%s.java' % f, J + f + '.java')
for root, _, files in os.walk('android-extra/res'):
    for f in files:
        src = os.path.join(root, f)
        dst = 'android/app/src/main/res/' + os.path.relpath(src, 'android-extra/res')
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy(src, dst)
M = 'android/app/src/main/AndroidManifest.xml'
s = open(M, encoding='utf-8').read()
p = 'android.permission.REQUEST_INSTALL_PACKAGES'
if p not in s:
    i = s.rindex('</manifest>')
    s = s[:i] + '    <uses-permission android:name="%s" />\n' % p + s[i:]
open(M, 'w', encoding='utf-8').write(s)
print('android gepatcht')

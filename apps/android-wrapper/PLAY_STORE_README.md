# Publish Curio on Google Play

Curio 1.2.0 uses package `com.sushantsynapse.platform`, version code `5`, minimum
Android 8.0 (API 26), and target Android 16 (API 36). The existing
`.publish/android/Curio-1.2.0.apk` is for direct installation on Android.
For a new Google Play release, upload a **signed Android App Bundle (`.aab`)**.
Google Play generates APKs for users from that bundle. API 36 meets the current
target requirement for new phone apps. [Create and set up your app](https://support.google.com/googleplay/android-developer/answer/9859152) · [Target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878)

## 1. Decide how Play will sign Curio

If existing direct-install users should be able to upgrade through Google Play,
keep the same package name and use **Curio's existing APK signing key as the
Play app signing key**. During first-release setup in **Play App Signing**,
choose to export and upload an existing key. Follow the Console's **PEPK**
instructions to transfer it securely. Make this choice before the first rollout.
The upload key signs the AAB you send to Google. The app signing key signs the
APKs users install. Play recommends a separate upload key. [Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756)

If you use a Google-generated app signing key, test migration for users with
the existing direct-install build. Android requires matching signatures for
ordinary in-place updates. Export any local data that users need before an
uninstall, because Curio's on-device data and sign-in session can be lost.

The existing private key and its password configuration are stored locally in
`.publish/android-signing/`. Keep both backed up and private. Upload the signed
AAB and any encrypted key export that Play App Signing specifically requests.
Keep the keystore and password file out of the repository, store listing, and
messages.

## 2. Build the signed AAB

Use Android Studio, Android SDK platform 36, JDK 17 or newer, and Node.js 22 or
newer on PATH. Gradle generates the offline Ritvayam widget data during the build.
Set the release values in `version.properties`. Code `5` can be used for the first
Play upload if it has never been used on this listing. For a release intended to
update existing direct-install 1.2.0 users, start with a higher code, such as
`6`, and increment it for every new bundle. The version name is what users see.

1. Open `apps/android-wrapper` in Android Studio and let Gradle sync.
2. Select **Build → Generate Signed Bundle / APK → Android App Bundle**.
3. Select module **app**, choose the keystore and alias registered as the **upload
   key** in Play Console, and enter its passwords. During first-time setup, use
   the upload key you intend to register. The existing local key's alias is
   `synapse-platform`.
4. Choose the **release** variant and complete the build. With the Gradle CLI,
   the default bundle output is
   `apps/android-wrapper/app/build/outputs/bundle/release/app-release.aab`.
   Android Studio can write the signed bundle to the destination you select.
5. Check the package name, version code, and upload certificate before submitting.
   From PowerShell, you can verify the bundle signature and display its signer
   with the following JDK commands. [Sign your app](https://developer.android.com/studio/publish/app-signing)

   ```powershell
   $bundle = 'apps/android-wrapper/app/build/outputs/bundle/release/app-release.aab'
   jarsigner -verify $bundle
   keytool -printcert -jarfile $bundle
   ```

## 3. Prepare the Play Console listing

1. In [Play Console](https://play.google.com/console/), complete developer account
   verification and select **Create app**. Enter **Curio**, choose **App**, and
   set the default language and pricing for your release.
2. Complete the **Main store listing**. Add a support email, a 512 × 512 app
   icon, a 1024 × 500 feature graphic, and real screenshots from a device or
   emulator. Show Curio Home and the installed Ritvayam widget. Use at least two
   screenshots for the listing. [Listing and preview asset requirements](https://support.google.com/googleplay/android-developer/answer/9866151)
3. Set the website to `https://apps.sushantsynapse.com/`. The existing privacy
   page is `https://apps.sushantsynapse.com/privacy`. Before submitting, check
   that the policy names Curio or its listed publisher, covers the in-app and
   website data flows, and can be opened inside Curio.
4. Complete **App content**, including Data safety, ads, target audience,
   content rating, and App access. Review the live website inside Curio, since
   the Data safety form also covers data handled through a WebView controlled
   by the app. Check the live site's advertising, authentication, support
   forms, and workspace data. The widget's city is kept on the device and the
   Android bundle requests no GPS permission. Provide a dedicated reviewer
   account and access instructions if review requires sign-in. If users can
   create an account from Curio, confirm they can request account deletion
   from the app and via the web link supplied in Play Console.
   [Prepare for review](https://support.google.com/googleplay/android-developer/answer/9859455) · [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) · [Account deletion policy](https://support.google.com/googleplay/android-developer/answer/10144311)

Suggested short description

> Everyday tools and the Ritvayam calendar widget from Sushant Synapse.

Suggested first-release notes

> Browse Curio's tools and add the Ritvayam home-screen widget. Choose from 19
> Indian cities for offline Panchang and daily timings through 2028.

## 4. Upload, test, and submit

1. Go to **Test and release → Testing → Internal testing → Create new release**.
   Set up Play App Signing if prompted, upload the signed `.aab`, add release
   notes, and roll out to your tester list.
2. Install through the tester opt-in link on a real Android device. Verify
   launch and sign-in, Back and offline recovery, exports and the file picker,
   the WhatsApp contact link, and widget addition, city changes, and date
   rollover. Test upgrading from the direct APK if you intend to support it.
   The existing APK was signed and checked locally. Android launcher and upgrade
   tests are still pending, and the full Gradle lint run reports existing
   wrapper issues.
3. For a **personal developer account created after 13 November 2023**, run a
   **closed test** with at least **12 testers opted in continuously for 14 days**,
   then apply for production access from the dashboard. Internal testing alone
   does not satisfy this gate. [Testing requirements for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
4. Once eligible, open **Production**, select the tested bundle for your
   release, choose the release countries or regions, resolve Console warnings,
   and send the release for review from **Publishing overview**. Check the
   publication status after approval. [Prepare and roll out a release](https://support.google.com/googleplay/android-developer/answer/9859348)

The existing APK is available for direct installation. Building the AAB and
publishing through Play Console are separate steps.

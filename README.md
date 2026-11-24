# MyCarList 🚗🏍️

*[Ελληνικά](#-ελληνικά) | [English](#-english)*

---

## 🇬🇷 Ελληνικά

**Το όχημά σου. Μία εφαρμογή. Όλα οργανωμένα.**

Έφτιαξα το MyCarList επειδή βαρέθηκα να κρατάω σημειώσεις για το αυτοκίνητο και τη μηχανή μου σε
διάφορα σημειωματάρια, φωτογραφίες αποδείξεων που χάνονταν, και να ξεχνάω πότε λήγει το ΚΤΕΟ. Είναι
μια εφαρμογή Android (χτισμένη με React Native / Expo) για πλήρη διαχείριση έως 10 οχημάτων —
αυτοκίνητο ή μηχανή, σε όποιον συνδυασμό θέλω — εντελώς **offline**, χωρίς λογαριασμό, χωρίς διαφημίσεις, χωρίς κανέναν να
βλέπει τα δεδομένα μου εκτός από εμένα.

### Τι κάνει

- ⛽ **Καύσιμα** — βενζίνη, πετρέλαιο, LPG, CNG ή ηλεκτρικό, με αυτόματο υπολογισμό μέσης
  κατανάλωσης και κόστους ανά χιλιόμετρο
- 🔧 **Service & ανταλλακτικά** — πλήρως προσαρμόσιμη λίστα ανταλλακτικών ανά όχημα (διαφορετική
  προεπιλογή για αυτοκίνητο vs μηχανή)
- 🛞 **Ελαστικά / λάστιχα** — για αυτοκίνητο σετ ή μεμονωμένο ελαστικό, για μηχανή ξεχωριστά
  εμπρός/πίσω λάστιχο
- ✅ **ΚΤΕΟ, κάρτα καυσαερίων & ασφάλεια** — πραγματικές ειδοποιήσεις πριν τη λήξη, είτε
  αυτόματα (14, 7 και 1 ημέρα πριν) είτε με τον δικό μου προσαρμοσμένο χρόνο ανά καταχώρηση.
  Οι ειδοποιήσεις προγραμματίζονται στο ίδιο το λειτουργικό σύστημα, οπότε φτάνουν κανονικά
  ακόμα κι αν η εφαρμογή είναι εντελώς κλειστή
- 📄 **Έγγραφα** — βασικά στοιχεία (αριθμοί, ημερομηνίες, εκδούσα αρχή) καταχωρημένα χειροκίνητα,
  χωρίς σκανάρισμα ή φωτογραφίες
- 🔔 **Δικές μου υπενθυμίσεις** — προσθέτω ό,τι θέλω να θυμάμαι, επιλέγω αν είναι "λήξη" ή
  "έλεγχος", και πότε θέλω να ειδοποιηθώ (1 εβδομάδα, 2 εβδομάδες, 1 μήνα ή όσο θέλω) — με
  πραγματικές ειδοποιήσεις στη συσκευή
- ✔️ **"Ολοκληρώθηκε" με ένα πάτημα** — σε ΚΤΕΟ, κάρτα καυσαερίων, ασφάλεια, ελαστικά και
  υπενθυμίσεις, πατάω ένα κουμπί όταν κάτι γίνει (π.χ. άλλαξα ελαστικά, ανανέωσα το ΚΤΕΟ) και
  ανοίγει αμέσως νέα καταχώρηση προσυμπληρωμένη με τα λογικά στοιχεία (ημερομηνία, προτεινόμενη
  επόμενη λήξη με βάση την προηγούμενη διάρκεια, θέση/μάρκα ελαστικού) — μένει να συμπληρώσω
  μόνο ό,τι πραγματικά άλλαξε (π.χ. τα νέα χιλιόμετρα τοποθέτησης). Η παλιά καταχώρηση μένει
  στο ιστορικό
- 🔋 **Αξιοπιστία ειδοποιήσεων** — συντόμευση στις Ρυθμίσεις για εξαίρεση της εφαρμογής από την
  εξοικονόμηση μπαταρίας, ώστε να μη "σκοτώνονται" οι ειδοποιήσεις σε συσκευές (Xiaomi, Huawei,
  Samsung κ.ά.) με επιθετικές ρυθμίσεις background
- 📊 **Στατιστικά** — συνολικό κόστος κατοχής, κόστος ανά km, γραφήματα εξόδων ανά μήνα/έτος
- 📄 **Εξαγωγή αναφοράς σε PDF** — πλήρες ιστορικό ενός οχήματος (καύσιμα, service, ελαστικά,
  ΚΤΕΟ, κάρτα καυσαερίων, ασφάλεια, έγγραφα) σε ένα καθαρό PDF, έτοιμο να το δείξω σε μηχανικό
  ή σε πιθανό αγοραστή — δημιουργείται τοπικά στη συσκευή και ανοίγει απευθείας το native share
  sheet για αποστολή/αποθήκευση
- 🔎 **Αναζήτηση & φίλτρα** — στα Καύσιμα και στο Service: αναζήτηση κειμένου (πρατήριο, συνεργείο,
  ανταλλακτικό, σημείωση, ημερομηνία), φίλτρα περιόδου και είδους, με σύνολο κόστους των αποτελεσμάτων
- 🔧 **Service ανά χιλιόμετρα** — επαναλαμβανόμενοι κανόνες (π.χ. λάδι κάθε 10.000 km) με μπάρα
  προόδου, ένδειξη στο Dashboard και ειδοποίηση όταν πλησιάζει ή ξεπεραστεί το όριο
- 💾 **Υπενθύμιση backup** — προαιρετική ειδοποίηση (κάθε μήνα ή κάθε 3 μήνες) να κρατήσω αντίγραφο
  ασφαλείας, με ένδειξη της τελευταίας φοράς που έκανα backup
- ⚖️ **Σύγκριση οχημάτων** — δύο οχήματα δίπλα-δίπλα (συνολικό κόστος, καύσιμα, service, κόστος ανά km,
  κατανάλωση, χιλιόμετρα) για όλη την περίοδο, τον τελευταίο χρόνο ή τους τελευταίους 3 μήνες
- 🌗 **Light & Dark mode**
- 🎨 **Custom splash screen** — το λογότυπο εμφανίζεται πλήρες και ευκρινές (όχι κομμένο μέσα σε
  κύκλο, όπως επιβάλλει προεπιλεγμένα το Android 12+), και μένει στην οθόνη τουλάχιστον 1
  δευτερόλεπτο πριν περάσει στην εφαρμογή

Κανένα πεδίο δεν είναι υποχρεωτικό — χρησιμοποιώ μόνο ό,τι με ενδιαφέρει.

### Ιδιωτικότητα

Το MyCarList είναι **100% offline**. Δεν υπάρχει server, δεν υπάρχει λογαριασμός, δεν στέλνω
τίποτα πουθενά. Όλα τα δεδομένα μένουν στη συσκευή μου. Αν αλλάξω κινητό, φτιάχνω ένα αρχείο
αντιγράφου ασφαλείας (`.json`) από τις Ρυθμίσεις και το μεταφέρω όπως θέλω (email, Drive κ.λπ.) —
αυτός είναι ο μόνος τρόπος μεταφοράς δεδομένων, ακριβώς επειδή δεν υπάρχει αυτόματος
συγχρονισμός.

### Τεχνολογίες

- **React Native** μέσω **Expo SDK 54** (React 19.1, React Native 0.81)
- **React Navigation** (bottom tabs + native stack)
- **AsyncStorage** για τοπική αποθήκευση
- **expo-notifications** για τις πραγματικές ειδοποιήσεις υπενθυμίσεων, με προγραμματισμό
  ανθεκτικό στο κλείσιμο της εφαρμογής
- **expo-splash-screen** για custom πλήρους-οθόνης splash (παράκαμψη του mandatory κύκλου του
  native Android 12+ splash)
- **expo-intent-launcher** για απευθείας πρόσβαση στις ρυθμίσεις εξαίρεσης μπαταρίας
- **expo-print** & **expo-sharing** για τη δημιουργία και αποστολή αναφορών PDF
- **react-native-chart-kit** για τα γραφήματα στατιστικών
- Στοχεύει **Android API 36**, όπως απαιτεί το Google Play από 31/8/2026

### Εκκίνηση (development)

```bash
npm install
npx expo install --fix
npx expo start
```

Σάρωσε το QR code με **Expo Go**, ή πάτησε `a` για Android emulator.

### Build για Android

Το project έχει έτοιμο `eas.json` με προφίλ `preview` (APK) και `production` (AAB για Play Store):

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
eas build -p android --profile production
```

Εναλλακτικά, τοπικό build μέσω Android Studio / Gradle. Το plugin `src/plugins/withLocalRelease.js`
(δηλωμένο στο `app.json`) εφαρμόζει αυτόματα σε κάθε prebuild: υπογραφή release από το
`credentials.json` (κλειδί του EAS), περισσότερη μνήμη για το Gradle, R8/mapping.txt και το
`uses-feature` portrait ως προαιρετικό. Το `credentials.json` και ο φάκελος `credentials/` δεν
ανεβαίνουν ποτέ στο GitHub.

```bash
npm install
npx expo prebuild -p android --clean
src\plugins\build-aab.bat   # AAB + έλεγχος SHA1 υπογραφής
```

Σημείωση: για `eas build` μετονόμασε πρώτα τον φάκελο `android` (π.χ. `ren android android_local`).

### Δομή του project

```
App.js                      → Root: providers, navigation, custom splash screen
app.json / eas.json         → Ρυθμίσεις Expo / EAS build
assets/                     → icon, splash, adaptive-icon
src/
  theme/                    → Light/Dark mode
  context/VehicleContext.js → Κεντρικό state όλης της εφαρμογής (AsyncStorage)
  data/                     → Λίστες ανταλλακτικών (αυτοκίνητο/μηχανή), σταθερές
  utils/                    → Υπολογισμοί (καταναλώσεις, κόστη, κανόνες χλμ, σύγκριση), storage, notifications, υπενθύμιση backup, εξαγωγή PDF
  plugins/                  → Expo config plugin για τοπικό build (υπογραφή, μνήμη Gradle) + build-aab.bat
  components/               → Κοινά UI στοιχεία
  navigation/               → Bottom tabs + stacks ανά ενότητα
  screens/                  → Dashboard, Fuel, Service, Tires, ΚΤΕΟ, Insurance, Documents,
                               Reminders, Statistics, Compare, Settings, Notifications, Help
```

### Άδεια

Ιδιωτικό project — δικαιώματα δικά μου.

---

## 🇬🇧 English

**Your car. One app. Everything organized.**

I built MyCarList because I was tired of keeping notes about my car and motorcycle scattered
across different notebooks, losing photos of receipts, and forgetting when my roadworthiness
inspection was due. It's an Android app (built with React Native / Expo) for fully managing up
to 10 vehicles — car or motorcycle, in whatever mix I want — completely **offline**, with no account, no ads, and nobody
seeing my data but me.

### What it does

- ⛽ **Fuel** — petrol, diesel, LPG, CNG, or electric, with automatic average consumption and
  cost-per-km calculations
- 🔧 **Service & parts** — a fully customizable parts list per vehicle (different defaults for
  cars vs. motorcycles)
- 🛞 **Tires** — full set or individual tire for cars, separate front/rear tracking for
  motorcycles
- ✅ **Roadworthiness inspection, emissions certificate & insurance** — real device
  notifications before expiry, either automatic (14, 7, and 1 day before) or with my own
  custom timing per entry. Notifications are scheduled at the OS level, so they arrive on time
  even if the app is fully closed
- 📄 **Documents** — key details (numbers, dates, issuing authority) entered manually, no
  scanning or photos involved
- 🔔 **Custom reminders** — I add whatever I want to be reminded of, choose whether it's an
  "expiry" or a "check-up" type, and pick how far in advance to be notified (1 week, 2 weeks, 1
  month, or custom) — with real device notifications
- ✔️ **One-tap "Completed"** — on inspection, emissions certificate, insurance, tires, and
  reminders, I tap a button when something is done (e.g. changed the tires, renewed the
  inspection) and it immediately opens a new entry pre-filled with sensible defaults (date,
  suggested next expiry based on the previous duration, tire position/brand) — I only fill in
  what actually changed (e.g. the new mileage the tires were fitted at). The old entry stays in
  the history
- 🔋 **Notification reliability** — a shortcut in Settings to exempt the app from battery
  optimization, so notifications don't get silently killed on devices (Xiaomi, Huawei, Samsung,
  etc.) with aggressive background restrictions
- 📊 **Statistics** — total cost of ownership, cost per km, monthly/yearly expense charts
- 📄 **PDF report export** — a full vehicle history (fuel, service, tires, inspection, emissions
  certificate, insurance, documents) as one clean PDF, ready to show a mechanic or a potential
  buyer — generated locally on the device, opening the native share sheet to send or save it
- 🔎 **Search & filters** — in Fuel and Service: text search (station, garage, part, note, date),
  period and type filters, with the total cost of the results
- 🔧 **Service by mileage** — recurring rules (e.g. oil every 10,000 km) with a progress bar, a
  Dashboard indicator and a notification when a limit is approaching or exceeded
- 💾 **Backup reminder** — an optional notification (monthly or every 3 months) to save a backup,
  showing when I last made one
- ⚖️ **Vehicle comparison** — two vehicles side by side (total cost, fuel, service, cost per km,
  consumption, mileage) for all time, this year or the last 3 months
- 🌗 **Light & dark mode**
- 🎨 **Custom splash screen** — the logo shows full-size and uncropped (not squeezed into the
  circle Android 12+ forces by default on the native splash), staying on screen for at least 1
  second before handing off to the app

No field is required — I only fill in what matters to me.

### Privacy

MyCarList is **100% offline**. There's no server, no account, nothing is ever sent anywhere. All
data stays on my device. If I switch phones, I create a backup file (`.json`) from Settings and
transfer it however I like (email, cloud drive, etc.) — that's the only way data moves between
devices, precisely because there's no automatic sync.

### Tech stack

- **React Native** via **Expo SDK 54** (React 19.1, React Native 0.81)
- **React Navigation** (bottom tabs + native stack)
- **AsyncStorage** for local persistence
- **expo-notifications** for real reminder notifications, scheduled to survive the app being
  closed
- **expo-splash-screen** for a custom full-screen splash (bypassing the mandatory circle crop of
  the native Android 12+ splash)
- **expo-intent-launcher** for direct access to battery-optimization exemption settings
- **expo-print** & **expo-sharing** for generating and sending PDF reports
- **react-native-chart-kit** for the statistics charts
- Targets **Android API 36**, as required by Google Play starting August 31, 2026

### Getting started (development)

```bash
npm install
npx expo install --fix
npx expo start
```

Scan the QR code with **Expo Go**, or press `a` for the Android emulator.

### Building for Android

The project ships with a ready `eas.json` with `preview` (APK) and `production` (AAB for the
Play Store) profiles:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
eas build -p android --profile production
```

Alternatively, build locally via Android Studio / Gradle. The `src/plugins/withLocalRelease.js`
plugin (declared in `app.json`) automatically applies on every prebuild: release signing from
`credentials.json` (the EAS key), more Gradle memory, R8/mapping.txt and the portrait
`uses-feature` as optional. `credentials.json` and the `credentials/` folder are never pushed to GitHub.

```bash
npm install
npx expo prebuild -p android --clean
src\plugins\build-aab.bat   # AAB + signature SHA1 check
```

Note: before running `eas build`, rename the `android` folder (e.g. `ren android android_local`).

### Project structure

```
App.js                      → Root: providers, navigation, custom splash screen
app.json / eas.json         → Expo / EAS build configuration
assets/                     → icon, splash, adaptive-icon
src/
  theme/                    → Light/dark mode
  context/VehicleContext.js → Central app state (AsyncStorage)
  data/                     → Parts lists (car/motorcycle), constants
  utils/                    → Calculations (consumption, costs, mileage rules, comparison), storage, notifications, backup reminder, PDF export
  plugins/                  → Expo config plugin for local builds (signing, Gradle memory) + build-aab.bat
  components/               → Shared UI building blocks
  navigation/               → Bottom tabs + per-section stacks
  screens/                  → Dashboard, Fuel, Service, Tires, Inspection, Insurance,
                               Documents, Reminders, Statistics, Compare, Settings, Notifications, Help
```

### License

Private project — all rights reserved.

export const translations = {
  el: {
    common: {
      save: 'Αποθήκευση', add: 'Προσθήκη', delete: 'Διαγραφή', cancel: 'Άκυρο',
      close: 'Κλείσιμο', notes: 'Σημειώσεις', notesPlaceholder: 'Προαιρετικά...',
      date: 'Ημερομηνία', cost: 'Κόστος (€)', none: 'Χωρίς', edit: 'Επεξεργασία',
      addFirstVehicle: 'Πρόσθεσε πρώτα ένα όχημα', saveChanges: 'Αποθήκευση αλλαγών',
    },
    nav: {
      dashboard: 'Dashboard', fuel: 'Fuel', service: 'Service',
      statistics: 'Statistics', settings: 'Settings',
    },
    vehicleTypes: { car: 'Αυτοκίνητο', moto: 'Μηχανή' },
    fuelTypes: { petrol: 'Βενζίνη', diesel: 'Diesel', lpg: 'LPG', cng: 'CNG', electric: 'Ηλεκτρικό' },
    docTypes: {
      license: 'Άδεια κυκλοφορίας', insurance: 'Ασφάλεια', kteo: 'ΚΤΕΟ',
      emissions: 'Κάρτα καυσαερίων', tax: 'Τέλη κυκλοφορίας', other: 'Άλλο',
    },
    notifyModes: { auto: 'Αυτόματα (14, 7, 1 ημέρα πριν)', custom: 'Προσαρμοσμένο', none: 'Χωρίς ειδοποίηση' },
    leadTimes: { week: '1 εβδομάδα', twoWeeks: '2 εβδομάδες', month: '1 μήνας', custom: 'Προσαρμοσμένο' },
    reminderTypes: { expiry: 'Λήξη', check: 'Έλεγχος' },
    unitSystems: { metric: 'Χιλιόμετρα / Λίτρα (km, L)', imperial: 'Μίλια / Γαλόνια (mi, gal)' },

    dashboard: {
      noVehicleTitle: 'Δεν έχεις προσθέσει όχημα ακόμα',
      noVehicleMessage: 'Πρόσθεσε ένα αυτοκίνητο ή μηχανή για να ξεκινήσεις να καταγράφεις τα πάντα.',
      addVehicle: 'Προσθήκη Οχήματος',
      tapToEdit: 'Πάτησε για επεξεργασία στοιχείων',
      currentMileage: 'Τρέχοντα χιλιόμετρα',
      sinceLastService: 'Από τελευταίο service',
      sinceLastTireCar: 'Από αλλαγή ελαστικών',
      sinceLastTireMoto: 'Από αλλαγή λάστιχων',
      lastFuelUp: 'Τελευταίος ανεφοδιασμός',
      deadlines: 'Προθεσμίες',
      nextKteo: 'Επόμενο ΚΤΕΟ',
      emissionsCard: 'Κάρτα καυσαερίων',
      insurance: 'Ασφάλεια',
      monthExpenses: 'Έξοδα μήνα',
      nextReminder: 'Επόμενη υπενθύμιση',
      quickRefuel: 'Ανεφοδιασμός',
      quickService: 'Service',
      quickTiresCar: 'Ελαστικά',
      quickTiresMoto: 'Λάστιχα',
      quickDocuments: 'Έγγραφα',
      quickInsurance: 'Ασφάλεια',
      quickReminders: 'Υπενθυμίσεις',
    },

    vehicle: {
      editTitle: 'Επεξεργασία οχήματος', newTitle: 'Νέο όχημα',
      limitTitle: 'Όριο οχημάτων', limitMessage: 'Έχεις ήδη {n} οχήματα. Διάγραψε κάποιο για να προσθέσεις νέο.',
      limitReached: 'Έχεις ήδη {n} οχήματα. Διάγραψε κάποιο για να προσθέσεις νέο.',
      type: 'Τύπος οχήματος', brand: 'Μάρκα', brandPhCar: 'π.χ. Toyota', brandPhMoto: 'π.χ. Honda',
      model: 'Μοντέλο', modelPhCar: 'π.χ. Corolla', modelPhMoto: 'π.χ. PCX 125',
      year: 'Έτος', cc: 'Κυβικά', ccPhCar: '1600', ccPhMoto: '125',
      plate: 'Πινακίδα', vin: 'VIN', vinPh: 'Αριθμός πλαισίου', fuel: 'Καύσιμο',
      mileage: 'Συνολικά χιλιόμετρα', mileagePh: 'π.χ. 45000',
      addBtn: 'Προσθήκη οχήματος', deleteBtn: 'Διαγραφή οχήματος',
      deleteTitle: 'Διαγραφή οχήματος',
      deleteMessage: 'Θα διαγραφούν όλα τα δεδομένα αυτού του οχήματος (καύσιμα, service, ελαστικά, έγγραφα κ.λπ.). Η ενέργεια δεν αναιρείται.',
      supportsUpTo: 'Το MyCarList υποστηρίζει έως 2 οχήματα.',
    },

    fuel: {
      title: 'Καύσιμα', avgConsumption: 'Μέση κατανάλωση', costPerKm: 'Κόστος ανά km',
      history: 'Ιστορικό', emptyTitle: 'Δεν υπάρχουν ανεφοδιασμοί', emptyMessage: 'Πρόσθεσε τον πρώτο ανεφοδιασμό σου.',
      editTitle: 'Επεξεργασία ανεφοδιασμού', newTitle: 'Νέος ανεφοδιασμός',
      quality: 'Ποιότητα βενζίνης', qualityDiesel: 'Ποιότητα Diesel', freeEntry: 'Ή ελεύθερη καταχώρηση',
      freeEntryPhPetrol: 'π.χ. Premium 100', freeEntryPhDiesel: 'π.χ. GTL',
      mileagePh: 'π.χ. 45230', station: 'Πρατήριο', stationPh: 'π.χ. Shell',
      kwh: 'kWh', pricePerKwh: 'Κόστος ανά kWh', pricePerLiter: 'Τιμή λίτρου', totalLiters: 'Συνολικά λίτρα',
      totalAmount: 'Συνολικό ποσό (€)', deleteEntry: 'Διαγραφή εγγραφής', deleteConfirm: 'Διαγραφή αυτού του ανεφοδιασμού;',
      station_: 'Ανεφοδιασμός', dieselStandard: 'Απλό',
    },

    service: {
      title: 'Service', emptyTitle: 'Δεν υπάρχουν service', emptyMessage: 'Πρόσθεσε το πρώτο service.',
      editTitle: 'Επεξεργασία service', newTitle: 'Νέο service',
      mileagePh: 'π.χ. 45230', garage: 'Συνεργείο', garagePh: 'π.χ. Auto Service ΑΒΓ',
      partsUsed: 'Ανταλλακτικά που χρησιμοποιήθηκαν', manageList: 'Διαχείριση λίστας',
      nextService: 'Επόμενο service', afterKm: 'Μετά από km', onDate: 'Σε ημερομηνία',
      nextServiceKm: 'Επόμενο service σε (km)', nextServiceKmPh: 'π.χ. 10000',
      nextServiceDate: 'Επόμενο service στις', deleteService: 'Διαγραφή service',
      deleteConfirm: 'Διαγραφή αυτού του service;', partsCount: '{n} ανταλλακτικά',
    },

    parts: {
      title: 'Ανταλλακτικά', subtitleMoto: 'Προσαρμοσμένη λίστα για τη μηχανή',
      subtitleCar: 'Προσαρμοσμένη λίστα για το αυτοκίνητο',
      newPartPh: 'Νέο ανταλλακτικό...', emptyTitle: 'Η λίστα είναι κενή',
      deleteTitle: 'Διαγραφή ανταλλακτικού', deleteMessage: 'Διαγραφή "{name}" από τη λίστα;',
      alreadyExistsTitle: 'Υπάρχει ήδη', alreadyExistsMessage: 'Αυτό το ανταλλακτικό υπάρχει ήδη στη λίστα.',
    },

    tires: {
      titleCar: 'Ελαστικά', titleMoto: 'Λάστιχα',
      emptyTitleCar: 'Δεν υπάρχουν καταχωρήσεις ελαστικών', emptyTitleMoto: 'Δεν υπάρχουν καταχωρήσεις λάστιχων',
      newTitleMoto: 'Νέο λάστιχο', newTitleCar: 'Νέα καταχώρηση ελαστικών', editTitle: 'Επεξεργασία καταχώρησης',
      position: 'Θέση', brand: 'Μάρκα', brandPh: 'π.χ. Michelin', model: 'Μοντέλο', modelPh: 'π.χ. Pilot Sport',
      size: 'Διάσταση', sizePhCar: 'π.χ. 205/55R16', sizePhMoto: 'π.χ. 120/70-15',
      mileageFitted: 'Χιλιόμετρα τοποθέτησης', mileageFittedPh: 'π.χ. 40000',
      expectedKm: 'Αναμενόμενα km διάρκειας', expectedKmPh: 'π.χ. 40000',
      kmDriven: 'Έχουν διανυθεί {km} km', kmRemaining: 'Απομένουν περίπου {km} km',
      posSetCar: 'Σετ (4 ελαστικά)', posFront: 'Εμπρός', posRear: 'Πίσω',
      posFrontMoto: 'Εμπρός λάστιχο', posRearMoto: 'Πίσω λάστιχο', deleteConfirm: 'Διαγραφή αυτής της καταχώρησης;',
    },

    kteo: {
      title: 'ΚΤΕΟ', icon: 'checkmark-done-circle-outline',
      emptyTitle: 'Δεν υπάρχουν καταχωρήσεις ΚΤΕΟ',
      editTitle: 'Επεξεργασία ΚΤΕΟ', newTitle: 'Νέα καταχώρηση ΚΤΕΟ',
    },
    emissions: {
      title: 'Κάρτα Καυσαερίων',
      emptyTitle: 'Δεν υπάρχουν καταχωρήσεις Κάρτα Καυσαερίων',
      editTitle: 'Επεξεργασία Κάρτα Καυσαερίων', newTitle: 'Νέα καταχώρηση Κάρτα Καυσαερίων',
    },
    expiryShared: {
      noExpiryDate: 'Χωρίς ημερομηνία λήξης', expiryLabel: 'Λήξη', issueLabel: 'Έκδοση',
      issueDate: 'Ημερομηνία έκδοσης', expiryDate: 'Ημερομηνία λήξης',
      notifyMode: 'Ειδοποίηση λήξης', notifyBefore: 'Ειδοποίηση πριν από',
      daysBefore: 'Ημέρες πριν', daysBeforePh: 'π.χ. 3', deleteEntry: 'Διαγραφή καταχώρησης',
    },

    insurance: {
      title: 'Ασφάλεια', emptyTitle: 'Δεν υπάρχουν συμβόλαια ασφάλειας',
      company: 'Ασφαλιστική εταιρεία', companyPh: 'π.χ. Interamerican',
      contractNumber: 'Αριθμός συμβολαίου', contractNumberPh: 'π.χ. 123456789',
      start: 'Έναρξη', end: 'Λήξη', newTitle: 'Νέο συμβόλαιο ασφάλειας',
      editTitle: 'Επεξεργασία ασφάλειας', deleteContract: 'Διαγραφή συμβολαίου',
    },

    documents: {
      title: 'Έγγραφα', subtitle: 'Βασικά στοιχεία, χωρίς αρχεία',
      emptyTitle: 'Δεν έχεις καταχωρήσει έγγραφα',
      emptyMessage: 'Πάτησε το "+" για να προσθέσεις χειροκίνητα βασικά στοιχεία (άδεια κυκλοφορίας, ασφάλεια, κ.λπ.).',
      newTitle: 'Νέο έγγραφο', editTitle: 'Επεξεργασία εγγράφου',
      manualEntry: 'Χειροκίνητη καταχώρηση — χωρίς αρχεία/φωτογραφίες',
      category: 'Κατηγορία', title_: 'Τίτλος', titlePh: 'π.χ. Άδεια κυκλοφορίας',
      number: 'Αριθμός / Κωδικός', numberPh: 'π.χ. αριθμός συμβολαίου, αριθμός άδειας...',
      issuer: 'Εκδούσα αρχή / Πάροχος', issuerPh: 'π.χ. Υπηρεσία Μεταφορών, ασφαλιστική εταιρεία...',
      deleteDocument: 'Διαγραφή εγγράφου', numberPrefix: 'Αρ. {number}', deleteConfirm: 'Διαγραφή αυτής της καταχώρησης;',
      genericTitle: 'Έγγραφο',
    },

    reminders: {
      title: 'Υπενθυμίσεις', subtitle: 'Φτιάξε τις δικές σου ειδοποιήσεις',
      emptyTitle: 'Δεν έχεις φτιάξει καμία υπενθύμιση',
      emptyMessage: 'Πάτησε το "+" για να προσθέσεις κάτι που θέλεις να σου θυμίζει η εφαρμογή.',
      inDays: 'σε {n} ημέρες', passed: 'έχει περάσει', notifyLabel: 'ειδοποίηση: {lead}',
      newTitle: 'Νέα υπενθύμιση', editTitle: 'Επεξεργασία υπενθύμισης',
      titleField: 'Τίτλος', titlePh: 'π.χ. Αλλαγή λαδιών, Πληρωμή τελών κυκλοφορίας...',
      notifyType: 'Τύπος ειδοποίησης',
      hintCheck: 'Η ειδοποίηση θα λέει ότι χρειάζεται έλεγχος/ενέργεια.',
      hintExpiry: 'Η ειδοποίηση θα λέει ότι κάτι λήγει σε αυτή την ημερομηνία.',
      deleteReminder: 'Διαγραφή υπενθύμισης',
      deleteConfirm: 'Θα σβήσει και η προγραμματισμένη ειδοποίηση. Συνέχεια;',
      missingTitle: 'Λείπουν στοιχεία', missingMessage: 'Χρειάζεται τίτλος και ημερομηνία για να λειτουργήσει η υπενθύμιση.',
      daysBeforeFallback: '{n} ημέρες πριν',
    },

    statistics: {
      title: 'Στατιστικά', avgConsumption: 'Μέση κατανάλωση',
      totalKwh: 'Σύνολο kWh', totalLiters: 'Σύνολο λίτρων',
      totalFuelCost: 'Συνολικό κόστος καυσίμων', serviceCost: 'Έξοδα service',
      tiresCost: 'Έξοδα ελαστικών', insuranceCost: 'Έξοδα ασφάλειας', kteoCost: 'Έξοδα ΚΤΕΟ',
      totalOwnership: 'Συνολικό κόστος κατοχής', costPerKm: 'Κόστος ανά km',
      avgFuelPrice: 'Μέση τιμή καυσίμου', expensesByPeriod: 'Έξοδα ανά περίοδο',
      month: 'Μήνας', year: 'Έτος', notEnoughData: 'Δεν υπάρχουν αρκετά δεδομένα ακόμα.',
      costPerKmFuelOnly: '{v} €/km (καύσιμο)',
    },

    settings: {
      title: 'Ρυθμίσεις', darkMode: 'Dark Mode', lightMode: 'Light Mode',
      units: 'Μονάδες μέτρησης', language: 'Γλώσσα',
      dataSection: 'Δεδομένα & μεταφορά σε άλλη συσκευή',
      dataHelper: 'Η εφαρμογή είναι εντελώς offline — όλα τα δεδομένα σου μένουν μόνο σε αυτή τη συσκευή. Για να τα μεταφέρεις σε άλλο κινητό/tablet, φτιάξε ένα αντίγραφο ασφαλείας εδώ και κάνε "Επαναφορά" στη νέα συσκευή.',
      backup: 'Δημιουργία αντιγράφου ασφαλείας (.json)', backupSubtitle: 'Το στέλνεις όπου θέλεις — email, Drive, κ.λπ.',
      restore: 'Επαναφορά από αντίγραφο', restoreSubtitle: 'Επίλεξε το .json αρχείο που είχες φτιάξει',
      reset: 'Επαναφορά δεδομένων (διαγραφή όλων)',
      notificationsSection: 'Ειδοποιήσεις & Βοήθεια',
      myReminders: 'Οι υπενθυμίσεις μου', myRemindersSubtitle: 'Πρόσθεσε δικές σου ειδοποιήσεις',
      notificationCenter: 'Κέντρο ειδοποιήσεων', help: 'Πώς λειτουργεί το MyCarList;',
      batteryOptimization: 'Αξιοπιστία ειδοποιήσεων',
      batteryOptimizationSubtitle: 'Εξαίρεσε το MyCarList από την εξοικονόμηση μπαταρίας ώστε να μη χάνονται ειδοποιήσεις',
      batteryOptimizationError: 'Δεν ήταν δυνατό το άνοιγμα αυτής της ρύθμισης στη συσκευή σου. Άνοιξε χειροκίνητα: Ρυθμίσεις → Μπαταρία → Εξοικονόμηση μπαταρίας → MyCarList → Χωρίς περιορισμούς.',
      infoSection: 'Πληροφορίες', appVersion: 'Έκδοση εφαρμογής',
      privacyPolicy: 'Πολιτική απορρήτου',
      privacyPolicyText: 'Το MyCarList είναι εντελώς offline. Όλα τα δεδομένα σου αποθηκεύονται μόνο σε αυτή τη συσκευή και δεν αποστέλλονται πουθενά. Η μόνη μεταφορά δεδομένων γίνεται όταν εσύ ο ίδιος φτιάξεις ή επαναφέρεις ένα αρχείο αντιγράφου ασφαλείας.',
      resetTitle: 'Επαναφορά εργοστασιακών',
      resetMessage: 'Θα διαγραφούν ΟΛΑ τα δεδομένα σου μόνιμα (οχήματα, καύσιμα, service κ.λπ.). Η ενέργεια δεν αναιρείται.',
      resetConfirm: 'Διαγραφή όλων',
      restoreTitle: 'Επαναφορά δεδομένων',
      restoreMessage: 'Θα αντικατασταθούν τα τρέχοντα δεδομένα σε αυτή τη συσκευή με όσα περιέχει το αρχείο. Συνέχεια;',
      done: 'Ολοκληρώθηκε', dataRestored: 'Τα δεδομένα σου επαναφέρθηκαν.', allDataDeleted: 'Όλα τα δεδομένα διαγράφηκαν.',
      backupError: 'Δεν ήταν δυνατή η δημιουργία αντιγράφου.', restoreError: 'Το αρχείο δεν είναι έγκυρο αντίγραφο ασφαλείας.',
    },

    notifications: {
      title: 'Κέντρο ειδοποιήσεων', emptyTitle: 'Καμία ενεργή υπενθύμιση', emptyMessage: 'Όλα είναι ενημερωμένα!',
      inDays: 'σε {n} ημέρες', expired: 'έχει λήξει',
      daysUntilSuffix: '(σε {n} ημέρες)', expiredSuffix: '(έληξε)',
      tireNeedsChange: 'Χρειάζεται αλλαγή', tireRemaining: 'Απομένουν ~{km} km',
      kteoTitle: 'ΚΤΕΟ — {v}', emissionsTitle: 'Κάρτα καυσαερίων — {v}', insuranceTitle: 'Ασφάλεια — {v}',
      tireTitleCar: 'Ελαστικά — {v}', tireTitleMoto: 'Λάστιχο — {v}', nextServiceTitle: 'Επόμενο service — {v}',
    },

    help: {
      title: 'Πώς λειτουργεί το MyCarList;',
      sections: [
        { icon: 'car-sport-outline', title: 'Οχήματα', text: 'Πρόσθεσε έως 2 οχήματα — αυτοκίνητο ή μηχανή. Κανένα πεδίο δεν είναι υποχρεωτικό, συμπλήρωσε μόνο ό,τι θέλεις.' },
        { icon: 'water-outline', title: 'Καύσιμα', text: 'Καταγράφεις κάθε ανεφοδιασμό. Τα πεδία αλλάζουν αυτόματα ανάλογα με το καύσιμο (π.χ. kWh για ηλεκτρικό, ποιότητα για βενζίνη/πετρέλαιο).' },
        { icon: 'build-outline', title: 'Service & Ανταλλακτικά', text: 'Καταγράφεις κάθε service και επιλέγεις τα ανταλλακτικά που άλλαξαν από μια λίστα που μπορείς να προσαρμόσεις πλήρως.' },
        { icon: 'ellipse-outline', title: 'Ελαστικά / Λάστιχα', text: 'Για αυτοκίνητο καταγράφεις σετ ή μεμονωμένα ελαστικά. Για μηχανή, ξεχωριστά το εμπρός και το πίσω λάστιχο.' },
        { icon: 'checkmark-done-circle-outline', title: 'ΚΤΕΟ, Κάρτα Καυσαερίων, Ασφάλεια', text: 'Καταχωρείς ημερομηνίες λήξης, και επιλέγεις πώς θέλεις να ειδοποιηθείς: αυτόματα με 3 ειδοποιήσεις (14, 7 και 1 ημέρα πριν) ή με τον δικό σου προσαρμοσμένο χρόνο — μπορείς να το αλλάξεις όποτε θέλεις επεξεργαζόμενος την καταχώρηση.' },
        { icon: 'document-text-outline', title: 'Έγγραφα', text: 'Καταχωρείς χειροκίνητα βασικά στοιχεία εγγράφων (άδεια κυκλοφορίας, ασφάλεια, ΚΤΕΟ κ.λπ.) — αριθμό, ημερομηνίες, εκδούσα αρχή — χωρίς να χρειάζεται να ανεβάσεις αρχεία ή φωτογραφίες.' },
        { icon: 'stats-chart-outline', title: 'Στατιστικά', text: 'Βλέπεις μέση κατανάλωση, συνολικό κόστος κατοχής, κόστος ανά km και γραφήματα εξόδων ανά μήνα ή έτος.' },
        { icon: 'notifications-outline', title: 'Κέντρο ειδοποιήσεων', text: 'Όλες οι υπενθυμίσεις (service, ΚΤΕΟ, ασφάλεια, ελαστικά) συγκεντρωμένες σε ένα σημείο.' },
      ],
    },
  },

  en: {
    common: {
      save: 'Save', add: 'Add', delete: 'Delete', cancel: 'Cancel',
      close: 'Close', notes: 'Notes', notesPlaceholder: 'Optional...',
      date: 'Date', cost: 'Cost (€)', none: 'None', edit: 'Edit',
      addFirstVehicle: 'Add a vehicle first', saveChanges: 'Save changes',
    },
    nav: {
      dashboard: 'Dashboard', fuel: 'Fuel', service: 'Service',
      statistics: 'Statistics', settings: 'Settings',
    },
    vehicleTypes: { car: 'Car', moto: 'Motorcycle' },
    fuelTypes: { petrol: 'Petrol', diesel: 'Diesel', lpg: 'LPG', cng: 'CNG', electric: 'Electric' },
    docTypes: {
      license: 'Registration', insurance: 'Insurance', kteo: 'Inspection (KTEO)',
      emissions: 'Emissions certificate', tax: 'Road tax', other: 'Other',
    },
    notifyModes: { auto: 'Automatic (14, 7, 1 day before)', custom: 'Custom', none: 'No notification' },
    leadTimes: { week: '1 week', twoWeeks: '2 weeks', month: '1 month', custom: 'Custom' },
    reminderTypes: { expiry: 'Expiry', check: 'Check-up' },
    unitSystems: { metric: 'Kilometers / Liters (km, L)', imperial: 'Miles / Gallons (mi, gal)' },

    dashboard: {
      noVehicleTitle: "You haven't added a vehicle yet",
      noVehicleMessage: 'Add a car or motorcycle to start tracking everything.',
      addVehicle: 'Add Vehicle',
      tapToEdit: 'Tap to edit details',
      currentMileage: 'Current mileage',
      sinceLastService: 'Since last service',
      sinceLastTireCar: 'Since tire change',
      sinceLastTireMoto: 'Since tire change',
      lastFuelUp: 'Last fuel-up',
      deadlines: 'Deadlines',
      nextKteo: 'Next inspection (KTEO)',
      emissionsCard: 'Emissions certificate',
      insurance: 'Insurance',
      monthExpenses: "This month's expenses",
      nextReminder: 'Next reminder',
      quickRefuel: 'Fuel-up',
      quickService: 'Service',
      quickTiresCar: 'Tires',
      quickTiresMoto: 'Tires',
      quickDocuments: 'Documents',
      quickInsurance: 'Insurance',
      quickReminders: 'Reminders',
    },

    vehicle: {
      editTitle: 'Edit vehicle', newTitle: 'New vehicle',
      limitTitle: 'Vehicle limit', limitMessage: 'You already have {n} vehicles. Delete one to add a new one.',
      limitReached: 'You already have {n} vehicles. Delete one to add a new one.',
      type: 'Vehicle type', brand: 'Brand', brandPhCar: 'e.g. Toyota', brandPhMoto: 'e.g. Honda',
      model: 'Model', modelPhCar: 'e.g. Corolla', modelPhMoto: 'e.g. PCX 125',
      year: 'Year', cc: 'Engine size (cc)', ccPhCar: '1600', ccPhMoto: '125',
      plate: 'License plate', vin: 'VIN', vinPh: 'Chassis number', fuel: 'Fuel',
      mileage: 'Total mileage', mileagePh: 'e.g. 45000',
      addBtn: 'Add vehicle', deleteBtn: 'Delete vehicle',
      deleteTitle: 'Delete vehicle',
      deleteMessage: 'All data for this vehicle (fuel, service, tires, documents, etc.) will be deleted. This cannot be undone.',
      supportsUpTo: 'MyCarList supports up to 2 vehicles.',
    },

    fuel: {
      title: 'Fuel', avgConsumption: 'Average consumption', costPerKm: 'Cost per km',
      history: 'History', emptyTitle: 'No fuel-ups yet', emptyMessage: 'Add your first fuel-up.',
      editTitle: 'Edit fuel-up', newTitle: 'New fuel-up',
      quality: 'Petrol grade', qualityDiesel: 'Diesel grade', freeEntry: 'Or enter freely',
      freeEntryPhPetrol: 'e.g. Premium 100', freeEntryPhDiesel: 'e.g. GTL',
      mileagePh: 'e.g. 45230', station: 'Station', stationPh: 'e.g. Shell',
      kwh: 'kWh', pricePerKwh: 'Price per kWh', pricePerLiter: 'Price per liter', totalLiters: 'Total liters',
      totalAmount: 'Total amount (€)', deleteEntry: 'Delete entry', deleteConfirm: 'Delete this fuel-up?',
      station_: 'Fuel-up', dieselStandard: 'Standard',
    },

    service: {
      title: 'Service', emptyTitle: 'No service records yet', emptyMessage: 'Add your first service.',
      editTitle: 'Edit service', newTitle: 'New service',
      mileagePh: 'e.g. 45230', garage: 'Garage', garagePh: 'e.g. AutoFix Garage',
      partsUsed: 'Parts used', manageList: 'Manage list',
      nextService: 'Next service', afterKm: 'After km', onDate: 'On a date',
      nextServiceKm: 'Next service in (km)', nextServiceKmPh: 'e.g. 10000',
      nextServiceDate: 'Next service on', deleteService: 'Delete service',
      deleteConfirm: 'Delete this service?', partsCount: '{n} parts',
    },

    parts: {
      title: 'Parts', subtitleMoto: 'Custom list for your motorcycle',
      subtitleCar: 'Custom list for your car',
      newPartPh: 'New part...', emptyTitle: 'The list is empty',
      deleteTitle: 'Delete part', deleteMessage: 'Delete "{name}" from the list?',
      alreadyExistsTitle: 'Already exists', alreadyExistsMessage: 'This part is already in the list.',
    },

    tires: {
      titleCar: 'Tires', titleMoto: 'Tires',
      emptyTitleCar: 'No tire records yet', emptyTitleMoto: 'No tire records yet',
      newTitleMoto: 'New tire', newTitleCar: 'New tire record', editTitle: 'Edit record',
      position: 'Position', brand: 'Brand', brandPh: 'e.g. Michelin', model: 'Model', modelPh: 'e.g. Pilot Sport',
      size: 'Size', sizePhCar: 'e.g. 205/55R16', sizePhMoto: 'e.g. 120/70-15',
      mileageFitted: 'Mileage when fitted', mileageFittedPh: 'e.g. 40000',
      expectedKm: 'Expected lifespan (km)', expectedKmPh: 'e.g. 40000',
      kmDriven: '{km} km driven', kmRemaining: 'About {km} km remaining',
      posSetCar: 'Set (4 tires)', posFront: 'Front', posRear: 'Rear',
      posFrontMoto: 'Front tire', posRearMoto: 'Rear tire', deleteConfirm: 'Delete this record?',
    },

    kteo: {
      title: 'Inspection (KTEO)',
      emptyTitle: 'No inspection records yet',
      editTitle: 'Edit inspection', newTitle: 'New inspection record',
    },
    emissions: {
      title: 'Emissions certificate',
      emptyTitle: 'No emissions certificate records yet',
      editTitle: 'Edit emissions certificate', newTitle: 'New emissions certificate record',
    },
    expiryShared: {
      noExpiryDate: 'No expiry date', expiryLabel: 'Expires', issueLabel: 'Issued',
      issueDate: 'Issue date', expiryDate: 'Expiry date',
      notifyMode: 'Expiry notification', notifyBefore: 'Notify before',
      daysBefore: 'Days before', daysBeforePh: 'e.g. 3', deleteEntry: 'Delete entry',
    },

    insurance: {
      title: 'Insurance', emptyTitle: 'No insurance policies yet',
      company: 'Insurance company', companyPh: 'e.g. Interamerican',
      contractNumber: 'Policy number', contractNumberPh: 'e.g. 123456789',
      start: 'Start date', end: 'End date', newTitle: 'New insurance policy',
      editTitle: 'Edit insurance', deleteContract: 'Delete policy',
    },

    documents: {
      title: 'Documents', subtitle: 'Basic details, no files',
      emptyTitle: "You haven't added any documents",
      emptyMessage: 'Tap "+" to manually add basic details (registration, insurance, etc.).',
      newTitle: 'New document', editTitle: 'Edit document',
      manualEntry: 'Manual entry — no files/photos',
      category: 'Category', title_: 'Title', titlePh: 'e.g. Vehicle registration',
      number: 'Number / Code', numberPh: 'e.g. policy number, license number...',
      issuer: 'Issuing authority / Provider', issuerPh: 'e.g. Transport Authority, insurance company...',
      deleteDocument: 'Delete document', numberPrefix: 'No. {number}', deleteConfirm: 'Delete this record?',
      genericTitle: 'Document',
    },

    reminders: {
      title: 'Reminders', subtitle: 'Create your own notifications',
      emptyTitle: "You haven't created any reminders",
      emptyMessage: 'Tap "+" to add something you want the app to remind you about.',
      inDays: 'in {n} days', passed: 'has passed', notifyLabel: 'notify: {lead}',
      newTitle: 'New reminder', editTitle: 'Edit reminder',
      titleField: 'Title', titlePh: 'e.g. Oil change, road tax payment...',
      notifyType: 'Notification type',
      hintCheck: 'The notification will say a check-up/action is needed.',
      hintExpiry: 'The notification will say something expires on this date.',
      deleteReminder: 'Delete reminder',
      deleteConfirm: 'The scheduled notification will also be deleted. Continue?',
      missingTitle: 'Missing details', missingMessage: 'A title and date are required for the reminder to work.',
      daysBeforeFallback: '{n} days before',
    },

    statistics: {
      title: 'Statistics', avgConsumption: 'Average consumption',
      totalKwh: 'Total kWh', totalLiters: 'Total liters',
      totalFuelCost: 'Total fuel cost', serviceCost: 'Service expenses',
      tiresCost: 'Tire expenses', insuranceCost: 'Insurance expenses', kteoCost: 'Inspection expenses',
      totalOwnership: 'Total cost of ownership', costPerKm: 'Cost per km',
      avgFuelPrice: 'Average fuel price', expensesByPeriod: 'Expenses by period',
      month: 'Month', year: 'Year', notEnoughData: 'Not enough data yet.',
      costPerKmFuelOnly: '{v} €/km (fuel only)',
    },

    settings: {
      title: 'Settings', darkMode: 'Dark Mode', lightMode: 'Light Mode',
      units: 'Units', language: 'Language',
      dataSection: 'Data & transferring to another device',
      dataHelper: 'The app is completely offline — all your data stays only on this device. To move it to another phone/tablet, create a backup here and "Restore" it on the new device.',
      backup: 'Create backup (.json)', backupSubtitle: 'Send it wherever you like — email, Drive, etc.',
      restore: 'Restore from backup', restoreSubtitle: 'Choose the .json file you created',
      reset: 'Reset data (delete everything)',
      notificationsSection: 'Notifications & Help',
      myReminders: 'My reminders', myRemindersSubtitle: 'Add your own notifications',
      notificationCenter: 'Notification center', help: 'How does MyCarList work?',
      batteryOptimization: 'Notification reliability',
      batteryOptimizationSubtitle: 'Exempt MyCarList from battery optimization so notifications don\u2019t get missed',
      batteryOptimizationError: 'Could not open this setting on your device. Open it manually: Settings → Battery → Battery saver → MyCarList → Unrestricted.',
      infoSection: 'Information', appVersion: 'App version',
      privacyPolicy: 'Privacy policy',
      privacyPolicyText: 'MyCarList is completely offline. All your data is stored only on this device and never sent anywhere. Data only moves when you create or restore a backup file yourself.',
      resetTitle: 'Factory reset',
      resetMessage: 'ALL your data will be permanently deleted (vehicles, fuel, service, etc.). This cannot be undone.',
      resetConfirm: 'Delete everything',
      restoreTitle: 'Restore data',
      restoreMessage: 'Current data on this device will be replaced with what the file contains. Continue?',
      done: 'Done', dataRestored: 'Your data has been restored.', allDataDeleted: 'All data has been deleted.',
      backupError: 'Could not create backup.', restoreError: 'The file is not a valid backup.',
    },

    notifications: {
      title: 'Notification center', emptyTitle: 'No active reminders', emptyMessage: "You're all caught up!",
      inDays: 'in {n} days', expired: 'expired',
      daysUntilSuffix: '(in {n} days)', expiredSuffix: '(expired)',
      tireNeedsChange: 'Needs replacement', tireRemaining: '~{km} km remaining',
      kteoTitle: 'Inspection — {v}', emissionsTitle: 'Emissions certificate — {v}', insuranceTitle: 'Insurance — {v}',
      tireTitleCar: 'Tires — {v}', tireTitleMoto: 'Tire — {v}', nextServiceTitle: 'Next service — {v}',
    },

    help: {
      title: 'How does MyCarList work?',
      sections: [
        { icon: 'car-sport-outline', title: 'Vehicles', text: 'Add up to 2 vehicles — a car or a motorcycle. No field is required, fill in only what you want.' },
        { icon: 'water-outline', title: 'Fuel', text: 'Log every fuel-up. Fields change automatically based on fuel type (e.g. kWh for electric, grade for petrol/diesel).' },
        { icon: 'build-outline', title: 'Service & Parts', text: 'Log every service and pick the parts that were replaced from a list you can fully customize.' },
        { icon: 'ellipse-outline', title: 'Tires', text: 'For cars, log a set or individual tires. For motorcycles, log the front and rear tire separately.' },
        { icon: 'checkmark-done-circle-outline', title: 'Inspection, Emissions, Insurance', text: 'Enter expiry dates and choose how you want to be notified: automatically with 3 notifications (14, 7, and 1 day before) or with your own custom timing — you can change it anytime by editing the entry.' },
        { icon: 'document-text-outline', title: 'Documents', text: 'Manually enter basic document details (registration, insurance, inspection, etc.) — number, dates, issuing authority — no need to upload files or photos.' },
        { icon: 'stats-chart-outline', title: 'Statistics', text: 'See average consumption, total cost of ownership, cost per km, and expense charts by month or year.' },
        { icon: 'notifications-outline', title: 'Notification center', text: 'All reminders (service, inspection, insurance, tires) gathered in one place.' },
      ],
    },
  },
};

export function translate(lang, path, params) {
  const dict = translations[lang] || translations.el;
  const parts = path.split('.');
  let node = dict;
  for (const p of parts) {
    node = node?.[p];
    if (node === undefined) break;
  }
  if (node === undefined) {
    // fallback στα ελληνικά αν λείπει το κλειδί από τη δεύτερη γλώσσα
    node = translations.el;
    for (const p of parts) node = node?.[p];
  }
  if (typeof node === 'string' && params) {
    return Object.keys(params).reduce((str, key) => str.replace(`{${key}}`, params[key]), node);
  }
  return node ?? path;
}

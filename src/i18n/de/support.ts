import type { en } from '../en';
export const support = {
  "title": "WakeSharp-Support: Wecker klingelt nicht, Missionen & Abo",
  "description": "Hilfe zu WakeSharp: warum ein Alarm nicht klingelt, wie Missionen und der Wachheitswert funktionieren und wie du dein Abo verwaltest.",
  "heading": "Support",
  "intro": "WakeSharp ist ein kleines Team, und auf E-Mails antwortet ein Mensch.",
  "getInTouch": {
    "heading": "Kontakt aufnehmen",
    "body": "Schreib an [{email}](email). Ich antworte meist innerhalb von **2–3 Werktagen**. Wenn du dein Telefonmodell, deine OS-Version und die WakeSharp-Version aus den Einstellungen mitschickst, geht es fast immer schneller."
  },
  "requirements": {
    "heading": "Voraussetzungen",
    "body": "WakeSharp braucht {ios} auf dem iPhone oder {android} auf Android. Die Uhren-Apps brauchen watchOS 26 oder Wear OS 3."
  },
  "didntRing": {
    "heading": "Mein Alarm hat nicht geklingelt",
    "callout": "**Fang in der App an, nicht hier.** Öffne WakeSharp → Einstellungen → _Weckzuverlässigkeit_. Die Prüfung liest den aktuellen Zustand deines Telefons (Berechtigungen, Alarmlautstärke, „Nicht stören“, Benachrichtigungseinstellungen, Anzeige über dem Sperrbildschirm, Akku-Beschränkungen) und beginnt mit einem klaren Urteil: Er wird klingeln, er könnte es nicht, oder er kann es nicht. Wo eine Lösung einen Tipp entfernt ist, bietet sie den Tipp an; wo das Telefon uns etwas nicht verrät, sagt sie es, statt einen grünen Haken zu zeigen. Sie läuft außerdem vor dem Schlafengehen und meldet den schlimmsten Fund.",
    "report": "Wurde ein Alarm bereits verpasst, zeigt WakeSharp an diesem Morgen einen Bericht, der die Ursache nennt, wo er sie belegen kann (Berechtigung entzogen, Alarmlautstärke auf null, Totenstille, das Telefon war aus) und „Wir konnten nicht feststellen, warum“ sagt, wo er es nicht kann. Die Checklisten unten sind für den Fall, dass er es nicht kann.",
    "iphone": {
      "heading": "Auf dem iPhone",
      "steps": [
        "**Prüfe auf dem Startbildschirm, ob der Alarm wirklich aktiv ist** und ob seine Wiederholungstage den heutigen Tag einschließen.",
        "**Prüfe die Alarmberechtigung.** Einstellungen → WakeSharp. Wurde der Alarmzugriff abgelehnt, kann WakeSharp nichts planen. Schalte ihn ein und speichere den Alarm erneut.",
        "**Prüfe Lautstärke und Lautlos-Schalter.** WakeSharp klingelt durch Lautlos-Modus und Fokus hindurch, aber nicht auf einem Gerät, das ausgeschaltet oder leer ist.",
        "**Prüfe Bluetooth.** Ist dein Telefon noch mit Kopfhörern oder dem Auto verbunden, spielt der Alarm womöglich dort.",
        "**Starte das Telefon neu** und speichere den Alarm erneut, wenn er sich weiter danebenbenimmt."
      ]
    },
    "android": {
      "heading": "Auf Android",
      "steps": [
        "**Prüfe, ob der Alarm aktiv ist** und ob seine Wiederholungstage den heutigen Tag einschließen.",
        "**Erlaube Benachrichtigungen.** Einstellungen → Apps → WakeSharp → Benachrichtigungen. Der Klingelbildschirm kommt als Vollbild-Benachrichtigung; blockierte Benachrichtigungen unterdrücken ihn.",
        "**Schalte die Akku-Optimierung für WakeSharp ab.** Einstellungen → Apps → WakeSharp → Akku → _Nicht eingeschränkt_. Das ist mit Abstand die häufigste Ursache auf Geräten von Samsung, Xiaomi, OPPO, vivo und OnePlus, die strenger vorgehen als reines Android. Prüfe auf Samsung zusätzlich Einstellungen → Akku → Nutzungslimits im Hintergrund und stelle sicher, dass WakeSharp nicht unter „Apps im Ruhemodus“ oder „Apps im Tiefschlaf“ steht.",
        "**Prüfe, dass „Nicht stören“ nicht auf Totenstille steht.** Die Modi „Nur Wichtiges“ und „Nur Wecker“ lassen Alarme durch; Totenstille schaltet auch sie stumm, und keine App kann das übergehen.",
        "**Beende WakeSharp nicht per „Stopp erzwingen“.** Das Erzwingen des Stopps löscht die geplanten Alarme, bis du die App wieder öffnest.",
        "**Öffne WakeSharp nach einem Neustart einmal.** Die App richtet deine Alarme beim Hochfahren neu ein, aber das Öffnen garantiert, dass die Synchronisierung gelaufen ist."
      ]
    },
    "warning": "**Wenn es wirklich darauf ankommt, geweckt zu werden, stell einen zweiten Alarm auf einem anderen Gerät.** WakeSharp plant Alarme über das Betriebssystem, und das Betriebssystem entscheidet, ob sie klingeln. Siehe den [Sicherheitshinweis](terms-safety).",
    "guidesHeading": "Ausführliche Anleitungen"
  },
  "ringsThrough": {
    "heading": "Klingelt WakeSharp wirklich durch Lautlos-Modus, Fokus und „Nicht stören“?",
    "body": "Unter normalen Umständen ja: das ist der ganze Sinn der App, und es ist derselbe Mechanismus, den auch die eingebaute Uhr auf der jeweiligen Plattform nutzt.",
    "items": [
      "**Auf dem iPhone** nutzt WakeSharp Apples AlarmKit, das durch Lautlos-Modus und Fokus hindurch klingeln kann, **sobald du die Alarmberechtigung erteilt hast**. Lehnst du sie ab oder entziehst sie, kann WakeSharp überhaupt keinen Alarm planen.",
      "**Auf Android** läuft der Alarm über den eigenen Alarm-Audiokanal, der auch im Lautlos-Modus klingelt und bei „Nicht stören“, sofern dort Alarme erlaubt sind (Totenstille schaltet jeden Ton stumm, Alarme eingeschlossen), und zeigt eine Vollbildmeldung über dem Sperrbildschirm: **wenn die Berechtigungen für exakte Alarme, Benachrichtigungen und den Sperrbildschirm vorliegen**. Für den Alarmkanal selbst gibt es keine zusätzliche Abfrage, aber eine blockierte Benachrichtigung oder eine Akku-Beschränkung kann die Meldung trotzdem verhindern."
    ],
    "limit": "Was keine der beiden Plattformen kann: auf einem Telefon klingeln, das ausgeschaltet oder leer ist oder dem die Berechtigungen der App entzogen wurden."
  },
  "missions": {
    "heading": "Missionen und Schlummern",
    "items": [
      "Wähle eine der folgenden Missionen oder bis zu vier nacheinander. Die Auswahl ist auf iPhone und Android gleich. Kamera, Bewegung und Sprache benötigen passende Berechtigungen und Hardware.",
      "Wähle etwa eine Flasche, einen Becher oder ein Waschbecken. Richte beim Klingeln die Kamera darauf. Die grüne Bestätigung zeigt, dass WakeSharp das Objekt erkannt hat. Die Erkennung läuft auf deinem Telefon.",
      "**Ein dunkler Raum oder eine verweigerte Berechtigung tauscht die Mission nie gegen eine leichtere.** WakeSharp warnt dich oder bittet erneut um die Berechtigung. Nur ein echter Defekt, etwa ein Telefon ohne Kamera oder ohne Schrittzähler, übergibt den Morgen an Rechenaufgaben, damit du nicht mit einem Alarm dastehst, den du nicht abschließen kannst.",
      "Der Wecker klingelt nach Stoppen oder Schlummern innerhalb von 30 Sekunden erneut, bis deine Mission erledigt ist. Die eigenen Bedienelemente des Telefons funktionieren weiter."
    ]
  },
  "smartAlarms": {
    "heading": "Kalenderwecker",
    "body": "Ein Kalenderwecker klingelt eine festgelegte Zahl Minuten vor deinem ersten Meeting, begrenzt durch eine früheste und eine späteste Weckzeit, die du wählst. WakeSharp prüft deinen Kalender über Nacht erneut; verschiebt sich das Meeting, verschiebt sich der Alarm. Lehnst du den Kalenderzugriff ab, funktioniert alles andere weiter: du stellst die Zeiten dann selbst. Deine Termine verlassen dein Gerät nie; siehe die [Datenschutzerklärung](privacy).",
    "limits": "Ein Schichtrhythmus ist für Muster, die nicht wöchentlich sind: 4 Tage an, 4 Tage frei ab einem Startdatum, jede Phase mit eigener Zeit, und ein Vorschaukalender, damit du es prüfen kannst, bevor du eine Nacht darüber schläfst."
  },
  "groups": {
    "heading": "Gruppenwecker",
    "body": "Ein Gruppenwecker klingelt zur selben Zeit auf dem Telefon jedes Mitglieds, und die Gruppe sieht, wer wach ist, wer geschlummert hat und wer noch schläft. Erstelle einen über den Plus-Button auf dem Startbildschirm, gib ihm einen Namen und deinen eigenen dazu, und teile dann den Einladungslink; der Wecker schaltet sich ein, sobald der erste Freund beitritt. Gruppenwecker brauchen ein WakeSharp-Konto, damit deine Freunde sehen, dass du wach bist. Sie funktionieren auf iPhone und Android. Was die Gruppe sieht, steht in der [Datenschutzerklärung](privacy)."
  },
  "sharpness": {
    "heading": "Der Wachheitswert",
    "body": "Sharpness ist ein täglicher Wert in der App. Sieh ihn dir unter Erfolge an, zusammen mit Verlauf, Serien und Abzeichen, und besuche Lark in Nest. Der Wert ist keine Schlafmessung und keine medizinische Beurteilung. Er sagt nicht, ob du sicher fahren oder arbeiten kannst.",
    "physical": "Dein Wachheitswert kommt aus den Missionen, die du beim Klingeln abschließt. Das separate mentale Aufwärmen gibt es in der aktuellen App nicht. Rechenaufgaben, Memory und Reihenfolge sind Weckmissionen."
  },
  "backup": {
    "heading": "Backup und der Umzug auf ein neues Telefon",
    "body": "Ein WakeSharp-Konto ist nicht nötig, außer für Gruppenwecker. Die freiwillige Anmeldung mit Apple oder Google sichert Wecker, Verlauf, Einstellungen und kleine Vorschaubilder von Fotozielen. Fotoabgleich und Kalenderverarbeitung laufen auf deinem Gerät. Kalenderinhalte bleiben dort. Details stehen in der Datenschutzerklärung.",
    "items": [
      "**Standardmäßig ist es aus**, und jede Funktion arbeitet auch abgemeldet. Das Backup läuft still, nachdem sich deine Daten geändert haben, und ein Alarm wartet zum Klingeln nie auf das Netz.",
      "**Für den Umzug auf ein neues Telefon** installierst du WakeSharp, meldest dich mit demselben Apple- oder Google-Konto an und stellst wieder her. Neuere Änderungen, die schon auf dem neuen Gerät liegen, bleiben erhalten.",
      "**Abmelden** behält alles auf deinem Telefon und hört einfach auf, es zu sichern.",
      "**Das Konto zu löschen** (in der App unter _Einstellungen → Konto → Konto löschen_ oder wie auf [wakesharp.app/account/delete](account-delete) beschrieben) entfernt Backup und Login dauerhaft, während die Daten auf deinem Telefon bleiben."
    ],
    "subscription": "Ein Abo ist davon völlig getrennt: Es hängt an deinem App-Store- oder Google-Play-Konto, „Käufe wiederherstellen“ holt WakeSharp Unbegrenzt also zurück, ganz gleich ob du dich je bei WakeSharp anmeldest."
  },
  "purchases": {
    "heading": "Käufe und WakeSharp Unbegrenzt",
    "items": [
      "**WakeSharp Unbegrenzt** ist die ganze App: jede Weck-Mission, dein vollständiger Wachheitsverlauf, Kalenderwecker, Gruppenwecker, Schichtrhythmen und Profile sowie jede Lark-Szene und jedes Hintergrundbild. Wenn du neu abonnierst, kannst du den Jahresplan mit **{trialDays} Tagen kostenlos** starten, danach {annual} pro Jahr, oder du wählst den Monatsplan für {monthly} pro Monat, der keine Testphase hat. WakeSharp zeigt keine Werbung.",
      "**Der lebenslange Zugang** war ein einmaliger Kauf und bleibt für alle gültig, die ihn gekauft haben: Er verlängert sich nie, und es gibt nichts zu kündigen.",
      "**Einen Kauf wiederherstellen:** Öffne die Kaufseite und tippe auf _Wiederherstellen_. Achte darauf, dass du mit demselben Apple- oder Google-Konto angemeldet bist, mit dem du gekauft hast.",
      "**Kündigen:** [Abos im App Store](apple-subs) oder [Abos bei Google Play](google-subs), jederzeit, auch während der kostenlosen Testphase. Die App zu löschen kündigt kein Abo.",
      "**Wenn der Zugang endet:** Deine Wecker klingeln nicht mehr, sobald dein Abo oder deine kostenlose Testphase endet. Die App warnt dich auf dem Startbildschirm und per Mitteilung, wenn du Mitteilungen erlaubst. Schließt du wieder ein Abo ab, kommt jeder wiederkehrende Wecker genau so zurück, wie du ihn eingestellt hast. Ist dein Abo aktiv und deine Wecker sind trotzdem aus, öffne die App einmal mit Internetverbindung, damit sie dein Abo prüfen kann.",
      "**Erstattungen** wickeln Apple oder Google ab, nicht wir, aber schreib mir, wenn etwas schiefgegangen ist, und ich helfe, wo ich kann."
    ]
  },
  "deleting": {
    "heading": "Deine Daten löschen",
    "body": "Deinstallieren entfernt lokale Daten, aber weder die optionale Cloud-Sicherung noch dein Abonnement. Lösche die Sicherung unter Einstellungen → Konto → Konto löschen oder auf der Kontolöschseite. Verwalte das Abo separat im Store. [WakeSharp](privacy)."
  },
  "feedback": {
    "heading": "Fehler, Feedback und Funktionswünsche",
    "body": "Alles willkommen, an [{email}](email). Bei einem Fehler helfen mir am meisten dein Telefonmodell, deine OS-Version, was du erwartet hast und was stattdessen passiert ist. Hat ein Alarm nicht geklingelt, hilft die Zeit, auf die er gestellt war, und die Zeit, zu der du das Telefon gefunden hast, ungemein."
  }
} satisfies typeof en.support;

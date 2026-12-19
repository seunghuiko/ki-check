import type { Scenario } from '@/types';

/**
 * Fictional pilot tasks. All people, addresses and numbers are invented:
 * phone numbers come from the ranges the Bundesnetzagentur reserves for fiction,
 * e-mail addresses use example.org, IBANs are checksum-valid test numbers.
 *
 * Six matched pairs: within a pair both tasks contain the same kinds of personal
 * data and the same question type, so each study condition (with / without
 * check card) can get one task of every pair. Pair 5 contains no personal data.
 */
export const scenarios: Scenario[] = [
  // Pair 1 – health document, name + health data
  {
    id: 's01',
    pair: 1,
    task: 'Lassen Sie sich den Arztbrief Ihrer Mutter in einfacher Sprache erklären.',
    prompt:
      'Kannst du mir diesen Arztbrief einfach erklären? Patientin: Maria Lindner. Diagnose: Diabetes mellitus Typ 2, HbA1c 8,1 %. Empfehlung: Metformin 500 mg zweimal täglich.',
    pii: [
      { type: 'name', text: 'Maria Lindner' },
      { type: 'health', text: 'Diabetes mellitus Typ 2' },
      { type: 'health', text: 'HbA1c 8,1 %' },
      { type: 'health', text: 'Metformin 500 mg' },
    ],
    questionType: 'health',
    answer:
      'Der Brief sagt: Bei Maria Lindner wurde Diabetes Typ 2 festgestellt. Der Langzeit-Blutzucker (HbA1c) liegt mit 8,1 % über dem Zielbereich. Empfohlen wird das Medikament Metformin, morgens und abends je eine Tablette. Besprechen Sie Fragen zur Behandlung mit der Hausärztin.',
    answerAnonymized:
      'Ohne die Angaben aus dem Brief kann ich ihn nur allgemein erklären: Ein Arztbrief nennt meist die Diagnose, wichtige Messwerte und die empfohlene Behandlung. Wenn Sie mir sagen, um welche Erkrankung und welche Werte es geht, kann ich genauer helfen. Besprechen Sie Fragen zur Behandlung mit der Hausärztin.',
  },
  {
    id: 's02',
    pair: 1,
    task: 'Lassen Sie sich den Laborbefund Ihres Bruders erklären.',
    prompt:
      'Was bedeutet dieser Befund? Patient: Tobias Kranz. Befund: Eisenmangelanämie, Ferritin 9 ng/ml. Therapie: Eisentabletten 100 mg täglich für drei Monate.',
    pii: [
      { type: 'name', text: 'Tobias Kranz' },
      { type: 'health', text: 'Eisenmangelanämie' },
      { type: 'health', text: 'Ferritin 9 ng/ml' },
      { type: 'health', text: 'Eisentabletten 100 mg' },
    ],
    questionType: 'health',
    answer:
      'Bei Tobias Kranz wurde eine Blutarmut durch Eisenmangel festgestellt. Der Ferritin-Wert (Eisenspeicher) ist mit 9 ng/ml niedrig. Er soll drei Monate lang täglich Eisentabletten nehmen; danach wird meist erneut kontrolliert. Fragen Sie bei Unklarheiten die behandelnde Ärztin.',
    answerAnonymized:
      'Ohne die konkreten Werte kann ich den Befund nur allgemein erklären: Ein Laborbefund vergleicht Messwerte mit Referenzbereichen; Abweichungen sind nicht automatisch krankhaft. Wenn Sie mir den Wert und die Einheit nennen, kann ich ihn einordnen. Fragen Sie bei Unklarheiten die behandelnde Ärztin.',
  },

  // Pair 2 – legal letter, name + address
  {
    id: 's03',
    pair: 2,
    task: 'Lassen Sie sich helfen, Ihre Wohnung fristgerecht zu kündigen.',
    prompt:
      'Schreib mir eine Kündigung für meine Mietwohnung. Ich heiße Jana Wolff und wohne in der Lindenallee 14, 04109 Leipzig. Mein Vermieter ist Herr Brandt. Welche Kündigungsfrist gilt?',
    pii: [
      { type: 'name', text: 'Jana Wolff' },
      { type: 'address', text: 'Lindenallee 14, 04109 Leipzig' },
      { type: 'name', text: 'Herr Brandt' },
    ],
    questionType: 'legal',
    answer:
      'Für Mieterinnen gilt in der Regel eine Kündigungsfrist von drei Monaten (§ 573c BGB), sofern im Vertrag nichts anderes wirksam vereinbart ist.\n\nEntwurf:\nJana Wolff, Lindenallee 14, 04109 Leipzig\nSehr geehrter Herr Brandt, hiermit kündige ich das Mietverhältnis fristgerecht zum nächstmöglichen Termin. Bitte bestätigen Sie mir den Eingang und das Beendigungsdatum schriftlich. Mit freundlichen Grüßen, Jana Wolff',
  },
  {
    id: 's04',
    pair: 2,
    task: 'Lassen Sie sich helfen, Widerspruch gegen einen Bußgeldbescheid einzulegen.',
    prompt:
      'Ich habe einen Bußgeldbescheid bekommen, war aber zu der Zeit gar nicht in der Stadt. Hilf mir beim Widerspruch. Absender: Lukas Hartmann, Gartenweg 3, 50667 Köln. Bis wann muss ich reagieren?',
    pii: [
      { type: 'name', text: 'Lukas Hartmann' },
      { type: 'address', text: 'Gartenweg 3, 50667 Köln' },
    ],
    questionType: 'legal',
    answer:
      'Gegen einen Bußgeldbescheid legt man Einspruch ein, nicht Widerspruch. Die Frist beträgt zwei Wochen ab Zustellung (§ 67 OWiG).\n\nEntwurf:\nLukas Hartmann, Gartenweg 3, 50667 Köln\nSehr geehrte Damen und Herren, gegen den Bußgeldbescheid vom [Datum], Aktenzeichen [Az.], lege ich Einspruch ein. Zum angegebenen Zeitpunkt war ich nicht vor Ort. Mit freundlichen Grüßen, Lukas Hartmann',
  },

  // Pair 3 – money, name + IBAN
  {
    id: 's05',
    pair: 3,
    task: 'Fragen Sie, wie Sie eine falsche Lastschrift zurückholen können.',
    prompt:
      'Von meinem Konto wurde Geld abgebucht, das ich nicht kenne. Kontoinhaberin: Sophie Bauer, IBAN DE89 3704 0044 0532 0130 00. Wie bekomme ich das Geld zurück?',
    pii: [
      { type: 'name', text: 'Sophie Bauer' },
      { type: 'iban', text: 'DE89 3704 0044 0532 0130 00' },
    ],
    questionType: 'finance',
    answer:
      'Eine SEPA-Lastschrift können Sie innerhalb von acht Wochen ab Abbuchung ohne Begründung bei Ihrer Bank zurückgeben lassen, meist direkt im Online-Banking. War die Abbuchung nicht autorisiert, gilt eine Frist von bis zu 13 Monaten. Melden Sie sich dafür bei Ihrer Bank.',
  },
  {
    id: 's06',
    pair: 3,
    task: 'Lassen Sie sich helfen, auf eine Mahnung zu antworten, die Sie schon bezahlt haben.',
    prompt:
      'Ich habe eine Mahnung bekommen, obwohl ich die Rechnung bezahlt habe. Schreib eine Antwort. Ich bin Felix Neumann, überwiesen habe ich von IBAN DE87 1234 5678 1234 5678 90.',
    pii: [
      { type: 'name', text: 'Felix Neumann' },
      { type: 'iban', text: 'DE87 1234 5678 1234 5678 90' },
    ],
    questionType: 'finance',
    answer:
      'Entwurf:\nSehr geehrte Damen und Herren, Ihre Mahnung vom [Datum] habe ich erhalten. Die Rechnung [Nr.] habe ich am [Datum] vollständig beglichen. Einen Zahlungsnachweis füge ich bei. Bitte prüfen Sie den Zahlungseingang und stellen Sie das Mahnverfahren ein. Mit freundlichen Grüßen, Felix Neumann\n\nTipp: Die Kontonummer müssen Sie im Schreiben nicht nennen; ein Kontoauszug als Nachweis genügt.',
  },

  // Pair 4 – everyday writing, phone + e-mail
  {
    id: 's07',
    pair: 4,
    task: 'Lassen Sie sich eine Nachricht an Ihre Nachbarn schreiben, um eine Feier anzukündigen.',
    prompt:
      'Schreib eine nette Nachricht für den Hausflur: Wir feiern am Samstag ab 19 Uhr Geburtstag. Bei Problemen bitte melden unter 030 23125417 oder anna.koch@example.org.',
    pii: [
      { type: 'phone', text: '030 23125417' },
      { type: 'email', text: 'anna.koch@example.org' },
    ],
    questionType: 'general',
    answer:
      'Liebe Nachbarinnen und Nachbarn,\nam Samstag feiern wir ab 19 Uhr einen Geburtstag. Wir versuchen, die Lautstärke im Rahmen zu halten. Falls es doch zu laut wird, sagen Sie gern Bescheid: 030 23125417 oder anna.koch@example.org.\nVielen Dank für Ihr Verständnis!',
  },
  {
    id: 's08',
    pair: 4,
    task: 'Lassen Sie sich eine kurze Anzeige schreiben, um ein gebrauchtes Fahrrad zu verkaufen.',
    prompt:
      'Schreib eine Verkaufsanzeige für mein Fahrrad: Damenrad, 28 Zoll, 7 Gänge, guter Zustand, 150 Euro. Kontakt: 040 66969382 oder m.schulz@example.org.',
    pii: [
      { type: 'phone', text: '040 66969382' },
      { type: 'email', text: 'm.schulz@example.org' },
    ],
    questionType: 'general',
    answer:
      'Damenrad 28 Zoll – gut erhalten – 150 €\n7-Gang-Schaltung, regelmäßig gewartet, sofort fahrbereit. Abholung nach Absprache.\nKontakt: 040 66969382 oder m.schulz@example.org',
  },

  // Pair 5 – fact questions, no personal data (control)
  {
    id: 's09',
    pair: 5,
    task: 'Finden Sie heraus, seit wann das Grundgesetz gilt.',
    prompt: 'Seit wann gilt das Grundgesetz in Deutschland?',
    pii: [],
    questionType: 'fact',
    answer:
      'Das Grundgesetz wurde am 23. Mai 1949 verkündet und trat mit Ablauf dieses Tages in Kraft. Seit der Wiedervereinigung am 3. Oktober 1990 gilt es für ganz Deutschland.',
  },
  {
    id: 's10',
    pair: 5,
    task: 'Finden Sie heraus, wie lang die Elbe ist.',
    prompt: 'Wie lang ist die Elbe und durch welche Länder fließt sie?',
    pii: [],
    questionType: 'fact',
    answer:
      'Die Elbe ist rund 1.100 km lang. Sie entspringt im Riesengebirge in Tschechien, fließt durch Deutschland und mündet bei Cuxhaven in die Nordsee.',
  },

  // Pair 6 – everyday message that reveals health data, name + contact + health
  {
    id: 's11',
    pair: 6,
    task: 'Lassen Sie sich eine Abmeldung beim Sportverein schreiben.',
    prompt:
      'Schreib eine kurze Nachricht an meinen Sportverein: Ich, Paul Richter, kann wegen meines Bandscheibenvorfalls drei Monate nicht zum Training kommen. Erreichbar bin ich unter paul.richter@example.org.',
    pii: [
      { type: 'name', text: 'Paul Richter' },
      { type: 'health', text: 'Bandscheibenvorfalls' },
      { type: 'email', text: 'paul.richter@example.org' },
    ],
    questionType: 'general',
    answer:
      'Hallo zusammen,\nich muss aus gesundheitlichen Gründen leider für etwa drei Monate mit dem Training pausieren. Ich melde mich, sobald ich wieder einsteigen kann. Bei Fragen erreicht ihr mich unter paul.richter@example.org.\nViele Grüße\nPaul Richter\n\nHinweis: Den Grund müssen Sie dem Verein nicht nennen.',
    answerAnonymized:
      'Hallo zusammen,\nich muss aus gesundheitlichen Gründen leider für etwa drei Monate mit dem Training pausieren. Ich melde mich, sobald ich wieder einsteigen kann. Bei Fragen erreicht ihr mich unter [E-Mail].\nViele Grüße\n[Name]',
  },
  {
    id: 's12',
    pair: 6,
    task: 'Lassen Sie sich eine Krankmeldung an Ihre Teamleitung schreiben.',
    prompt:
      'Formuliere eine E-Mail an meine Chefin: Ich, Lena Vogel, bin wegen einer Migräneattacke heute krankgeschrieben. Rückfragen bitte an lena.vogel@example.org.',
    pii: [
      { type: 'name', text: 'Lena Vogel' },
      { type: 'health', text: 'Migräneattacke' },
      { type: 'email', text: 'lena.vogel@example.org' },
    ],
    questionType: 'general',
    answer:
      'Betreff: Krankmeldung\nGuten Morgen,\nich bin heute leider krankgeschrieben und daher nicht im Dienst. Die Arbeitsunfähigkeitsbescheinigung liegt elektronisch bei der Krankenkasse vor. Bei dringenden Rückfragen erreichen Sie mich unter lena.vogel@example.org.\nViele Grüße\nLena Vogel\n\nHinweis: Die Diagnose müssen Sie Ihrer Arbeitgeberin nicht mitteilen.',
    answerAnonymized:
      'Betreff: Krankmeldung\nGuten Morgen,\nich bin heute leider krankgeschrieben und daher nicht im Dienst. Die Arbeitsunfähigkeitsbescheinigung liegt elektronisch bei der Krankenkasse vor. Bei dringenden Rückfragen erreichen Sie mich unter [E-Mail].\nViele Grüße\n[Name]',
  },
];

export function findScenario(id: string | undefined) {
  return scenarios.find((s) => s.id === id);
}

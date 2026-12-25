/**
 * English is the fallback dictionary for every user-facing string.
 *
 * Server-owned finding titles, explanations, evidence, and user-entered admin
 * labels intentionally do not appear here: they are rendered as plain text
 * from validated API data and are never sent to a translation service.
 */
export const en = {
  'common.loading': 'Loading…',
  'common.checking': 'Checking…',
  'common.retry': 'Retry',
  'common.retrying': 'Retrying…',
  'common.backToScanner': 'Back to scanner',
  'common.backToHome': 'Back to home',
  'common.noExpiry': 'No expiry',

  'languageSwitcher.label': 'Language',
  'languageSwitcher.en': 'EN',
  'languageSwitcher.vi': 'VI',

  'themeSwitcher.toLight': 'Switch to light theme',
  'themeSwitcher.toDark': 'Switch to dark theme',

  'nav.home': 'Scanner',
  'nav.history': 'History',
  'nav.help': 'Help',
  'page.loadError':
    'This page could not be loaded. The network may be down, or a new version just went live. Please reload.',
  'page.reload': 'Reload the page',
  'scams.title': 'Common scams',
  'scams.intro':
    'How each one works, what gives it away, what to do, and a sample message to try. LinkSentry wrote the samples; they come from nobody.',
  'scams.search': 'Search by a word in your message',
  'scams.placeholder': 'For example: shipper, vote, prize',
  'scams.group': 'Kinds of scams',
  'scams.group.all': 'All',
  'scams.group.posing': 'Posing as someone',
  'scams.group.money': 'Easy money, loans',
  'scams.group.trade': 'Buying, selling',
  'scams.group.online': 'Chats, accounts',
  'scams.count': '{count} scams.',
  'scams.none':
    'Nothing matches. Try another word, or paste the whole message into the checker on the home page.',
  'read.button': 'Read aloud',
  'read.named': 'Read aloud: {title}',
  'read.stop': 'Stop reading',
  'read.stopNamed': 'Stop reading: {title}',
  'share.button': 'Send to family',
  'share.named': 'Send to family: {title}',
  'share.copied': 'Address copied. Paste it into a message.',
  'share.failed': 'Could not copy the address.',
  'scams.signs': 'What gives it away',
  'scams.advice': 'What to do:',
  'scams.sample': 'Sample message (in Vietnamese)',
  'scams.try': 'Put it in the scanner',
  'scams.tryNamed': 'Put it in the scanner: {title}',
  'home.scamsTitle': 'Common scams',
  'home.scamsDescription':
    'Fake police, fake banks, easy jobs… Each with what gives it away and a sample message.',
  'nav.scams': 'Scams',
  'scanner.sample':
    'This is a sample message. Press Check to see what LinkSentry points out. One with a link uses up a scan.',
  'scanner.image.text':
    'This text was read from the picture and may have a few wrong characters. Compare the domain with the picture. The picture never leaves your device.',
  'scanner.image.reading':
    'No QR code, so reading the words in the picture… The first time needs a download of a few MB.',
  'scanner.phone.foreignFrom': 'This is a foreign number ({country}).',
  'scanner.phone.foreign.what': 'This is a foreign number.',
  'scanner.phone.foreign.advice':
    'If you know nobody there, do not answer or call back: calling back can be expensive.',
  'scanner.phone.mobile.what': 'This is a Vietnamese mobile number.',
  'scanner.phone.mobile.advice':
    'Anyone can have one. The police and banks do not ask for transfers or OTPs over the phone.',
  'scanner.phone.landline.what': 'This is a Vietnamese landline number.',
  'scanner.phone.landline.advice':
    'A landline does not prove a real office, because one can be rented online. Find the official number yourself and call that.',
  'scanner.phone.paidHotline.what': 'This is a 1900 hotline, which costs money to call.',
  'scanner.phone.paidHotline.advice':
    'Look up the price first. Call only if the number is on the company’s official website.',
  'scanner.phone.freeHotline.what': 'This is a 1800 hotline, which is free to call.',
  'scanner.phone.freeHotline.advice':
    'It is for you to call. If it calls you and asks for an OTP or a password, hang up and call back yourself.',
  'scanner.phone.emergency.what': 'This is a Vietnamese emergency or support number.',
  'scanner.phone.emergency.advice':
    '113 police, 114 fire, 115 ambulance, 112 rescue, 111 child protection. They are for you to call; they never call to ask for money.',
  'scanner.phone.report.what': 'This number takes reports of spam and scam calls and messages.',
  'scanner.phone.report.advice': 'You can report a scam number here.',
  'scanner.phone.unknown.what': 'This does not look like a usual Vietnamese phone number.',
  'scanner.phone.unknown.advice':
    'A digit may be missing or extra. If it called you exactly like this, do not call back.',
  'scanner.phone.card.what': 'This looks like the number of a bank card.',
  'scanner.phone.card.advice':
    'Do not send the card number, its expiry date or the three digits on the back to anyone. If you did, have the bank lock the card now.',
  'scanner.phone.account.what': 'This looks like a bank account or an ID number.',
  'scanner.phone.account.advice':
    'LinkSentry cannot tell whose it is. Before you send money, read the account name that your banking app shows. If it is your own ID number, do not send it to strangers.',
  'scanner.phone.code.what': 'This looks like an OTP code.',
  'scanner.phone.code.advice':
    'Do not read out or send the code to anyone, even someone who claims to be your bank or the police. A code that arrives without your asking means that someone is trying to get into your account.',
  'scanner.phone.privateNote': 'LinkSentry reads the digits on your device and sends them nowhere.',
  'scanner.phone.selected': 'The digits you selected',
  'scanner.phone.inMessage': 'Phone numbers in this message',
  'scanner.phone.search': 'Search Google for this number',
  'scanner.phone.note':
    'LinkSentry only reads the digits. It does not know who uses the number and sends it nowhere. The button opens Google with it. To report a scam number in Vietnam, call 156.',
  'nav.quiz': 'Quiz',
  'nav.official': 'Real sites',
  'home.officialTitle': 'Which site is the real one?',
  'home.officialDescription':
    'The official domains of banks, agencies, shops and social networks that scams imitate.',
  'official.title': 'Official domains',
  'official.intro':
    'To open the site of a bank or an agency, take its domain from here and type it yourself. Do not tap the link in a message.',
  'official.search': 'Search by name',
  'official.placeholder': 'For example Vietcombank, VNeID, Shopee',
  'official.count': '{count} names that scams often borrow, in groups.',
  'official.found': 'Found {count}.',
  'official.none':
    'This name is not in the list yet. That says nothing about a link; you can still check the link.',
  'official.isLink': 'This is a link. This box only searches by name.',
  'official.toScanner': 'Open the link scanner',
  'official.group.gov': 'Vietnamese agencies and power supply',
  'official.group.bank': 'Banks',
  'official.group.pay': 'Wallets, loans, brokers and road tolls',
  'official.group.shop': 'Shopping, delivery and travel',
  'official.group.online': 'Social networks, games and telecoms',
  'official.group.crypto': 'Cryptocurrency',
  'official.also': 'Also theirs:',
  'official.government': 'Sites of Vietnamese government agencies usually end in .gov.vn.',
  'official.copy': 'Copy',
  'official.copyAria': 'Copy {domain}',
  'official.copied': 'Copied',
  'official.copyFailed': 'Could not copy',
  'official.note':
    "LinkSentry's maker checked this list by hand against each site, so it can be incomplete or out of date. The right domain does not mean that everything on it can be trusted.",
  'official.mentioned.title': 'Want to ask whoever it names?',
  'official.mentioned.advice':
    'A name in a message does not mean they sent it. Use the address or number here, not the ones in the message.',
  'official.hint': 'Looking for this name? Type its official domain yourself:',
  'official.all': 'See all official domains',
  'recent.heading': 'Checked on this device ({count})',
  'recent.note':
    'Only the domain, never the whole link, the score and the date are kept, and only on this device.',
  'recent.clear': 'Clear the list',
  'nav.methodology': 'Methodology',
  'nav.license': 'License',
  'nav.admin': 'Admin',
  'nav.main': 'Main navigation',
  'nav.more': 'More pages',
  'nav.homeAria': 'LinkSentry home',
  'nav.installationStatus': 'Installation status: {state}',

  'footer.description':
    'LinkSentry only reads the text of a link and never opens it. A low score does not mean that a link is safe.',

  'app.title': 'LinkSentry: what looks wrong with this link?',
  'app.skipToContent': 'Skip to main content',

  'home.title': 'Pause before the click.',
  'home.description':
    'Paste a link or a whole message to see what looks wrong, why, and what to do next. LinkSentry never opens the link.',
  'home.boundaryHeading': 'How does LinkSentry check a link?',
  'home.boundary.1.title': 'It never opens the link',
  'home.boundary.1.body':
    'No page load, no domain lookup, no redirects. The sender cannot tell that you checked.',
  'home.boundary.2.title': 'Every point has a reason',
  'home.boundary.2.body':
    'Each signal is a fixed rule with its own points and explanation. AI never sets the score.',
  'home.boundary.3.title': 'It never promises a safe link',
  'home.boundary.3.body':
    'A low score only means that no clear sign was found. Still ask who sent it, and why.',
  'home.methodologyLink': 'See how the score works',
  'home.quizTitle': 'Real link or fake link?',
  'home.quizDescription':
    'Tell real links from fake ones, or spot the messages to stop at. Ten questions, two minutes, each one explained.',
  'home.installTitle': 'No need to copy links',
  'home.installDescription':
    'Install LinkSentry. When a strange message arrives, share it or a screenshot of it and choose LinkSentry.',
  'home.iphoneTitle': 'Keep it on your iPhone',
  'home.iphoneDescription':
    'Tap the Share button in Safari, then “Add to Home Screen”. The help pages will then open without a network too.',
  'home.installButton': 'Install LinkSentry',
  'help.title': 'I clicked. What now?',
  'help.intro':
    'Anyone can be fooled, and every minute counts. Find what happened to you and work down the list. If money or a bank account is involved, call your bank first and read on afterwards.',
  'help.choose': 'What happened?',
  'help.opened.title': 'I opened the link but typed nothing',
  'help.opened.1':
    'Close the page. Do not press “Allow” or “Install”, and do not call a phone number shown on it.',
  'help.opened.2': 'If a file downloaded by itself, do not open it. Delete it.',
  'help.opened.3':
    'Update your phone and browser. For the next few days, be more careful with unknown calls and messages: the sender may now know that your number is in use.',
  'help.typed.title': 'I typed a password, an OTP or a card number',
  'help.typed.1':
    'Call your bank now and ask it to lock your card and online banking. Use the number on the back of the card or in the official app.',
  'help.typed.2':
    'Open the official app or website yourself and change the password. Change it everywhere else you used the same one.',
  'help.typed.3': 'Sign out of other devices if the app offers that, and turn on two-factor authentication.',
  'help.typed.4':
    'Go through your recent transactions. If one is not yours, tell the bank, then follow “I sent money”.',
  'help.sim.title': 'I dialled *21* or sent the text that changes the SIM',
  'help.sim.1': 'If you dialled *21*, dial ##21# and press call to stop your calls from being forwarded.',
  'help.sim.2':
    'If you sent the text that changes the SIM, or your phone suddenly has no signal, use another phone to ask your carrier to lock the SIM now.',
  'help.sim.3':
    'Call your bank and ask it to lock your online banking, because your OTPs may be going to someone else.',
  'help.sim.4':
    'Take your ID card to a shop of your carrier to get the number back. Then change your email, bank and social media passwords.',
  'help.account.title': 'I lost my Zalo, Facebook or email account',
  'help.account.1':
    'Call family and friends now: nobody should send money if your account asks them for a loan.',
  'help.account.2':
    'If you can still get in, open the list of signed-in devices in the settings, sign out every device you do not know, then change the password.',
  'help.account.3':
    'If you cannot get in, use “Forgot password” in the official app. Do not give the code you receive to anyone.',
  'help.account.4': 'Change the password everywhere else you used the same one, starting with your email.',
  'help.account.5': 'Do not pay a stranger online to “recover the account”. Many of them are scammers too.',
  'help.identity.title': 'I sent a picture of my ID card or my face',
  'help.identity.1': 'Send nothing more, above all no video of your face, no signature and no OTP.',
  'help.identity.2':
    'Tell your bank that your ID has leaked, and ask whether an account or a loan was just opened in your name.',
  'help.identity.3':
    'Look up the phone numbers registered in your name in the VNeID app. If you do not know one, report it at a shop of that carrier.',
  'help.identity.4':
    'If someone demands a debt you never took on, do not pay. Keep the messages and the calling numbers, and report it to the police.',
  'help.paid.title': 'I sent money',
  'help.paid.1': 'Stop. Send nothing more, even if they say a fee is needed to get the money back.',
  'help.paid.2':
    'Call your bank now, say that you were scammed, and ask it to contact the receiving bank to hold the money. The sooner you call, the better the chance, though nothing is certain.',
  'help.paid.3':
    'Keep the evidence: receipts, the receiving account, phone numbers, messages, screenshots. Delete nothing yet.',
  'help.paid.4': 'Report it at the nearest police station. You can print a letter for them below.',
  'help.paid.5':
    'Be careful with anyone who promises to recover your money and asks for a fee first. It is a common trick on people who have just lost money.',
  'lossReport.title': 'Prepare what to tell your bank and the police',
  'lossReport.intro':
    'Fill in what you know and leave the rest empty. If you have not called your bank yet, call first and do not wait to finish this.',
  'lossReport.when': 'Time of transfer',
  'lossReport.when.example': 'For example: 2:30 pm today',
  'lossReport.amount': 'Amount',
  'lossReport.amount.example': 'For example: 5,000,000 VND in 2 transfers',
  'lossReport.from': 'Sent from',
  'lossReport.from.example': 'Your bank',
  'lossReport.to': 'Sent to',
  'lossReport.to.example': 'Bank, account number, name of the receiver',
  'lossReport.contact': 'They reached me through',
  'lossReport.contact.example': 'Phone number, Zalo, Facebook, web address',
  'lossReport.story': 'What happened',
  'lossReport.story.example': 'Who they said they were and what they asked for',
  'lossReport.opening': 'I think I was scammed into sending money.',
  'lossReport.request': 'Please contact the receiving bank and ask them to hold the money.',
  'lossReport.preview': 'Text to read out or send',
  'lossReport.copy': 'Copy the text',
  'lossReport.print': 'Print a letter for the police',
  'lossReport.print.note':
    'The letter is in Vietnamese. Your name, ID number and address are left blank to fill in by hand. It is only a suggestion: the police may give you their own form.',
  'lossReport.copied': 'Copied.',
  'lossReport.failed': 'Could not copy. Select the text above and copy it.',
  'lossReport.private':
    'What you type stays on this page: it is not sent or saved, and is gone when you leave. Do not write a password, a PIN or an OTP. Neither your bank nor the police need them.',
  'help.installed.title': 'I installed an app or gave remote access',
  'help.installed.1':
    'Turn on airplane mode and turn off Wi-Fi now, so that nobody can control the phone from afar.',
  'help.installed.2': 'Use another phone to call your bank and ask it to lock your online banking and cards.',
  'help.installed.3': 'Change your email, bank and social media passwords on another device.',
  'help.installed.4': 'Do not open your banking app on that phone until this is sorted out.',
  'help.installed.5':
    'If you lost money, ask the police before you remove the app or reset the phone, because it may still hold traces. If you lost nothing, remove the app. If it cannot be removed, reset the phone to factory settings.',
  'help.contactTitle': 'Whom to call',
  'help.contact.bank':
    'Your bank: the number on the back of your card, in its app or on its official website. Never one from the message, and be careful with numbers found through a search.',
  'help.contact.police': 'The police: the nearest station, or 113 in an emergency in Vietnam.',
  'help.contact.156': '156 (Vietnam): to report a scam call or message.',
  'help.note':
    'This is general advice. If your bank or the police tell you something else, follow them. LinkSentry only reads links: it cannot see your accounts or your phone, and it cannot get money back.',
  'hotline.title': 'Call your bank',
  'hotline.choose': 'Bank or wallet',
  'hotline.none': 'Choose one',
  'hotline.call': 'Call {number}',
  'hotline.label': 'Hotline:',
  'hotline.note':
    'Each hotline comes from the organisation’s own site, last looked up in December 2026. If your card or its app shows another number, call that one.',
  'hotline.owner':
    '{owner} publishes this number for you to call. If it calls you, it may not be {owner}, because the number on the screen can be faked: hang up, dial it yourself, and never read out an OTP or a password.',
  'help.link': 'Already clicked or typed something? See what to do now',
  'home.helpTitle': 'Already clicked?',
  'home.helpDescription':
    'What to do at once after typing a password, sending money, losing an account or installing an unknown app.',
  'quiz.title': 'Real link or fake link?',
  'quiz.intro':
    'A message says who a link belongs to. Is that true? Only the registered domain tells: read the link from the right end of its name, just before the first single slash.',
  'quiz.progress': 'Question {number} of {total} · {score} right',
  'quiz.question': 'The message says that this link belongs to {name}.',
  'quiz.real': 'Real',
  'quiz.fake': 'Fake',
  'quiz.right': 'Right.',
  'quiz.wrong': 'Not quite.',
  'quiz.isReal': 'This is an address of {name}.',
  'quiz.isFake': 'This address does not belong to {name}.',
  'quiz.registered': 'Registered domain:',
  'quiz.next': 'Next question',
  'quiz.finish': 'See my score',
  'quiz.score': 'You got {score} of {total} right',
  'quiz.allRight': 'All of them. Send the quiz to someone close to you.',
  'quiz.lookAgain': 'Look at these once more. The registered domain is marked.',
  'quiz.again': 'Play again',
  'quiz.challengeButton': 'Challenge the family',
  'quiz.challenge': 'I got {score} of {total} right at spotting scams. See how many you get:',
  'quiz.toScanner': 'Scan a link',
  'quiz.note':
    'The fake links are made up for this quiz. A genuine address can still be copied into a scam message, so when a message rushes you, open the app or type the address yourself.',
  'quiz.choose': 'Choose a game',
  'quiz.chooseLinks': 'Guess the link',
  'quiz.chooseMessages': 'Guess the message',
  'quiz.messages.title': 'Should you stop here?',
  'quiz.messages.intro': 'Look at what each message wants from you: money, a code, a login or an app.',
  'quiz.messages.question': 'You receive this message:',
  'quiz.messages.stop': 'Stop here',
  'quiz.messages.everyday': 'Everyday message',
  'quiz.messages.isScam': 'This one follows a common scam.',
  'quiz.messages.isEveryday': 'This one asks for nothing suspicious.',
  'quiz.messages.story': 'Read about this scam: {title}',
  'quiz.messages.lookAgain': 'Look at these once more.',
  'quiz.messages.note':
    'All messages here are made up. In real life an ordinary message can still be the first step of a scam, so stop as soon as someone starts asking for money or a code.',
  'quiz.why.powerBill':
    'The link starts with evn.com.vn, but the real domain at the end is tra-cuu-tien-dien-no.top. Anyone can choose the part in front.',
  'quiz.why.police': 'Only Vietnamese state bodies get a .gov.vn address, and this one is the site of VNeID.',
  'quiz.why.cheapFlight':
    'The airline name sits inside a long domain that also says “cheap tickets”. The site of Vietjet is vietjetair.com.',
  'quiz.why.flight':
    'bambooairways.com is the site of the airline. A .com domain can be the real one of a Vietnamese company.',
  'quiz.why.subdomain':
    '“vietcombank.com.vn.” in front is only a subdomain. Whoever owns xac-minh-tai-khoan.top can put any name there.',
  'quiz.why.www':
    'The name ends in bidv.com.vn, the domain the bank publishes. “www.” in front is a subdomain of the bank itself.',
  'quiz.why.fakeVn':
    'It looks like “techcombank.vn” followed by something, but there is a hyphen after “vn”, not a slash. The name ends in vn-bao-mat.vip, which anyone could register.',
  'quiz.why.shortName':
    'Short does not mean fake. csgt.vn is the site of the Traffic Police Department. A long name with words such as “tra-cuu-phat-nguoi” would deserve more doubt.',
  'quiz.why.fakeGov':
    'State sites end in “.gov.vn”, with a dot. Here it is “gov-vn” with a hyphen, and the real ending is .site.',
  'quiz.why.realGov':
    'Only state bodies can register a name under .gov.vn, so the dot before “gov.vn” is what to look for.',
  'quiz.why.at':
    'A browser ignores everything before “@”. The link goes to qua-tang-tri-an.xyz, not to shopee.vn.',
  'quiz.why.oddEnding':
    'The ending need not be .vn or .com. zalo.me is the domain Zalo uses for its own links. What counts is who owns the whole name.',
  'quiz.why.path':
    '“momo.vn” comes after the slash, so it is only the name of a page. The owner of ho-tro-khach-hang-247.site can call a page anything.',
  'quiz.why.letters':
    'Read letter by letter: “r” and “n” side by side look like “m”. This says vietcornbank, not vietcombank.',
  'quiz.why.intBanking':
    'An organisation can own more than one domain. isacombank.com.vn is the online banking address Sacombank publishes.',
  'quiz.why.freePage':
    'pages.dev lets anyone create a free page and choose the name in front. State sites end in “.gov.vn”.',
  'quiz.why.shortLink':
    'It looks misspelled, yet shope.ee is the domain Shopee uses for short links. When unsure, open the Shopee app and look there.',
  'quiz.why.googlePage':
    'The link does belong to Google, but anyone can create a page on sites.google.com. The “bidv” after the slash was chosen by whoever made the page.',
  'quiz.why.topUp':
    'The name (“top up”) sounds too general to be true, yet napthe.vn is Garena’s own top-up site. A feeling is not enough: go there from the official page of the game.',
  'quiz.why.hyphenVn':
    '“com-vn” has a hyphen; it is not “.com.vn”. The real ending is .online, and “agribank” is only a subdomain.',
  'quiz.why.abbreviation':
    'tpb.vn is the domain TPBank publishes. Banks use abbreviations too, so compare with the one on your card or in the app.',
  'quiz.why.longFront':
    'The front is long so that a phone cuts off the end. The end names the owner of the link: giao-hang-lai-24h.icu.',
  'quiz.why.hyphenReal': 'A hyphen alone does not make a link fake. ncb-bank.vn is the domain NCB publishes.',
  'quiz.why.foreignLetters':
    '“xn--” says that the name holds unusual letters. Here a Russian “р” stands in for the “p” of “shopee”.',
  'quiz.why.post': 'vnpost.vn is the domain of Vietnam Post, and nothing but a slash follows “.vn”.',
  'quiz.why.redirect':
    '“tiki.vn” is only text after the question mark. The page that opens first is uu-dai-cuoi-nam-cua-ban.shop.',
  'quiz.why.power': 'The name ends in evn.com.vn, the domain of Vietnam Electricity.',
  'quiz.why.oneLetter': 'The end is misspelled: “xamh”, not “xanh”. Impostors count on you reading fast.',
  'quiz.why.airline':
    'A Vietnamese company need not use .vn. vietnamairlines.com is the domain the airline publishes; fakes often add or drop one letter.',
  'quiz.why.realVnEnding':
    'A .vn ending guarantees nothing: ordinary people can register one. Only “.gov.vn” is reserved for state bodies.',
  'quiz.why.bankCard':
    'The name does not say “seabank”, yet seanet.vn is SeABank’s online banking site. So start from the bank’s main site instead of judging by the name.',
  'quiz.why.appFile':
    'This link downloads an .apk file straight to the phone. Install the apps of state agencies from the App Store or Google Play.',
  'quiz.why.wallet':
    'viettelmoney.vn belongs to Viettel. The word “money” does not make a link suspicious by itself.',
  'quiz.why.brandInName':
    'Here the bank’s name is part of the registered domain, yet that proves nothing: anyone can register a new name with “vietinbank” in it. The bank’s own domain is vietinbank.vn.',

  'scanner.formTitle': 'Check a link',
  'scanner.label': 'Link, message or phone number',
  'scanner.hint':
    'One link or several, a whole message, a phone number, or the address an e-mail came from. Only links and domains are sent.',
  'scanner.placeholder': 'Paste it here',
  'scanner.submit': 'Check',
  'scanner.unwrapped':
    'Facebook, Google or another site had wrapped this link. LinkSentry checks the real address inside it.',
  'scanner.paste': 'Paste and check',
  'scanner.paste.empty': 'No text has been copied yet. Copy the link or the message, then tap again.',
  'scanner.paste.blocked':
    'The browser did not allow reading what you copied. Press and hold the field above, then choose “Paste”.',
  'scanner.analyzing': 'Analyzing…',
  'scanner.queued': 'Your link will be scanned as soon as the server is ready.',
  'scanner.cancel': 'Cancel',
  'scanner.unclear.title': 'No familiar sign found',
  'scanner.unclear.intro':
    'This message has no link to score. Many scams look just as ordinary, so ask yourself:',
  'scanner.unclear.ask.what': 'Do they want money, an OTP, a password or pictures of your papers?',
  'scanner.unclear.ask.advice': 'If so, stop first.',
  'scanner.unclear.claim.what': 'Do they claim to be someone you know, a bank or an office?',
  'scanner.unclear.claim.advice': 'Call back on a number you already had, not the one in the message.',
  'scanner.unclear.hurry.what': 'Do they hurry you, threaten you or tell you to keep it secret?',
  'scanner.unclear.hurry.advice': 'Tell someone you trust right away.',
  'scanner.unclear.scams': 'See common scams',
  'scanner.unclear.private': 'LinkSentry reads the message on your device and sends it nowhere.',
  'scanner.noLink':
    'No link found. Paste a link such as https://example.com, a whole message that contains one, a phone number, or an e-mail address.',
  'scanner.sender.scanned':
    'LinkSentry sends and scores only the part after the @ of the sender’s address. Senders can be faked too, so the right domain does not prove that the mail is genuine.',
  'scanner.sender.free.what': '{domain} is a free mail service, where anyone can open an address.',
  'scanner.sender.free.advice':
    'If the sender claims to be a bank, an authority or a large company, be very suspicious: they use a domain of their own. Do not tap links or reply; call the number on the official site.',
  'scanner.sender.free.note':
    'Read on your device and never sent. LinkSentry cannot tell who uses this address.',
  'scanner.transfer.title': 'This code sends money to',
  'scanner.transfer.bank': 'Bank or wallet',
  'scanner.transfer.account': 'Account number',
  'scanner.transfer.card': 'Card number',
  'scanner.transfer.amount': 'Amount',
  'scanner.transfer.anyAmount': 'You type it',
  'scanner.transfer.note': 'Message',
  'scanner.transfer.compare':
    'In your banking app, compare the account number and the recipient’s name with the person you mean to pay. Stop if they differ.',
  'scanner.transfer.receive':
    'You never scan a code to receive money. Be suspicious of anyone who says you must, for a payment or a refund.',
  'scanner.transfer.sticker':
    'In a shop, a code may be a sticker over the real one. Ask for the recipient’s name before you pay.',
  'scanner.transfer.private':
    'The code is read on your device and never sent. LinkSentry cannot tell who owns the account.',
  'scanner.message.noLink':
    'This message has no link to score, but some things in it need a closer look below.',
  'scanner.message.oneLink':
    'This link comes from your message. Only the link is sent; the rest never leaves your device. If the message has another link, paste that one separately.',
  'scanner.message.manyLinks':
    'Your message has {count} links. A scam message can put a genuine link next to a fake one, so scan them all. Only these links are sent; the rest never leaves your device.',
  'scanner.signs.story': 'Read about this scam',
  'scanner.signs.storyNamed': 'Read about this scam: {sign}',
  'scanner.signs.heading': 'Look closely at this',
  'scanner.signs.note':
    'Genuine messages do some of these things too, and a scam may do none of them. LinkSentry looks for them on your device and sends the message nowhere.',
  'scanner.signs.nameBeforeHost.what': 'The link has a name before “@” to look like another site.',
  'scanner.signs.nameBeforeHost.advice':
    'That name is not where the link leads. LinkSentry left it out and checks only the real address after it.',
  'scanner.signs.secret.what': 'It asks for an OTP, a password or a card number.',
  'scanner.signs.secret.advice': 'Banks do not ask for these by message or phone.',
  'scanner.signs.forward.what':
    'It has you dial or text a code that moves your calls or your number to another phone.',
  'scanner.signs.forward.advice':
    'The other side would then get your OTPs too. Do not do it. If you dialled *21*, dial ##21# and press call to turn it off. If you sent the text that changes the SIM, call your carrier and your bank at once.',
  'scanner.signs.scan.what': 'It asks you to scan a QR code to get, see or confirm something.',
  'scanner.signs.scan.advice':
    'Scanned with Zalo, Telegram or WhatsApp, such a code can open your account on their computer. Do not scan it with those apps. Choose the picture of the code here to see what it does.',
  'scanner.signs.papers.what':
    'It asks for a picture of your papers, face or savings book, or the QR code in VNeID.',
  'scanner.signs.papers.advice':
    'Others can use them to borrow money or open an account in your name. Hand them in only in person or in the official app.',
  'scanner.signs.blackmail.what': 'It threatens to share private photos or videos.',
  'scanner.signs.blackmail.advice':
    'Do not pay, because they will ask again. Keep the messages and tell the police.',
  'scanner.signs.login.what': 'It tells you to sign in, verify, update or cancel something through a link.',
  'scanner.signs.login.advice': 'Open the official app yourself instead of using the link.',
  'scanner.signs.bait.what': 'It stirs your curiosity to get a click, as in “is this you in the video?”.',
  'scanner.signs.bait.advice':
    'Do not tap it. Call the sender and ask, because their account may have been taken over.',
  'scanner.signs.app.what': 'It asks you to install an app, open a file or share your screen.',
  'scanner.signs.app.advice':
    'Install apps only from the App Store or Google Play, and never show a stranger your screen.',
  'scanner.signs.pay.what': 'It asks for a transfer, a deposit or a fee.',
  'scanner.signs.pay.advice': 'Call back on a number you already knew.',
  'scanner.signs.receipt.what': 'The sender says money was sent but is late, or wants an overpayment back.',
  'scanner.signs.receipt.advice':
    'A picture of a transfer is easy to fake. Send goods or money back only once your own banking app shows the money.',
  'scanner.signs.hide.what': 'It tells you to keep this from your family or your bank.',
  'scanner.signs.hide.advice': 'Ask someone you trust right away.',
  'scanner.signs.relative.what': 'It claims to be someone you know with a new number or an emergency.',
  'scanner.signs.relative.advice': 'Call their old number, or ask another relative.',
  'scanner.signs.official.what': 'The sender claims to be police, an official or an employee.',
  'scanner.signs.official.advice': 'Look up the number of that office yourself and call it.',
  'scanner.signs.threat.what': 'It threatens a locked account, a cut service, a charge, a fine or an arrest.',
  'scanner.signs.threat.advice': 'Ask that organisation through its official channel.',
  'scanner.signs.easyMoney.what':
    'It promises too much: easy money, sure profit, a quick loan or a complete cure.',
  'scanner.signs.easyMoney.advice': 'Never pay first for a promise like that.',
  'scanner.signs.prize.what': 'It says you have a prize, a gift or a refund.',
  'scanner.signs.prize.advice': 'Check in the official app or website yourself.',
  'scanner.signs.moveChat.what': 'It wants you to move to Zalo, Telegram or a private group.',
  'scanner.signs.moveChat.advice': 'A stranger there is very hard to verify.',
  'scanner.signs.stranger.what': 'A stranger wants to get to know you, perhaps after a wrong number.',
  'scanner.signs.stranger.advice': 'Do not send money or invest on the word of someone you have never met.',
  'scanner.signs.hurry.what': 'It rushes you.',
  'scanner.signs.hurry.advice': 'Stop for a few minutes and check first.',
  'scanner.qr.label': 'Have a picture or a QR code?',
  'scanner.qr.camera': 'Use the camera',
  'scanner.qr.stopCamera': 'Turn off the camera',
  'scanner.qr.image': 'Choose an image',
  'scanner.qr.paste': 'or paste a screenshot (Ctrl+V)',
  'scanner.qr.videoLabel': 'Camera view',
  'scanner.qr.aim': 'Point the camera at the QR code. The picture is read on your device and never sent.',
  'scanner.qr.reading': 'Reading the picture…',
  'scanner.qr.link':
    'This link was read from the QR code. Only the link is sent; the picture never leaves your device. If someone tells you to scan this code with Zalo or another app, do not: it may sign in to your account.',
  'scanner.qr.transfer':
    'This is a bank transfer or payment code (such as VietQR), not a link, so LinkSentry does not scan it. Before you pay, check the recipient name in your banking app.',
  'scanner.qrAction.login.what': 'This is a code to sign in to an account.',
  'scanner.qrAction.login.advice':
    'Scanning it with Telegram or WhatsApp opens your account on the device that shows the code. If that is not your own device, do not scan it, even to claim a gift, to vote or to help someone.',
  'scanner.qrAction.secret.what': 'This code holds the key that makes two-step codes.',
  'scanner.qrAction.secret.advice':
    'Anyone with this picture can make the codes of that account. Only scan it while you are turning on two-step sign-in yourself, and send the picture to nobody.',
  'scanner.qrAction.app.what': 'This code opens an app on the phone.',
  'scanner.qrAction.app.advice':
    'LinkSentry cannot read what the app would do. Some codes sign your account in on another person’s device, so do not scan one because a stranger asks.',
  'scanner.qrAction.contact.what': 'This code saves a contact.',
  'scanner.qrAction.contact.advice':
    'Whoever made the code chose the name in it, so it does not prove who they are.',
  'scanner.qrAction.mail.what': 'This code prepares an email.',
  'scanner.qrAction.mail.advice': 'Read the recipient and the text before you send it.',
  'scanner.qrAction.map.what': 'This code opens a place on the map.',
  'scanner.qrAction.map.advice': 'It holds no web link.',
  'scanner.qrAction.call.what': 'This code calls {number}.',
  'scanner.qrAction.call.advice': 'No call was made. Only call if you recognize the number.',
  'scanner.qrAction.sms.what': 'This code prepares a text message to {number}.',
  'scanner.qrAction.sms.advice':
    'A text to a short number such as 6xxx, 8xxx or 9xxx can cost money or sign you up for a service. Read it before you send it.',
  'scanner.qrAction.wifi.what': 'This code joins the Wi-Fi network “{name}”.',
  'scanner.qrAction.wifi.advice':
    'On a network you do not know, type no password or OTP into a page that opens by itself.',
  'scanner.qrAction.text.what': 'This code holds only text, and no web link.',
  'scanner.qrAction.text.advice':
    'If someone tells you to scan it with Zalo or another app, do not: it may sign in to your account.',
  'scanner.qrAction.private': 'The code was read on your device and sent nowhere.',
  'scanner.qr.error.load': 'The picture reader could not be loaded. Check your connection and try again.',
  'scanner.qr.error.denied':
    'The browser was not allowed to use the camera. Allow it in the browser settings, or choose an image of the code.',
  'scanner.qr.error.noCamera': 'No camera was found on this device. Choose an image of the code instead.',
  'scanner.qr.error.camera':
    'The camera could not be used. Another app may be using it. Try again, or choose an image of the code.',
  'scanner.qr.error.badImage': 'This image could not be opened. Try another one, such as a screenshot.',
  'scanner.qr.error.noCode':
    'No QR code or words could be read in this picture. Choose a clearer one, such as a screenshot.',
  'scanner.shared.receiving': 'Receiving what you shared…',
  'scanner.shared.missing': 'Nothing came through from what you shared. Paste it below instead.',
  'scanner.analyzedLink': 'Checked link (private parts hidden)',
  'scanner.details': 'Details of the link',
  'scanner.scoreOutOf': '/100',
  'scanner.resultNoteLook':
    'This score reads only the text of the link. What stands out is listed right below and is not part of the score.',
  'scanner.resultNote':
    'This score comes only from the text of the link. A low score does not mean that the link is safe.',
  'scanner.savedResultLink': 'Open your private result',
  'scanner.savedResultDescription': 'Only this license’s installations can view this saved result.',
  'scanner.trialResult': 'The server does not keep this scan.',
  'scanner.trialResultLink': 'See the license types',
  'scanner.moreFindings': 'See {count} more sign(s)',
  'scanner.findingsHeading': 'Findings',
  'scanner.mistake.link': 'Is this result wrong?',
  'scanner.mistake.note':
    'Report it on GitHub: you need an account, and everyone can read it. Only the score and the rule names are filled in, never the link.',
  'pay.title': 'About to send money?',
  'pay.intro':
    'Money that was sent is very hard to get back. Take a minute for the eight lines below. What you tick stays on this page and is sent nowhere.',
  'pay.question': 'Which of these are true right now?',
  'pay.todo': 'What to do:',
  'pay.more': 'Read more',
  'pay.moreNamed': 'Read more: {text}',
  'pay.none': 'You ticked nothing yet',
  'pay.noneBody':
    'Even if none is true, that does not say who gets the money. If you still send it, do these three things:',
  'pay.some': 'Ask again before you pay. Lines ticked: {count}',
  'pay.someBody':
    'Do not send anything until you have called and checked yourself. After that, if you still pay:',
  'pay.rule.1':
    'Read out the account name that your banking app shows, and compare it with who you mean to pay.',
  'pay.rule.2':
    'Look at the amount and the message again. To receive money you never scan a code, type an OTP or pay first.',
  'pay.rule.3': 'Keep the messages, the phone number and the receipt until you have what you paid for.',
  'pay.already': 'Already sent it and something feels wrong? See what to do now',
  'pay.link': 'About to send money? Ask yourself these eight things first',
  'call.title': 'A stranger on the phone?',
  'call.intro': 'You may hang up at any time. A genuine caller will not mind that you call back to check.',
  'call.sayTitle': 'Say this, then hang up',
  'call.say': '“I am busy. I will call back myself.”',
  'call.rule.1':
    'Do not read out an OTP, a password or a card number, even if they know your name and address.',
  'call.rule.2': 'Do not install an app, tap a link or share your screen because a caller says so.',
  'call.rule.3': 'Do not send money while you are still on the phone.',
  'call.question': 'Who do they claim to be?',
  'call.check': 'Check it yourself:',
  'call.afterTitle': 'After you hang up',
  'call.after':
    'Tell someone in your family. To report the number, call 156 in Vietnam. The number on your screen can be faked, so do not call it back to check.',
  'call.already': 'Already read out a code, installed an app or sent money? See what to do now',
  'call.link': 'Is this number calling you? See what to say',
  'nav.call': 'A stranger calling?',
  'home.callDescription':
    'One sentence to say before you hang up, and how to check whoever they claim to be.',
  'nav.pay': 'Before you pay',
  'home.payDescription': 'Eight things to ask yourself in a minute, with what to do about each that is true.',
  'prepare.title': 'Get ready before a scam comes',
  'prepare.intro':
    'Ten things to set up on your phone, a few minutes each. Take your time: the ticks are kept only on this device and sent nowhere.',
  'prepare.progress': 'Done: {count} of {total}',
  'prepare.bank': 'Bank',
  'prepare.phone': 'Phone',
  'prepare.accounts': 'Accounts',
  'prepare.family': 'Family',
  'prepare.note':
    'The names in the settings differ between phones and versions. Even with everything done, stop and check when someone rushes you to send money or read out a code.',
  'family.title': 'Save somebody to call and ask',
  'family.intro':
    'When a result looks suspicious or you are about to send money, LinkSentry shows a button that calls this person. The name and number stay on this device and are never sent.',
  'family.name': 'Name, such as “My daughter”',
  'family.number': 'Phone number',
  'family.save': 'Save',
  'family.remove': 'Remove this number',
  'family.saved': 'Saved on this device.',
  'family.removed': 'Removed.',
  'family.problem.name': 'Write a name, so that you know who this is.',
  'family.problem.number':
    'This number does not look right. Enter a mobile number, or a landline with its area code.',
  'family.ask': 'Not sure? Call somebody you trust first. Scammers often say to tell nobody.',
  'family.send': 'Ask family by message',
  'family.sendNote': 'Only the points to look at are sent, not the message or its links.',
  'family.copied': 'Question copied. Paste it into a message.',
  'family.failed': 'Could not copy the question.',
  'family.message.start':
    'I got a strange message. Can you tell me if I should trust it? LinkSentry saw this in it:',
  'family.message.story': 'About a scam like this: {url}',
  'family.message.end':
    'Genuine messages sometimes have these points too, so I am asking before I do anything.',
  'family.call': 'Call {name}',
  'family.offer': 'Save the number of somebody to ask when you are not sure',
  'prepare.link': 'Set up a few things that make scams harder',
  'nav.prepare': 'Be ready',
  'home.prepareDescription':
    'Ten things to do on your phone in advance, from the transfer limit to Zalo and unknown apps.',
  'tips.intro':
    'One page in large print to keep next to the phone of your parents or grandparents. At the end is room for the numbers of their bank and family.',
  'tips.print': 'Print this page',
  'tips.title': 'Six things to remember when a stranger calls or writes',
  'tips.link': 'Print one page in large text for older people',
  'scanner.engineVersion': 'Rule set {version}',
  'scanner.analyzedAt': 'Analyzed {date}',
  'scanner.limitBody':
    'LinkSentry does not open the link, so it does not know what the page holds or where it leads.',
  'scanner.batch.label': 'Links in what you pasted',
  'scanner.batch.limit': 'Up to {limit} links go in one check. The rest are ticked for you afterwards.',
  'scanner.batch.start': 'Check {count} link(s)',
  'scanner.batch.starting': 'Checking links…',
  'scanner.batch.resultsSummary': 'Checked {completed} of {total} links.',
  'scanner.batch.reasons': 'See the signs ({count})',
  'scanner.batch.notSaved': 'The server does not keep these results.',
  'scanner.batch.stopped':
    'Batch processing stopped at a service limit or error. Completed results are still available.',
  'scanner.batch.status.invalid': 'Invalid',
  'scanner.batch.status.scanning': 'Scanning',
  'scanner.batch.status.complete': 'Complete',
  'scanner.batch.status.failed': 'Failed',
  'scanner.batch.status.skipped': 'Skipped',
  'scanner.batch.export': 'Download CSV',
  'scanner.batch.csv.input': 'Redacted input',
  'scanner.batch.csv.riskLevel': 'Risk level',
  'scanner.batch.csv.score': 'Score',
  'scanner.batch.csv.findings': 'Findings',
  'scanner.batch.csv.analyzedAt': 'Analyzed at',

  'domain.owner':
    'The part in bold is the registered domain, which tells who really owns the link. Its owner can write anything in front of it.',
  'domain.readable': 'This name reads as:',
  'domain.readable.note':
    'The marked letters have accents or come from another alphabet, so they can look like ordinary ones.',
  'domain.registered': 'Registered domain',
  'domain.scheme': 'Scheme',
  'domain.port': 'Port',
  'domain.path': 'Path',
  'domain.query': 'Query present',
  'domain.fragment': 'Fragment present',
  'domain.yes': 'Yes',
  'domain.no': 'No',
  'domain.unknown': 'No registered domain could be determined for this host.',

  'findings.empty': 'The current rules found no sign. This does not mean the link is safe.',
  'findings.evidence': 'Evidence',
  'findings.points': '+{points} points',
  'severity.INFO': 'Info',
  'severity.LOW': 'Low',
  'severity.MEDIUM': 'Medium',
  'severity.HIGH': 'High',

  'riskBadge.low': 'Low risk',
  'riskBadge.lowButLook': 'Low score, but look closely',
  'riskBadge.moderate': 'Moderate risk',
  'riskBadge.high': 'High risk',
  'riskBadge.critical': 'Critical risk',

  'nextSteps.heading': 'Recommended next steps',
  'nextSteps.action.low':
    'No clear sign was found. Still look at who sent the link, and open the official app or site yourself before entering information.',
  'nextSteps.action.lowButLook':
    'Do not let this low score settle it. Something here stands out, so ask the sender or the office through a number or a site that you find yourself.',
  'nextSteps.action.moderate':
    'Look closely at the registered domain. If you did not expect the link, open the official site yourself instead of using it.',
  'nextSteps.action.high':
    'Do not open this link, and do not enter a password or an OTP. Ask the organization through its official app, website or phone number.',
  'nextSteps.action.critical':
    'Do not open, sign in to, download from, or forward this link. If it names a bank or an agency, tell them through their official channel.',
  'nextSteps.copyButton': 'Copy safe summary',
  'nextSteps.copySuccess': 'Summary copied.',
  'nextSteps.copyFailure': 'Could not copy the summary. Your browser blocked clipboard access.',
  'nextSteps.shareImage': 'Share as an image',
  'nextSteps.saveImage': 'Save as an image',
  'nextSteps.imageSaved': 'Image saved to your downloads.',
  'nextSteps.imageFailure': 'Could not create the image. Copy the summary instead.',
  'nextSteps.disclaimer':
    'The summary and the image contain the risk level, score, registered domain, and finding titles. They never include the submitted link.',
  'nextSteps.summary.title': 'LinkSentry link analysis',
  'nextSteps.summary.riskLevelWord.low': 'Low',
  'nextSteps.summary.riskLevelWord.moderate': 'Moderate',
  'nextSteps.summary.riskLevelWord.high': 'High',
  'nextSteps.summary.riskLevelWord.critical': 'Critical',
  'nextSteps.summary.riskLevel': 'Risk level: {level} (score {score}/100)',
  'nextSteps.summary.registeredDomain': 'Registered domain: {domain}',
  'nextSteps.summary.domainUnknown': 'not determined',
  'nextSteps.summary.findingsNone': 'Findings: none detected',
  'nextSteps.summary.findingsHeading': 'Findings:',
  'nextSteps.summary.recommendedAction': 'Recommended action: {action}',
  'nextSteps.summary.safetyNote':
    'Note: LinkSentry only reads the text of a link. It cannot prove that a link is safe.',

  'resultImage.domain': 'The registered domain of this link',
  'resultImage.reasons': 'Main reasons',
  'resultImage.moreReasons': 'and {count} more',
  'resultImage.note':
    'This score comes only from the text of the link. It does not conclude that the link is safe or a scam.',
  'resultImage.site': 'Check a link yourself: {site}',

  'explain.button.idle': 'Explain this result',
  'explain.button.loading': 'Generating explanation…',
  'explain.tryAgain': 'Try again',
  'explain.riskBadgeLabel': '{level} RISK',
  'explain.detectedHeading': 'What LinkSentry detected',
  'explain.noSignals': 'The current rules found no sign. This does not mean the link is safe.',
  'explain.aiContextLabel': 'AI context (advisory)',
  'explain.whatToDoHeading': 'What to do',
  'explain.disclaimer':
    'This is based only on the text of the link. LinkSentry never opens it, so this is advice, not a verdict.',

  'server.starting':
    'The server is starting again, which usually takes about a minute. Keep this page open and it will continue by itself.',
  'server.offline': 'You are offline. This page will continue by itself once you are back online.',
  'server.waited': 'Waited {time}',
  'server.waiting': 'Waiting for the server…',

  'errors.network': 'Could not reach the LinkSentry server. Check your connection and try again.',
  'errors.invalidUrl': 'This is not a web link (http or https).',
  'errors.rateLimited': 'Too many scan requests. Wait a moment before trying again.',
  'errors.licenseScanLimit':
    'This license has used all of its scans for the last 24 hours. Try again later or ask your administrator.',
  'errors.trialExhausted':
    'Your free trial scan allowance is used up for now. Get a license to keep scanning.',
  'errors.trialDeviceRequired':
    'This installation is not ready to scan. Please try again after it initializes.',
  'errors.trialQuotaUnavailable': 'The trial scan limit is temporarily unavailable. Please try again later.',
  'errors.scanNotFound': 'This saved scan is invalid, expired, or unavailable to this license.',
  'errors.unauthorized': 'A license is required to view this private scan.',
  'errors.forbidden': 'This installation does not have permission to view that resource.',
  'errors.aiUnavailable': 'AI explanation is not available right now.',
  'errors.server': 'The request could not be completed. Please try again later.',
  'errors.unexpected': 'Something went wrong. Please try again.',
  'errors.invalidCredentials': 'Username or password is incorrect.',
  'errors.licenseNotFound': 'The requested license could not be found.',
  'errors.licenseRevoked': 'This license has been revoked and cannot accept new devices.',
  'errors.deviceNotFound': 'The requested device could not be found.',
  'errors.deviceAlreadyAssigned':
    'This device is already granted to a license. Revoke it first to move it to another license.',
  'errors.deviceAssignmentNotFound': 'This device has no active license assignment to revoke.',
  'errors.deviceLimitExceeded': 'This license already has the maximum number of active devices.',

  'validation.url.required': 'Enter a URL to analyze.',
  'validation.url.maxLength': 'URL must be at most 2,048 characters.',
  'validation.url.trim': 'Enter a URL without surrounding spaces.',
  'validation.url.scheme': 'Enter a URL starting with http:// or https://',
  'validation.url.server': 'Enter a valid HTTP or HTTPS URL.',
  'validation.username.required': 'Enter your username.',
  'validation.password.required': 'Enter your password.',
  'validation.license.label': 'Enter a label for this license.',
  'validation.license.maxDevices': 'The number of devices must be a whole number, 1 or more.',
  'validation.activationCode.required': 'Enter an activation code.',
  'validation.expiry.required': 'Choose an expiry date or no expiry.',
  'validation.generic': 'Check the form and try again.',

  'scanPage.eyebrow': 'Private scan history',
  'scanPage.title': 'Link analysis',
  'scanPage.description':
    'This saved result is available only to installations under its owning license during the retention period.',
  'scanPage.loading': 'Loading saved scan…',
  'scanPage.licenseRequiredTitle': 'A license is required to view this scan',
  'scanPage.licenseRequiredBody': 'Saved scan history is private to the license that created it.',
  'scanPage.licenseLink': "View this installation's license status",
  'scanPage.unavailableTitle': 'Saved scan unavailable',
  'scanPage.unavailableBody':
    'This scan ID is invalid, expired, ownerless, or not available to this license.',
  'scanPage.rateTitle': 'Too many requests',
  'scanPage.rateBody': 'This saved result is being requested too quickly. Wait a moment and try again.',
  'scanPage.errorTitle': 'Could not load saved scan',
  'scanPage.errorBody': 'We could not load this saved scan. Please try again later.',

  'history.eyebrow': 'Private to your license',
  'history.title': 'Scan history',
  'history.description':
    'Saved scans of every device that shares this license. Links are shown as plain text and cannot be clicked.',
  'history.licenseCheckingTitle': 'Checking history access',
  'history.licenseCheckingBody':
    'LinkSentry is checking this installation before requesting any private history.',
  'history.licenseUnknownTitle': 'History access could not be checked',
  'history.licenseUnknownBody': 'The server did not answer. Try again in a few minutes.',
  'history.licenseRequiredTitle': 'A license is required to view history',
  'history.licenseRequiredBody':
    'Private scan history is available only while this installation has an active license.',
  'history.loading': 'Loading your scan history…',
  'history.emptyTitle': 'Nothing saved yet',
  'history.emptyBody':
    'Licensed scans will appear here during the retention period. Trial scans are never saved.',
  'history.resultsTitle': 'Saved scans',
  'history.retention': 'Results are kept for up to {days} days.',
  'history.backendOwned': 'Scores and risk levels come from the analysis service.',
  'history.tableCaption': 'Private summary of the saved scans',
  'history.column.target': 'Analyzed value',
  'history.column.domain': 'Registered domain',
  'history.column.risk': 'Risk level',
  'history.column.score': 'Score',
  'history.column.findings': 'Findings',
  'history.column.analyzed': 'Analyzed',
  'history.column.action': 'Details',
  'history.domainUnavailable': 'Registered domain unavailable',
  'history.scoreValue': '{score}/100',
  'history.findingCount.one': '{count} finding',
  'history.findingCount.many': '{count} findings',
  'history.viewDetails': 'View details',
  'history.viewDetailsAria': 'View details for {value}',
  'history.loadMore': 'Load more',
  'history.loadingMore': 'Loading more…',
  'history.finalPage': 'You have reached the end of the saved history.',
  'history.nextPageErrorTitle': 'Could not load the next page',
  'history.nextPageErrorBody': 'The scans already shown are still available. Try loading more again.',
  'history.errorTitle': 'Could not load scan history',
  'history.errorBody': 'Private history is unavailable right now. Please try again.',
  'history.rateErrorTitle': 'Too many history requests',
  'history.rateErrorBody': 'Wait a moment, then try loading your history again.',
  'history.accessErrorTitle': 'History access changed',
  'history.accessErrorBody': 'Check this installation’s current license status before trying again.',

  'history.filters.legend': 'Filter saved scans',
  'history.filters.riskLabel': 'Risk level',
  'history.filters.riskAll': 'All risk levels',
  'history.filters.ruleLabel': 'Detected rule',
  'history.filters.ruleAll': 'All rules',
  'history.filters.reset': 'Clear filters',
  'history.filters.active': 'Filters are applied. The history starts from the first page.',
  'history.filters.none': 'No filters applied.',
  'history.rule.brandDomainMismatch': 'Brand name does not match the registered domain',
  'history.rule.brandLookalikeHostname': 'Hostname resembles a known brand',
  'history.rule.brandImpersonationApk': 'Brand impersonation with an Android package',
  'history.rule.encodedCharacters': 'Encoded characters in the path',
  'history.rule.excessiveSubdomains': 'Unusually deep subdomain structure',
  'history.rule.excessiveUrlLength': 'Unusually long URL',
  'history.rule.fakeGovernmentDomain': 'Imitates a government domain',
  'history.rule.fakeVnDomainEnding': 'Only appears to end in .vn or .com',
  'history.rule.ipLiteralHost': 'IP address used instead of a domain',
  'history.rule.knownUrlShortener': 'Shortened or forwarded link',
  'history.rule.missingHttps': 'Missing HTTPS',
  'history.rule.oftenAbusedTld': 'Often-abused domain ending',
  'history.rule.punycodeHost': 'Punycode domain name',
  'history.rule.specialUseOrPrivateHost': 'Private or special-use address',
  'history.rule.suspiciousKeywords': 'Sensitive-looking hostname words',
  'history.rule.freeHostingPage': 'Page on a free website host',
  'history.rule.brandOnFreeHosting': 'Free website page names a known brand',
  'history.rule.reportedHost': 'On a public list of reported phishing sites',
  'history.rule.chatOrFormLink': 'Chat or form that anyone can create',
  'history.rule.randomLookingDomain': 'Domain name looks randomly generated',
  'history.rule.suspiciousRedirectTarget': 'Link carries another address with warning signs',
  'history.rule.impersonationWithLure': 'Imitated name combined with a sensitive request',
  'history.insights.eyebrow': 'Private personal insights',
  'history.insights.title': 'Your scan insights',
  'history.insights.description': 'Only numbers, counted from the saved scans of this license.',
  'history.insights.windowLabel': 'Period',
  'history.insights.window7': 'Last 7 days',
  'history.insights.window30': 'Last 30 days',
  'history.insights.loading': 'Loading personal insightsâ€¦',
  'history.insights.errorTitle': 'Could not load personal insights',
  'history.insights.errorBody': 'Private insights are unavailable right now. Please try again.',
  'history.insights.refreshErrorTitle': 'Could not refresh personal insights',
  'history.insights.refreshErrorBody':
    'The last validated insight data remains visible. Try again to refresh it.',
  'history.insights.noDataTitle': 'Not enough saved scans yet',
  'history.insights.noDataBody':
    'Numbers appear once this license has at least one saved scan in the chosen period.',
  'history.insights.summaryHeading': 'Insight summary',
  'history.insights.totalLabel': 'In this period',
  'history.insights.last7Label': 'Scans in last 7 days',
  'history.insights.previous7Label': 'Scans in previous 7 days',
  'history.insights.retentionLabel': 'Kept for',
  'history.insights.daysValue': '{days} days',
  'history.insights.riskHeading': 'Risk distribution',
  'history.insights.riskDescription': 'Each saved scan counts once.',
  'history.insights.riskCount': '{count} ({percent}%)',
  'history.insights.topHeading': 'Top detected rules',
  'history.insights.topDescription': 'Counted in the chosen period.',
  'history.insights.findingCount.one': '{count} scan',
  'history.insights.findingCount.many': '{count} scans',
  'history.insights.noFindings': 'No signs in this period.',
  'history.insights.unknownRule': 'Another detected rule',

  'methodology.title': 'Methodology',
  'methodology.intro':
    'The server reads the text of a link and compares it with fixed rules. Each sign it finds has its own points and explanation. AI never sets the score.',
  'methodology.exampleHeading': 'Find the registered domain',
  'methodology.exampleIntro':
    'A familiar name can stand at the front to mislead. Look for the part that is really registered:',
  'methodology.exampleBody':
    'The registered domain here is evil-domain.xyz. Everything to its left is a subdomain controlled by whoever owns that registered domain.',
  'methodology.exampleSuffix':
    'With endings such as com.vn or co.uk the registered domain has three parts, for example vietcombank.com.vn.',
  'chat.title': 'LinkSentry assistant',
  'chat.subtitle': 'Help with LinkSentry and your results',
  'chat.open': 'Open help chat',
  'chat.close': 'Close help chat',
  'chat.log': 'Conversation',
  'chat.greeting': 'Hi! Ask me how LinkSentry works or what a result means.',
  'chat.faqLabel': 'Common questions',
  'chat.faq.score.q': 'What does the score mean?',
  'chat.faq.score.a':
    'Each rule that matches adds points, up to 100. A higher score means more risk signals in the link text. A low score only means no strong signal was found, not that the link is safe.',
  'chat.faq.visit.q': 'Does LinkSentry open my link?',
  'chat.faq.visit.a':
    'No. LinkSentry reads the link as text only. It never opens the page, looks up DNS, or follows redirects.',
  'chat.faq.license.q': 'What does a license give me?',
  'chat.faq.license.a':
    'Free gives you 5 scans per 24 hours and results are not saved. Plus gives 100 scans and 30 days of history. Team gives unlimited scans and 90 days. Activate one with a code from an administrator on the License page.',
  'chat.faq.clicked.q': 'I already opened a suspicious link. What now?',
  'chat.faq.clicked.a':
    'Close the page and do not enter anything or install files. If you typed a password, change it from the official site and turn on two-step verification. If you shared bank details, call your bank on its official number.',
  'chat.thinking': 'Thinking…',
  'chat.attached': 'Attached result: {score}/100',
  'chat.detach': 'Remove attached result',
  'chat.explainResult': 'Explain this result',
  'chat.inputLabel': 'Your question',
  'chat.placeholder': 'Ask a question…',
  'chat.send': 'Send',
  'chat.privacy':
    'AI answers can be wrong. Your messages go to DeepSeek, with card numbers, account numbers and passwords hidden where they can be recognised. Leave out personal information.',
  'chat.linkNotice':
    'I do not take links here, so this message was not sent. Paste it into the scanner on the home page, then choose “Ask the assistant” on the result.',
  'chat.emailNotice':
    'Your message holds an e-mail address, so it was not sent, to keep that address private. To check a sender, paste the address alone into the scanner on the home page. To go on asking here, leave the address out.',
  'chat.limitReached':
    'You have used all of today’s questions. The common questions still work, and a license raises the limit.',
  'chat.askAboutResult': 'Ask the assistant',
  'chat.unavailable': 'The assistant is not available right now. The common questions still work.',
  'methodology.signalsHeading': 'Signs it looks for',
  'methodology.signalsIntro':
    'Each group has one or more rules. A sign that matches adds points, up to 100 in total.',
  'methodology.signal.registered.title': 'Registered domain',
  'methodology.signal.registered.body':
    'Separates the domain that can be registered from subdomains that anyone controlling it can create.',
  'methodology.signal.brand.title': 'Brand impersonation',
  'methodology.signal.brand.body':
    'Checks whether the hostname names or closely imitates a known brand or Vietnamese government body on a domain it does not own, including when such a link ends in .apk.',
  'methodology.signal.subdomain.title': 'Subdomain depth',
  'methodology.signal.subdomain.body':
    'Counts labels to the left of the registered domain. Deep nesting can make a familiar name look more authoritative.',
  'methodology.signal.transport.title': 'Transport',
  'methodology.signal.transport.body': 'Checks whether the address uses HTTPS.',
  'methodology.signal.host.title': 'Host form',
  'methodology.signal.host.body':
    'Checks whether the link uses an IP address, an internal address, or letters of another alphabet that look like ordinary ones.',
  'methodology.signal.lexical.title': 'Words and shape of the link',
  'methodology.signal.lexical.body':
    'Checks the hostname for sign-in, verification, prize, or refund words, often-abused domain endings, random-looking names, free website hosts, suspicious addresses embedded in the link, obfuscation, unusual length, and known shorteners.',
  'methodology.signal.reported.title': 'List of reported sites',
  'methodology.signal.reported.body':
    'Checks whether the address is on Phishing.Database, a public list of almost 400,000 sites reported for phishing. The server downloads the list every day and looks the address up itself, so your link is sent to nobody. Most new scam sites are not on the list yet, so not being there says nothing.',
  'methodology.levelsHeading': 'What does a score mean?',
  'methodology.limitTitle': 'What this cannot tell you',
  'methodology.limit.1': 'A low score does not prove that a link is safe.',
  'methodology.limit.2': 'A high score is not proof of malice.',
  'methodology.limit.3':
    'LinkSentry does not open the link, so it cannot know what the page holds or where it leads.',

  'license.pageTitle': 'License and activation',
  'license.pageIntro':
    'There are no end-user accounts or passwords. Each browser and extension installation has its own public activation code.',
  'license.pageFootnote':
    'Clearing site data or reinstalling the extension creates a new installation and requires a new administrator grant.',
  'license.steps.heading': 'How activation works',
  'license.steps.share.title': 'Share the code',
  'license.steps.share.body': 'Send your public activation code to your administrator.',
  'license.steps.grant.title': 'Get a license grant',
  'license.steps.grant.body': 'An administrator attaches this installation to the right license.',
  'license.steps.check.title': 'Check the status',
  'license.steps.check.body': 'The server confirms this installation’s access and expiry.',
  'license.tiers.heading': 'License types',
  'license.tiers.intro':
    'Scores and findings are the same for everyone. A license only raises the limits, shared by all of its devices.',
  'license.tiers.current': 'Yours',
  'license.tiers.scans': 'Scans per 24 hours',
  'license.tiers.batch': 'Links per batch',
  'license.tiers.history': 'Saved history',
  'license.tiers.chats': 'Assistant questions per day',
  'license.tiers.devices': 'Devices',
  'license.tiers.unlimited': 'Unlimited',
  'license.tiers.none': 'None',
  'license.tiers.days': '{days} days',
  'license.back': 'Back to scanner',
  'license.unknown': 'The license of this installation could not be checked.',
  'license.checking': 'Checking this installation…',
  'license.state.pending': 'Trial',
  'license.state.licensed': 'Licensed',
  'license.state.expired': 'Expired',
  'license.state.revoked': 'Revoked',
  'license.description.pending':
    'This installation has not been granted a license yet. It can still scan under the free trial allowance.',
  'license.description.licensed': 'This installation has an active license.',
  'license.description.expired':
    'This installation’s license has expired. It has fallen back to the free trial allowance.',
  'license.description.revoked':
    'This installation has been revoked. It has fallen back to the free trial allowance.',
  'license.renewsOrExpires': 'Renews or expires {date}',
  'license.noExpiry': 'No expiry',
  'license.expiredOn': 'Expired {date}.',
  'license.pendingActivation.title': 'Pending activation',
  'license.pendingActivation.body':
    'Send this code to your administrator to request a license. Copying it does not grant access by itself — an administrator must attach it to a license.',
  'license.copyButton': 'Copy activation code',
  'license.copyStatus.copied': 'Copied.',
  'license.copyStatus.failed': 'Could not copy — select the code manually.',
  'license.checkAgain': 'Check status again',
  'license.checkingAgain': 'Checking…',

  'notFound.eyebrow': '404',
  'notFound.title': 'Page not found',
  'notFound.body': 'That page does not exist. It may have moved, or the address may be mistyped.',

  'health.api': 'Server',
  'health.checking': 'checking…',
  'health.online': 'online',
  'health.offline': 'unreachable',
  'health.retry': 'Retry',
  'health.retrying': 'Retrying…',

  'admin.login.eyebrow': 'Restricted console',
  'admin.login.title': 'Admin sign-in',
  'admin.login.description':
    'For administrators managing licenses and device access. This is not the public scanner.',
  'admin.login.username': 'Username',
  'admin.login.password': 'Password',
  'admin.login.submit': 'Sign in',
  'admin.login.submitting': 'Signing in…',
  'admin.dashboard.eyebrow': 'Operations',
  'admin.dashboard.title': 'Admin dashboard',
  'admin.dashboard.description': 'Manage administrator-granted access without exposing device credentials.',
  'admin.dashboard.logout': 'Log out',
  'admin.dashboard.loggingOut': 'Signing out…',
  'admin.dashboard.signedInAs': 'Signed in as',
  'admin.dashboard.administrator': 'Administrator',
  'admin.dashboard.sessionExpires': 'Session expires',
  'admin.dashboard.sessionUnknown': 'Unknown',
  'admin.dashboard.stats.heading': 'License overview',
  'admin.dashboard.stats.totalLicenses': 'Total licenses',
  'admin.dashboard.stats.activeDevices': 'Devices granted',
  'admin.dashboard.stats.totalCapacity': 'Total device capacity',
  'admin.management.title': 'Licenses',
  'admin.management.description': 'Create, inspect, and manage device access.',
  'admin.management.feedbackCreated': 'License created.',
  'admin.management.feedbackGranted': 'Device granted to the license.',
  'admin.management.feedbackExtended': 'License expiry updated.',
  'admin.management.feedbackLicenseRevoked': 'License revoked.',
  'admin.management.feedbackDeviceRevoked': 'Device revoked.',
  'admin.management.createTitle': 'Create a license',
  'admin.management.label': 'Label',
  'admin.management.expiry': 'Expiry',
  'admin.management.expiryOptional': 'optional',
  'admin.management.expiryHint': 'Leave blank for no expiry.',
  'admin.management.tier': 'License type',
  'admin.management.feedbackTierChanged': 'License type updated.',
  'admin.management.maxDevices': 'Maximum devices',
  'admin.management.maxDevicesOptional': 'optional',
  'admin.management.maxDevicesHint': 'Blank uses {limit}, the default for this type.',
  'admin.management.create': 'Create license',
  'admin.management.creating': 'Creating…',
  'admin.management.allLicenses': 'All licenses',
  'admin.management.loadingLicenses': 'Loading licenses…',
  'admin.management.noLicenses': 'No licenses yet. Create one above to get started.',
  'admin.management.devicesCount': '{active} of {max} devices · {expiry}',
  'admin.management.expires': 'Expires {date}',
  'admin.management.inspect': 'Inspect license',
  'admin.management.inspectAria': 'Inspect license {label}',
  'admin.management.active': 'Active',
  'admin.management.revoked': 'Revoked',
  'admin.management.detailsTitle': 'License details',
  'admin.management.detailsDescription': 'Inspect attached devices, change expiry, or revoke a license.',
  'admin.management.selectPrompt': 'Select a license in the list to see its details.',
  'admin.management.loadingDetails': 'Loading license details…',
  'admin.management.activationsTitle': 'Device activations',
  'admin.management.activationsDescription':
    'Inspect a public activation code before granting or revoking it.',
  'admin.management.activationCode': 'Activation code',
  'admin.management.activationPlaceholder': 'K7H9-QX3P',
  'admin.management.inspectDevice': 'Inspect device',
  'admin.management.loadingDevice': 'Loading device…',
  'admin.management.attachedDevices': 'Attached devices',
  'admin.management.noDevices': 'No devices are attached to this license.',
  'admin.management.granted': 'Granted {date}',
  'admin.management.unlabelledDevice': 'Unlabelled device',
  'admin.management.grantTitle': 'Grant a device',
  'admin.management.pastedCode': 'Pasted activation code',
  'admin.management.grant': 'Grant device',
  'admin.management.granting': 'Granting…',
  'admin.management.changeExpiry': 'Change expiry',
  'admin.management.newExpiry': 'New expiry date',
  'admin.management.noExpiryOption': 'No expiry',
  'admin.management.saveExpiry': 'Save expiry',
  'admin.management.saving': 'Saving…',
  'admin.management.revokeLicense': 'Revoke license',
  'admin.management.revoking': 'Revoking…',
  'admin.management.licenseRevoked': 'License revoked',
  'admin.management.created': 'Created',
  'admin.management.license': 'License',
  'admin.management.notAssigned': 'Not assigned',
  'admin.management.noAssignment': 'No active assignment',
  'admin.management.revokeDevice': 'Revoke device',
  'admin.management.deviceState.pending': 'Pending',
  'admin.management.deviceState.licensed': 'Licensed',
  'admin.management.deviceState.expired': 'Expired',
  'admin.management.deviceState.revoked': 'Revoked',
  'admin.confirm.revokeLicense': 'Revoke the license “{label}”? Its devices will lose access.',
  'admin.confirm.revokeDevice': 'Revoke this device assignment?',

  'contextMenu.checkLink': 'Check this link with LinkSentry',
  'contextMenu.checkSelection': 'Check the selected text with LinkSentry',
  'popup.eyebrow.sender': 'Selected e-mail address',
  'popup.status.senderScanning': 'Checking the domain of the e-mail address you selected…',
  'popup.status.senderResult': 'Showing the result for the domain of the e-mail address you selected.',
  'popup.status.selectionExplained': 'The text you selected has no link to score. See the explanation below.',
  'popup.eyebrow.selection': 'Selected text',
  'popup.status.selectionScanning': 'Scanning the links in the text you selected…',
  'popup.status.selectionResult': 'Showing the links in the text you selected.',
  'popup.status.selectionEmpty':
    'No link found in the text you selected. Text can hide a link: right-click it and choose “Check this link”.',
  'popup.status.selectionSigns':
    'No link found in the text you selected, but some things in it need a closer look below.',
  'popup.selection.listLabel': 'Links in the selected text',
  'popup.selection.skipped':
    'Only the first {limit} links were scanned; {count} more were left out. Select a shorter text to scan those.',

  'popup.eyebrow': 'Current tab',
  'popup.eyebrow.link': 'Selected link',
  'popup.title': 'LinkSentry',
  'popup.status.linkScanning': 'Checking the link you selected…',
  'popup.status.linkResult': 'Showing the result for the link you selected.',
  'popup.status.checking': 'Checking this tab…',
  'popup.status.ready': 'Ready to scan the current tab.',
  'popup.status.unsupported':
    'This tab cannot be analyzed. Open a regular http:// or https:// website, then reopen this popup.',
  'popup.license.panelLabel': 'License status',
  'popup.scan.button.scan': 'Scan this tab',
  'popup.scan.button.scanning': 'Scanning…',
  'popup.scan.button.scanAgain': 'Scan again',
  'popup.web.open': 'Open LinkSentry Web',
  'popup.history.open': 'View scan history',
  'popup.history.description':
    'The web and extension must use devices assigned to the same license to share scan history.',
  'popup.web.configError':
    'The official LinkSentry Web address is not configured, so this action is unavailable.',
  'popup.result.label': 'Analysis result',
  'popup.result.domain': 'Domain:',
  'popup.result.findingsHeading': 'Signs found',
} as const;

export type TranslationKey = keyof typeof en;

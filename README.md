# Email Link Warning

A small Chrome/Chromium Manifest V3 prototype that pauses before opening potentially suspicious links in Gmail or Outlook on the web. It checks links locally in the browser and explains the specific link clue that triggered the pause.

## Load it in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this project folder.
4. On first install, the extension opens the **Set up trusted help** page. Add a trusted person, choose what details to share, and choose whether to review details for each request or use the saved sharing choices with one tap. You can reopen setup from the extension toolbar popup at any time.
5. Open or refresh Gmail or Outlook on the web. Use the extension toolbar button to turn warnings on or off.

## Set up trusted help

The setup page lets the person using the extension enter a name or preferred name to show in review requests, add one or more trusted reviewers, choose who to suggest first, choose which email details to share, and choose how a request is created. **Review details each time** is the default. **Use saved sharing choices** lets the parent save a request with one tap; the parent still decides whether to ask. Choose this mode together. In this local demo, requests appear in the portal on the same browser and do not notify anyone.

Names, email addresses, and sharing preferences are stored in this browser using Chrome's local extension storage. **The prototype does not send email or contact the listed people.** The local fake inbox still uses its own made-up sender/contact examples for demo detection; trusted reviewers configured here are a separate setting.

## Try the extension on the local fake inbox

The local test page shows a small inbox with fictional messages. Chrome loads the actual extension content scripts on this page. Use a separate Chrome profile that is not signed in to Google so the test does not use a real email account.

1. In Chrome, create or open a separate profile. Do not sign in to a Google account in this profile.
2. Open `chrome://extensions` in that profile and turn on **Developer mode**.
3. Choose **Load unpacked** and select this project folder. Chrome may show that the extension can read Gmail, Outlook on the web, and the local test site; it only runs on those pages.
4. Open Terminal and go to the project folder:

   ```bash
   cd "/path/to/project_folder"
   ```

   Replace `/path/to/project_folder` with the folder where you saved the project.

5. Start a server bound to your own computer:

   ```bash
   python3 -m http.server --bind 127.0.0.1 8000
   ```

6. In the same Chrome profile, open <http://127.0.0.1:8000/dev/test-page.html>.
7. On first install, the extension opens setup. Enter the name or preferred name to show with requests, add a demo trusted person, and separately add the fake inbox senders you recognize: `hello@garden-club.example` and `morgan@example.test`. Choose which details to share and choose **Review details each time** or **Use saved sharing choices**. Recognizing a sender only removes the unfamiliar-sender clue; link checks still apply. In the fake inbox, **Demo person** defaults to **Use setup name**. Choose Alex or Jamie to add a simulated identity to that request; the name saved in extension setup remains unchanged. Requests from both simulated people appear in the same trusted person's portal. Select a message and click its link to see the extension's pause screen. In review-details mode, choose **Ask [name] to check**, then select which details to include. In one-tap mode, that button saves a request using the choices made during setup. Open **Trusted person's portal** from the inbox page (or visit <http://127.0.0.1:8000/dev/trusted-portal.html>) to review requests, add a suggestion, and mark them reviewed. The suggestion appears in a banner at the top of that specific email when the matching demo person opens it. You can dismiss the banner; it will appear again when you reopen the email. You can delete an individual request after confirming, or clear the whole demo queue. Both pages must be open in the same browser profile: they share this local demo browser storage. This does not notify anyone or verify who reviewed it. Nothing is sent to another person.
8. The **Your package is delayed** message demonstrates an unfamiliar sender and an action request. The **Please review an account alert** example asks the reader to sign in and act quickly. **You're invited to the family picnic** comes from a known contact but has a mismatched link. **A bill needs your attention** asks for a payment. Other known-contact examples demonstrate URL mismatch, an IP address, embedded login information, shortened links, and redirect-style parameters. These links stay on the local test server. **Saturday's planting day** and **Lunch receipt** are benign examples using reserved `example.com` and `example.org` domains.
9. When you're done, return to Terminal and press **Control+C** to stop the server.

The current reason priority is: action request, urgent request, unknown sender, displayed/destination mismatch, external URL in a redirect-style parameter, embedded login information, IP address, internationalized domain, unexpected link type, known shortener, non-HTTPS link, then malformed or unreadable address. A single clue can trigger the pause screen, including lower-priority clues such as a shortener or HTTP link.

The pause screen puts the email subject and a short message summary first. Expand **Why was this paused?** to see the reasons and the website address in the clicked link. This is the address the link opens first; a shortened link or redirect may continue to another site.

The messages are made up, and the pretend suspicious links point only to the local server. The shortened-link clue is simulated with demo metadata; the page does not contact a shortening service. The redirect-style URL contains an `example.test` address in its query but the local server does not follow it. The review queue is stored in local browser storage for this site; it does not send requests externally. The trusted person's portal is a separate page, not a separate account or device. This tests the actual extension content scripts and Chrome storage, but not Gmail's page layout. In this fake inbox, a clicked link from an address not in **People I recognize** is flagged. Add the two sample addresses above to exercise the recognized-sender examples. The pause screen puts a short message summary and trusted person's name first, then lets the reader expand **Why was this paused?** to see the clues and link destination. These are prototype heuristics.

## What it checks

- Links that do not use HTTPS.
- Addresses with embedded username or password fields.
- IP-address destinations and internationalized domain names.
- Links whose visible text is a URL with a different hostname from the destination.
- Links with a URL-shaped external destination in selected redirect-style query parameters.
- Links on a small built-in list of common URL-shortening services.
- In the local fake inbox, links in messages from senders outside the demo contact list; action-request wording can appear as an additional clue.

These checks are clues, not a verdict. Redirects, link shorteners, HTTP, and unfamiliar senders can all be legitimate; the extension does not follow links, expand shortened URLs, check a live reputation list, or confirm the final page. HTTPS also does not prove a page is trustworthy. Rules can produce false alarms or miss suspicious links. For Gmail and Outlook, the extension reads message details from the currently open message only when a clicked link is inside its visible message body; it does not scan the inbox or call either provider's API. The email adapter uses page selectors that may change when the provider updates its interface. The extension does not send link or email data to a remote service.

## Detection rule references

The current checks were compared with these security references:

- [CISA phishing guidance](https://www.cisa.gov/sites/default/files/2024-02/Update%20to%20Phishing%20General%20Security%20Postcard_01.01.2024.pdf) advises caution around urgent requests and links whose destination does not match the displayed text.
- [Veit et al., “SoK: The past decade of user deception in emails and today’s email clients’ susceptibility to phishing techniques” (2025)](https://doi.org/10.1016/j.cose.2024.104197) reviews link deception including redirects and URL shorteners. It notes those can be difficult to assess without extra information, and that legitimate tracking redirects can also create mismatches.
- [NDSS 2025, “Misdirection of Trust: Demystifying the Abuse of Dedicated URL Shortening Service”](https://www.ndss-symposium.org/ndss-paper/misdirection-of-trust-demystifying-the-abuse-of-dedicated-url-shortening-service/) studies how attackers can misuse trusted shortening services.
- [APWG Phishing Activity Trends Report, Q3 2026](https://docs.apwg.org/reports/apwg_trends_report_q3_2026.pdf), released December 8, 2026, reports a rise in phishing and continued use of urgent shipping lures. [APWG announcement](https://www.einpresswire.com/article/961253865/apwg-q3-2026-report-phishing-reaches-two-year-high)

Based on that review, the prototype now flags explicit external URLs inside selected redirect-style parameters and recognizes a small list of common shortening services. These checks are deliberately low in the reason priority and never follow the link. The shortener list is incomplete and should not be treated as current threat intelligence.

## Sharing modes

The prototype supports two sharing modes:

- **Review details each time:** the parent reviews and chooses which details to include for every request. This is the default.
- **Use saved sharing choices:** the parent can save a request with one tap using the details selected during setup.

The parent and trusted person should choose and revisit the mode together. Do not select a mode automatically based only on a dementia diagnosis or presumed stage. The one-tap mode in this prototype only saves to the local portal; it does not send a notification.

## Project files

- `manifest.json` declares extension permissions, supported page matches, the setup page, popup, and service worker.
- `src/options/` contains the first-run setup page for trusted reviewers and sharing preferences.
- `dev/trusted-portal.html` and `dev/trusted-portal.js` provide the trusted person's separate local demo page for reviewing and marking requests.
- `dev/test-page.html` holds the fake inbox structure, and `dev/test-page.js` renders the fictional messages and handles demo interactions.
- `dev/shared/demo-queue.js` stores the local demo review queue so the fake inbox and trusted person's portal can share requests in the same browser profile.
- `src/shared/settings.js` defines and normalizes trusted reviewers, recognized sender addresses, and sharing preferences in Chrome local storage.
- `src/content/adapters/demo-inbox.js` reads fake inbox message details into a common email-context shape.
- `src/content/adapters/gmail.js` reads the currently open Gmail message containing a clicked link into that same shape. It uses Gmail's rendered page and does not read the whole inbox or call the Gmail API.
- `src/content/adapters/outlook.js` reads the currently open Outlook on the web message containing a clicked link into the same shape. It uses Outlook's rendered page and does not read the whole inbox or call a Microsoft API.
- `src/content/adapters/email-context.js` selects the adapter for the current page.
- `src/content/email-rules.js` applies provider-independent sender, action, sensitive-information, urgency, and account/payment wording clues to the common email-context shape.
- `src/content/link-rules.js` contains link-structure clues, including the limited shortener list and explicit redirect-parameter check. The fake inbox uses a demo-only marker to safely simulate a shortened host while keeping the actual link local.
- `src/content/warning-reasons.js` contains the plain-language reason explanations, guidance, and display priority.
- `src/content/message-prompts.js` renders the avatar prompt and per-link controls inside supported email messages.
- `src/content/scanner.js` checks links and watches for new or changed links on the page.
- `src/content/warning-ui.js` builds the accessible pause screen and trusted-person sharing flow.
- `src/content/styles.css` styles the pause screen.
- `src/background/service-worker.js` initializes settings and opens setup on first install.
- `src/popup/` contains the toolbar popup for enabling or disabling warnings.

The Gmail and Outlook adapters currently read the visible message body, sender, subject, link text, and link destination only for the expanded message containing a clicked link. Their selectors may change as the providers update their interfaces, so both need testing with accounts containing made-up messages. Shared sender, action-request, and personalized-summary rules use the message context when the adapter can identify it. Trusted-person requests and reply banners still work only in the local fake inbox; using those features in Gmail or Outlook needs an extension-owned review portal and shared extension storage.

Outlook support covers Outlook.com (`outlook.live.com`) and Outlook on the web (`outlook.office.com` and `outlook.office365.com`). Microsoft's guidance identifies these as the usual web domains, with possible regional variations: [What version of Outlook do I have?](https://support.microsoft.com/en-us/outlook/getstarted/what-version-of-outlook-do-i-have). The Outlook adapter relies on the page's rendered structure, which Microsoft does not expose as a stable extension API; verify behavior in a dedicated account before relying on it.

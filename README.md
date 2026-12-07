# Email Link Warning

A small Chrome/Chromium Manifest V3 prototype that pauses before opening potentially suspicious links on Gmail pages. It checks links locally in the browser and explains the specific link clue that triggered the pause.

## Load it in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this project folder.
4. On first install, the extension opens the **Set up trusted help** page. Add a trusted person and choose what details should be selected by default when requesting help. You can reopen setup from the extension toolbar popup at any time.
5. Open or refresh Gmail. Use the extension toolbar button to turn warnings on or off.

## Set up trusted help

The setup page lets the parent and trusted person add one or more trusted reviewers, choose who to suggest first, and choose which email details are preselected in the review preview. The parent can still change those selections before adding a request.

Names, email addresses, and sharing preferences are stored in this browser using Chrome's local extension storage. **The prototype does not send email or contact the listed people.** The local fake inbox still uses its own made-up sender/contact examples for demo detection; trusted reviewers configured here are a separate setting.

## Try the extension on the local fake inbox

The local test page shows a small inbox with fictional messages. Chrome loads the actual extension content scripts on this page. Use a separate Chrome profile that is not signed in to Google so the test does not use a real email account.

1. In Chrome, create or open a separate profile. Do not sign in to a Google account in this profile.
2. Open `chrome://extensions` in that profile and turn on **Developer mode**.
3. Choose **Load unpacked** and select this project folder. Chrome may show that the extension can read Gmail and the local test site; it only runs on those pages.
4. Open Terminal and go to the project folder:

   ```bash
   cd "/path/to/CS-465-Security-Project"
   ```

   Replace `/path/to/CS-465-Security-Project` with the folder where you saved the project.

5. Start a server bound to your own computer:

   ```bash
   python3 -m http.server --bind 127.0.0.1 8000
   ```

6. In the same Chrome profile, open <http://127.0.0.1:8000/dev/test-page.html>.
7. On first install, the extension opens setup. Add a demo trusted person, choose which details to preselect, and save. Then select a message and click its link to see the extension's pause screen. Choose **Ask [name] to check** to preview the email details. Change any selections you want, then add the request to the local demo queue. In the queue, choose **Review request**, read the shared details, optionally leave a suggestion, and choose **Mark reviewed**. The status and suggestion are saved only in this browser; this does not notify anyone or verify who reviewed it. **Clear demo queue** removes the requests. Nothing is sent to another person.
8. The **Your package is delayed** message shows the unknown-sender reason first. The known-contact examples **Updated garden schedule**, **Shared receipt file**, and **Shared garden document** demonstrate link-reason priority: visible/destination mismatch, IP address, and embedded login information. Expand **Why was this flagged?** to see the other reasons in priority order. **Go back to the email** closes the screen; choose **Continue to the link** only for these local test links.
9. When you're done, return to Terminal and press **Control+C** to stop the server.

The current demo priority is: unknown sender, urgent request, action request, displayed/destination mismatch, embedded login information, IP address, internationalized domain, unexpected link type, non-HTTPS link, then malformed or unreadable address.

The messages are made up, and the pretend suspicious links point only to the local server. The local review queue is stored in this page's browser storage; it does not send requests externally. This tests the actual extension content scripts and Chrome storage, but not Gmail's page layout. In this fake inbox, a clicked link from a sender outside the demo's known-contact list is flagged. The pause screen prioritizes that clue and lets the reader expand **Why was this flagged?** to see other clues, including simple action-request phrases. These are prototype heuristics.

## What it checks

- Links that do not use HTTPS.
- Addresses with embedded username or password fields.
- IP-address destinations and internationalized domain names.
- Links whose visible text is a URL with a different hostname from the destination.
- In the local fake inbox, links in messages from senders outside the demo contact list; action-request wording can appear as an additional clue.

These checks are intentionally simple and can produce false alarms or miss suspicious links. A warning is not a verdict about a message, and the absence of a warning does not mean a link is safe. The extension runs on `mail.google.com` and the local `127.0.0.1` test page, and does not send link data to a remote service.

## Future development idea: sharing choices

Explore different levels of detail when asking a trusted person to review an email:

- Keep the current mode, where the parent reviews and chooses which details to include.
- Offer a simpler mode with a standard, clearly explained set of details and one **Send to my trusted person** choice. The parent can still choose to send it or go back.

The parent and trusted person should be able to choose and revisit the mode together. Do not select a mode automatically based only on a dementia diagnosis or presumed stage.

## Project files

- `manifest.json` declares extension permissions, supported page matches, the setup page, popup, and service worker.
- `src/options/` contains the first-run setup page for trusted reviewers and sharing preferences.
- `src/shared/settings.js` defines and normalizes the extension's settings format in Chrome local storage.
- `src/content/adapters/demo-inbox.js` reads the fake inbox's email details and demo-only email clues into a common email-context shape. Future email-provider adapters can supply the same kind of data without changing the setup settings.
- `src/content/scanner.js` checks links and watches for new or changed links on the page.
- `src/content/warning-ui.js` displays the accessible pause screen and its choices.
- `src/content/styles.css` styles the pause screen.
- `src/background/service-worker.js` initializes settings and opens setup on first install.
- `src/popup/` contains the toolbar popup for enabling or disabling warnings.

The current Gmail content script checks link destinations, but it does not yet read Gmail sender, subject, or message content. Email-specific detection and sharing in this prototype are demonstrated only on the local fake inbox. A future Gmail adapter will need to translate Gmail's page data into the common email-context shape; other email providers can use separate adapters.

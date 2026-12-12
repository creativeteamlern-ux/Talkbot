# Activate Talk Bot
The package contains a single TalkBot folder. Merge its contents into the existing GitHub folder named TalkBot. Keep the Cloudflare build root /TalkBot and deploy command npx wrangler deploy. Configure the services first to avoid downtime. Keep the existing free Workers plan. AI voice and summaries consume its included allowance. Typed offline profile replies still work when AI is unavailable.

## 1. Connect your Google account
1. Sign into the Google account whose calendar should receive bookings and whose Gmail address should send confirmations. Open https://script.google.com and create a project.
2. Replace Code.gs with google/Code.gs. Under Services (+), enable **Google Calendar API** (identifier Calendar, v3). For an existing standard Google Cloud project enable Google Calendar API there too.
3. Run the function setup and authorize the project. This generates a secret and installs a five-minute trigger for pending email confirmations. Use a private calendar. Default is the primary calendar. To use different calendars, set script property CALENDARS to comma-separated calendar IDs, with the writable booking calendar first. The owner must be able to read event details on each. Adjust to include every calendar that blocks your time.
4. In Project Settings → Script properties, copy SECRET privately. Deploy → New deployment → Web app. Execute as yourself. Set access to Anyone (server requests authenticate with SECRET). Copy the URL ending in /exec. If your organization prohibits this deployment type, obtain an approved account or deployment before proceeding.
5. Mark unavailable events Busy. For reasons visitors may see, put a line such as “Public reason: At a trade show” in the event description. Other descriptions, guest lists and event titles stay private. All-day blocks and recurring instances are supported. The single booking script serializes its own reservations. Edits by other calendar clients are outside that lock.

## 2. Connect your Worker
Create a Cloudflare Turnstile widget on the free plan for the exact workers.dev or custom hostname used by your visitors. Use managed mode. It protects the public email/booking form. In the Worker's Settings → Variables and Secrets, set:
- SCRIPT_URL: Apps Script production /exec URL
- SCRIPT_SECRET (secret): exact Google script property SECRET
- TURNSTILE_SITE_KEY: public site key
- TURNSTILE_SECRET (secret): matching private key
- WHATSAPP_NUMBER: your own WhatsApp number, including country code (digits, optional leading +)
Save/deploy the settings. Leave your AI and ASSETS bindings in place. No WhatsApp Business account or SSH required. Use your personal number only if comfortable with booking clients receiving it.
The existing optional n8n profile lookup continues to use PROFILE_WEBHOOK and PROFILE_SECRET.

## 3. Publish and make an owner test booking
Upload the contents of this TalkBot directory into the existing TalkBot directory; avoid nesting a second folder. After Cloudflare deploys the commit, open /booking.html. Book a test slot using your own email, confirm the event details and inspect Gmail Sent. Open the WhatsApp reference link and cancel before sending if desired. Delete your test event afterward. Check a blocked slot with and without a Public reason, and an international time zone. Try spoken English, Manglish and Hindi questions in succession on the devices visitors use.
Google Meet is requested if supported by the selected calendar. If Google takes time to generate the link, confirmation email is queued. The trigger retries delayed mail and pending conferences. If quotas or authorization prevent sending, resolve them in Apps Script → Executions and run retryConfirmations. Do not rely on email delivery until the owner test succeeds.
Bookings default to 30 minutes; visitors may select 15, 45, 60 or 90. All unblocked times are bookable in 15-minute increments. The initial suggestion favours local daytime, and “Choose another date range” shows slots chronologically. International online meetings use the visitor's device time zone. The client can confirm, then tap WhatsApp to open a prefilled reference and press Send. Opening WhatsApp may require a browser confirmation. Receipt is confirmed by the sender shown on your phone.

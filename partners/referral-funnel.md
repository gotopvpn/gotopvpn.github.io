# Partner referral flow

## Decision

For people who arrive from a Telegram partner post, the bot is the primary
entry because the Mini App does not reliably open by itself in the current
setup. Keep the user in the bot for onboarding, purchase, and connection setup.
The Mini App can remain an optional button inside the bot, not a required step.

Partner link (replace the bot username and code):

`https://t.me/<bot_username>?start=ref_<PARTNER_CODE>`

After the user presses Start, the bot must validate the `start` payload, attach
the code to the Telegram user/account, preserve it through registration and
checkout, and record paid payments/commission against the partner. The bot
should retain the referrer across later sessions and show the applied code and
discount. The browser website's existing `?ref=CODE` flow is a separate path.

The bot can then show **Регистрация** (and **Купить подписку**) as buttons. On a
user tap, open the existing TopVPN web app/Mini App at
`https://topvpn.site/app/?ref=<PARTNER_CODE>`. The `referrals.js` asset reads
`ref` and pre-fills the promo field. This explicit button avoids depending on
Telegram auto-opening the Mini App. The code must also be sent to the API during
signup/checkout, so attribution does not depend only on browser storage.

If the user chooses to open the Mini App from the bot, pass the stored code in
the `startapp` parameter too. Do not rely on browser local storage when the
buyer continues in the bot.

## Tracking requirements

- Count unique landing opens and clicks, with an explicit attribution window.
- Store the first valid partner attribution on the account; prevent later codes
  from silently replacing it.
- Attribute web, Mini App, and bot purchases to the same partner record.
- Exclude test payments and reverse commissions for refunds.
- Show partner-level opens, registrations, paying users, paid revenue,
  pending/available commission, and a dated transaction history in the partner
  cabinet. Keep channel partners in the partner cabinet, separate from service
  administrator access.

## Current status

The website referral script reads `?ref=CODE`, stores it in browser local storage
for 30 days, and the website sends the code to registration and payment quote /
checkout requests. The partner cabinet already displays registrations, buyers,
commission totals, and payout history.

Click/open counting and reliable Telegram Mini App/bot attribution still need
implementation in the account API and bot. The current client-only website
repository does not contain that API source.

## Telegram references

- Bot deep links: <https://core.telegram.org/bots/features#deep-linking>
- Mini App direct links and `startapp`: <https://core.telegram.org/bots/webapps#direct-links>

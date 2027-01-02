# What Google Analytics receives

One meaning per event. The code is `apps/web/components/analytics.tsx`. Admin pages and test copies of the site send nothing.

| Event | When | Useful details |
| --- | --- | --- |
| `page_view` | A page is opened. Filters and tabs on the same page do not count. | |
| `lead_form_start` | The first field of a form is used | `form_name` |
| `form_step` | A step of a longer form is finished | `form_name`, `step`, `step_name` |
| `form_error` | An empty or wrong field stopped the form | `form_name`, `field` |
| `generate_lead` | A form was **saved**. Once per form, never on a tap. | `lead_type`, `page` |
| `booking_saved` | A ride booking was saved | `transaction_id`, `value` |
| `begin_checkout`, `add_payment_info` | Paid package or home reservation goes to payment | `method`, `value` |
| `sign_up`, `login` | Account made or used with a password | `method` |
| `whatsapp_click`, `call_click`, `email_click` | A tap that leaves the site | `method`, `label` |
| `promo_view`, `promo_click` | An offer or card was seen or tapped | `slot`, `label` |
| `city_change` | A visitor picked a city | `city` |

Every event also carries `page_path`, `page_type` (home, homes, home_detail, rides, flights, care, buy, supply, people, guide, account) and `city`.

`lead_type`: ride, service, inquiry, reservation, owner, supplier_ride, supplier_care, family, tenant, match_24h, roommate, landlord, sell, buyer, buyer_studio, presale, careers, campaign, partner, deal_alert, chat.

## Set once in Google Analytics

1. Admin, Events: mark `generate_lead`, `booking_saved` and `whatsapp_click` as key events.
2. Admin, Custom definitions: add event-scoped dimensions `lead_type`, `form_name`, `step_name`, `page_type`, `city`, `method`, `label`.
3. Admin, Data streams, Enhanced measurement: turn off "Page changes based on browser history events", because the site already reports its own pages, and "Form interactions", because `lead_form_start` replaces it.

## Change on 25 December 2026

Before this date `generate_lead` also counted WhatsApp, phone and email taps, and some forms sent it twice. From this date it counts saved forms only, so the number drops while the leads do not. Compare weeks on the same side of the date.

## Paid ads (from 2 January 2027)

Every ad link carries `utm_source=google&utm_medium=cpc&utm_campaign=<name>&utm_content=<ad group>&utm_term={keyword}`. Google adds `gclid` by itself when auto-tagging is on.

- The visit is stored as `ads/<campaign>`, so it is no longer counted as a free Google visit.
- The `ss_ad` cookie keeps the campaign and search word for 60 days. Every saved form, ride and WhatsApp tap carries it, and the Telegram alert says "From an ad".
- Admin > Money shows "Paid ads, by campaign" once the first ad visit arrives.
- Google Ads learns from Google Analytics: link the two accounts, import `generate_lead` and `booking_saved` as primary, `whatsapp_click` as secondary.

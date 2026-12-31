# Flazly multi-page website plan

Dec 31, 2026 · @Thalapathi

## Fix before adding pages

Your current code contradicts itself on price and trial, and makes claims that need proof. More pages would repeat these.

| Problem | Component | What to do |
| --- | --- | --- |
| The demo chat says “Plans start at $49/mo”, but plans are ₹0, ₹2,499 and ₹5,999 | ProblemSection, Pricing | Use real rupee pricing |
| ROI calculator and dashboard mock-ups use dollars | ROICalculator, ProductShowcase | Pick one currency, or switch by region |
| “All plans include our 14-day free trial”, while Free is “Free forever” | Pricing | Say “Paid plans include a 14-day trial” |
| Lead scoring and qualification is listed only under Business, but is sold as core everywhere | Pricing, Hero, Benefits | State what Free and Pro actually include |
| “Book A Demo” opens signup | FinalCTA | Link to a real demo form |
| “Comments on posts, reels, or stories”: Stories get replies by DM, not public comments | Capabilities | Say “story replies” |
| A call is “put in your calendar”, but no calendar integration appears among the features | ProblemSection | Build it, or say “sends your booking link” |
| Broadcasts to lead segments could reach people outside Meta’s messaging window | Capabilities, Pricing | Send only to eligible contacts, and say so |
| “Will Instagram ban my account? No” is an absolute promise | FAQ | Explain that you use the official API and that Meta’s rules still apply |
| GDPR and CCPA compliance, full encryption, compliance audits, sandbox validation | Security | Publish only what you can evidence |
| 99.8% accuracy, under 2s and under 0.2s replies | Capabilities, SocialProof, WorkflowSimulation | Measure them, or remove them |
| The 45% recovery rate is fixed in code and called “conservative” | ROICalculator | Show it as an editable assumption |
| “Brain Base” and “Knowledge Base” name the same feature | Pricing, Capabilities | Use “Knowledge Base” |

Also confirm that “Meta-Approved” and the three named permissions match your Meta app dashboard. Check that Slack alerts, calendar booking, checkout links and revenue tracking work today.

Meta’s [messaging policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) generally allows replies within 24 hours, with some exceptions. It also requires automated chats to identify themselves where law requires it.

## Navigation and sitemap

The header is **Product · Solutions · Pricing · Resources**, with **Log In** and **Start Free** on the right.

- **Product:** Overview, How It Works, AI Agent, Automations, Smart Inbox, Leads and Integrations, Broadcasts, Security
- **Solutions:** E-commerce, Creators, Coaches and Consultants, Agencies, Local Businesses
- **Resources:** Help Center, FAQ, ROI Calculator
- **Footer:** all of the above, plus About, Contact, Book a Demo, Privacy, Terms, Refunds, Data Deletion

| Page | Route | Phase |
| --- | --- | --- |
| Home | / | 1 |
| Product overview | /features | 1 |
| How It Works | /how-it-works | 1 |
| Pricing | /pricing | 1 |
| Security | /security | 1 |
| Contact and demo | /contact | 1 |
| Privacy, Terms, Refunds, Data Deletion | /privacy, /terms, /refund, /data-deletion | 1 |
| AI Agent and Knowledge Base | /features/ai-agent | 2 |
| Automations and Comment-to-DM | /features/automations | 2 |
| Smart Inbox | /features/smart-inbox | 2 |
| Lead capture and integrations | /features/leads | 2 |
| Broadcasts | /features/broadcasts | 2 |
| FAQ, Help Center | /faq, /help | 2 |
| Five solution pages | /solutions/ecommerce and so on | 3 |
| ROI Calculator | /roi-calculator | 3 |
| About | /about | 3 |

Leave out a blog and changelog until someone will keep them updated. Keep your existing /signup route and add /login if it does not exist.

## Page content and component reuse

Most pages can start from components you already have. The headlines below are proposed copy.

### Home

Keep it short, in this order: Hero, TrustStrip, ProblemSection, three Benefits, ProductShowcase, a three-step summary, UseCases linking to solution pages, pricing teaser, four FAQs, FinalCTA. Keep your current headline, “Turn Instagram DMs Into Qualified Leads Automatically”.

### Product and company pages

| Page | Headline | Content | Reuse |
| --- | --- | --- | --- |
| Product overview | One place for every Instagram lead | Module summaries linking to detail pages | Capabilities, ProductShowcase |
| How It Works | From first DM to saved lead | Connect Instagram, train the agent, set triggers, review and take over, sync leads | HowItWorks, WorkflowSimulation |
| AI Agent | An assistant that answers from your own documents | PDF and TXT training, FAQ overrides, persona, tone, confidence limit, languages | AI Agent mock-up, Knowledge Base card |
| Automations | Turn a comment into a conversation | Keyword and post triggers, story replies, DM steps, webhooks, one worked example | Builder mock-up, Comment-to-DM card |
| Smart Inbox | Step in whenever it matters | Live stream, pause and resume, status tags, escalation, team seats | Inbox mock-up |
| Leads and integrations | Capture details and send them where you work | Email, phone, location and interest; Google Sheets, HubSpot, webhooks | Lead Capture card, Settings mock-up |
| Broadcasts | Follow up with the right leads | Segments, sequences, delivery reporting, messaging limits | Broadcast card |
| Security | Your account, your control | Meta login, permissions and why, stored data, retention, deletion, disconnecting, team roles | SecuritySection |
| Contact | Talk to us | Support email, demo form, business name and address | New |
| About | Why we built Flazly | Your story, team and company details | New |

### Solution pages

Give each page one problem, one example conversation, the relevant features and a sign-up button.

| Audience | Headline | Example flow |
| --- | --- | --- |
| E-commerce | Answer product questions while buyers are ready | Story reply about size, answer from your documents, then human handoff |
| Creators | Send the link to everyone who asks | Reel keyword comment, private DM with the guide |
| Coaches and consultants | Qualify enquiries before the call | DM questions, email capture, booking link |
| Agencies | Run lead capture for several accounts | Separate accounts and team seats (confirm how client separation works) |
| Local businesses | Reply after closing time | Location and hours questions, contact capture |

## Pricing and FAQ pages

The pricing page should compare plans side by side, using the values already in your code. A dash means the feature is not listed for that plan.

| Feature | Free | Pro | Business |
| --- | --- | --- | --- |
| Price per month | ₹0 | ₹2,499 + GST | ₹5,999 + GST |
| Automated DMs per month | 250 | 25,000 | 75,000 |
| Instagram accounts | 1 | 3 | Unlimited |
| Team seats | 1 | 3 | 5 |
| Automations | Up to 4, basic | Unlimited | Unlimited |
| Unified inbox | Yes | Confirm | Confirm |
| Broadcasts | — | Yes | Yes |
| Knowledge Base | — | Yes | Yes |
| AI persona | — | Yes | Advanced |
| Lead scoring and qualification | — | — | Yes |
| Flazly branding | Shown | Removed | Removed |

Add billing questions under the table. Your code supports these answers:

- **Do I need a card for the trial?** No. The 14-day trial needs no credit card.
- **Can I cancel?** Yes, at any time from Billing settings, without fees.
- **Is tax included?** No. Paid plans are billed monthly, plus applicable GST.

These need your answer before they go on the page:

- [ ] What counts as one automated DM?
- [ ] What happens when a plan’s DM limit is reached?
- [ ] What happens when a trial ends?
- [ ] Is there annual billing?

On the FAQ page, group your six existing questions under Getting started, AI and inbox, Plans, and Security. Add questions on Instagram account types, the messaging window and data deletion.

## Build order

Start with the shared layout and legal pages, then add feature pages.

1. Fix the claims in the first table.
2. Create a shared header, footer and page layout using React Router, which your code already uses.
3. Build the phase 1 pages and replace section anchors such as #pricing with page links.
4. Split ProductShowcase and Capabilities so each feature page imports only its own part.
5. Give each page its own title and description, and pre-render the public pages.
6. Add the phase 2 and 3 pages.

To build this, the router file, the landing page that assembles these sections, the header, footer, styles and package.json are still needed. The plan is based on 15 section components; the rest of the app was not reviewed.

Sources: your component files, [Meta messaging policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).

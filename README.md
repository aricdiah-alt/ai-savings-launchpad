# Ai Savings Launchpad

PROJECT: AI SUBSCRIPTION MASTERCLASS – HIGH-CONVERTING LANDING PAGE



Build a modern, premium, conversion-focused landing page for a digital training product called:



HOW TO BUY CHATGPT PLUS AS CHEAP AS ₦6,000 AND OTHER AI SUBSCRIPTIONS CHEAPER



The website will be used primarily for Facebook and Instagram advertising. Its main goal is to convert visitors into WhatsApp community members.



This is not just a static landing page. Build a complete system with:



1. Public-facing landing page.

2. Secure admin dashboard.

3. External Supabase database integration.

4. Configurable Facebook Pixel integration.

5. Visitor analytics and tracking.

6. Editable landing page content and campaign settings.



1. TECHNOLOGY STACK



Use:



- React.

- TypeScript.

- Tailwind CSS.

- Modern reusable components.

- Lucide icons.

- Supabase as the external backend.

- Responsive design for mobile, tablet and desktop.



IMPORTANT:

I will connect my own external Supabase project. Do not create an alternative backend or use local mock data as the permanent database.



Use environment variables for Supabase URL and anon/publishable key.



Create proper database tables, relationships, migrations and Row Level Security policies.



Do not expose the Supabase service role key anywhere in the frontend.



2. BRAND AND DESIGN DIRECTION



Create a visually attractive, modern and simple design.



Design inspiration:



- Premium SaaS landing pages.

- Modern digital product sales pages.

- Minimalist conversion-focused websites.



Design specifications:



- White background.

- Black and dark navy typography.

- Green as the primary accent colour.

- Yellow highlights for pricing and important information.

- Purple accents for bonus sections.

- Rounded cards and buttons.

- Subtle shadows.

- Smooth transitions.

- Clean spacing and typography.

- Beautiful mobile responsiveness.



Avoid excessive animations, unnecessary illustrations and AI-generated decorative graphics.



The design should look professionally designed by an experienced UI/UX designer.



3. HERO SECTION



Create an attractive hero section with the following content:



Small introductory badge:

DIGITAL SKILLS & AI SUBSCRIPTION MASTERCLASS



Main headline:



HOW TO BUY CHATGPT PLUS AS CHEAP AS ₦6,000 AND OTHER AI SUBSCRIPTIONS CHEAPER.



Highlight important words using green and yellow backgrounds.



Supporting text:



Discover how to access affordable AI subscriptions, learn practical ways to get started, and discover how you can turn AI subscription reselling into an additional business opportunity.



Display:



- ChatGPT logo prominently.

- ChatGPT Plus label.

- Price highlight: AS CHEAP AS ₦6,000.

- A clear CTA button.



Primary CTA button:



JOIN THE WHATSAPP GROUP NOW



Use this WhatsApp group URL:



https://chat.whatsapp.com/GMsloN3PWCEAa6oHpP7MRx?s=cl&p=a&iam=2



All primary and secondary conversion buttons should lead to this exact WhatsApp group link.



Open the link in a new tab.



4. CONTINUOUSLY SCROLLING AI LOGO SECTION



Directly below the hero section, create a horizontal, continuously scrolling logo marquee.



Display these AI platform logos:



- ChatGPT

- Grok

- Muse

- Lovable

- HeyGen

- Higgsfield

- ElevenLabs



Requirements:



- Use authentic brand logos where possible.

- Use official or reputable logo assets.

- Do not create fake logos.

- The logos should scroll continuously from right to left.

- Make the animation smooth and seamless.

- Duplicate the logo sequence to prevent empty spaces.

- Pause animation when hovered on desktop.

- Ensure the animation works properly on mobile.

- Keep the section clean and relatively compact.



5. COUNTDOWN TIMER SECTION



Create a beautiful animated countdown timer starting at:



02 HOURS : 00 MINUTES : 00 SECONDS



Design:



- Three separate countdown boxes.

- Large readable numbers.

- Subtle animation when numbers change.

- Green and yellow accents.

- Responsive layout.



IMPORTANT COUNTDOWN LOGIC:



- The countdown should not restart whenever someone refreshes the page.

- Persist the visitor's countdown deadline in local storage.

- Once it reaches zero, display a simple message such as "Join the community to get started."

- Make the countdown duration and display settings configurable from the admin dashboard.

- Do not falsely present the countdown as a real deadline or guaranteed price expiry unless an actual campaign deadline is configured.



6. WHAT YOU WILL GET SECTION



Heading:



WHAT YOU WILL GET



Display three attractive benefit cards with green checkmark icons.



Benefit 1:

PRACTICAL VIDEO TRAINING



Description:

Step-by-step practical video lessons showing you how to access and use affordable AI subscriptions.



Benefit 2:

24/7 SUPPORT GROUP



Description:

Join a community where you can ask questions, get assistance and learn alongside other members.



Benefit 3:

LEARN HOW TO EARN RESELLING THESE SUBSCRIPTIONS



Description:

Discover how you can start offering AI subscriptions to customers and build an additional income opportunity.



7. BONUS SECTION



Create a visually attractive purple bonus section.



Heading:



EXCLUSIVE BONUSES



Include:



1. WEB DESIGN MASTERCLASS WITH AI

2. FACEBOOK ADS MASTERCLASS

3. HOW TO LAND CLIENTS MASTERCLASS



Use a clean checklist or stacked list design.



Make the bonus section visually prominent without making it look overcrowded.



8. FINAL CALL TO ACTION



Create a strong final conversion section.



Headline:



READY TO START ACCESSING AI TOOLS FOR LESS?



Supporting text:



Join our WhatsApp community today and learn how to access affordable AI subscriptions and explore opportunities in the AI digital economy.



Button:



JOIN THE WHATSAPP GROUP NOW



Connect to the exact WhatsApp group URL provided above.



Add a WhatsApp icon to the CTA button.



9. FACEBOOK PIXEL INTEGRATION SYSTEM



This is a very important requirement.



Create an integrations section inside the admin dashboard.



I want to be able to configure Facebook Pixel without editing source code.



Admin settings should include:



- Facebook Pixel ID input field.

- Enable/disable Facebook Pixel toggle.

- Save integration button.

- Test Pixel configuration status.

- Display whether the Pixel is configured or not.



IMPLEMENTATION:



When I enter my Facebook Pixel ID and enable it:



1. Dynamically initialize the Meta Pixel using the configured Pixel ID.

2. Track PageView whenever a visitor loads the landing page.

3. Track ViewContent when visitors view the main product content.

4. Track Lead when visitors click any WhatsApp CTA button.

5. Prevent duplicate initialization of the same Pixel.

6. Ensure the tracking script is not loaded when the integration is disabled.

7. Support tracking across mobile and desktop.

8. Preserve Facebook advertising URL parameters such as fbclid, utm_source, utm_campaign, utm_medium and utm_content for analytics.



Use Meta's official Pixel implementation approach.



IMPORTANT:

Do not fire Lead simply because somebody views the page. Fire it when they click the WhatsApp joining button. This represents an outbound WhatsApp join intent, not a confirmed group membership.



Include an option to configure Meta Pixel consent behaviour and respect applicable privacy requirements.



Keep the integration architecture extensible so Meta Conversions API can be added later through a secure Supabase Edge Function.



Never expose access tokens or secret credentials in frontend code.



10. ADMIN DASHBOARD



Create a separate protected admin route:



/admin



The admin dashboard must have a modern design consistent with the public landing page.



ADMIN AUTHENTICATION:



- Use Supabase Auth.

- Only authorized administrators can access the dashboard.

- Include login and logout.

- Protect admin routes.

- Do not allow public users to create administrator accounts.

- Use a secure admin role system.

- Enforce administrator permissions through database RLS policies, not just frontend route checks.



ADMIN DASHBOARD SIDEBAR:



1. Overview

2. Landing Page Editor

3. Integrations

4. Visitor Analytics

5. Campaign Settings

6. Admin Settings

7. Logout



A. Overview



Display dashboard statistics:



- Total landing page visitors.

- Total WhatsApp CTA clicks.

- Total PageViews.

- Total ViewContent events.

- Total Lead events.

- CTA conversion rate.

- Visitors today.

- Visitors this week.



Include attractive statistic cards and charts.



B. Landing Page Editor



Allow me to edit the following without touching code:



- Main headline.

- Supporting headline.

- Introductory badge.

- Main CTA text.

- CTA WhatsApp link.

- Benefit section headings and descriptions.

- Bonus section content.

- Countdown duration.

- Countdown visibility.

- Hero section visibility.

- AI logo marquee visibility.

- Final CTA section text.



Include Save Changes and Publish Changes buttons.



Changes should immediately reflect on the public landing page after successful publishing.



C. Integrations



Create a dedicated integrations management page.



Include:



Facebook Meta Pixel



- Pixel ID.

- Enable/disable toggle.

- Save settings.

- Test configuration.



Future integrations

Design the architecture to support additional integrations such as:



- Google Analytics 4.

- Google Tag Manager.

- Meta Conversions API.



Do not display integrations as active until properly configured.



D. Visitor Analytics



Track and store useful visitor information in Supabase.



Record:



- Visitor ID (anonymous random identifier).

- Landing page visit timestamp.

- Device category.

- Browser category where available.

- Referrer.

- UTM source.

- UTM medium.

- UTM campaign.

- UTM content.

- Facebook click ID (fbclid), where available.

- WhatsApp CTA click timestamp.

- CTA location (hero, middle or footer).



Create analytics charts for:



- Daily visitors.

- Daily CTA clicks.

- Conversion rate.

- Traffic sources.

- Device breakdown.

- Campaign performance.



Do not collect unnecessary sensitive personal information.



Use appropriate database policies and rate limiting to reduce spam and fraudulent event submissions.



E. Campaign Settings



Allow administrators to configure:



- Campaign name.

- Product price display.

- Main CTA destination.

- Countdown duration.

- Campaign status.

- Landing page publication status.



Default displayed price should be configurable.



11. SUPABASE DATABASE STRUCTURE



Create appropriate tables, including:



1. profiles

   

   - id

   - email

   - role

   - created_at



2. site_settings

   

   - id

   - setting_key

   - setting_value

   - updated_at



3. landing_page_content

   

   - id

   - section_key

   - content_json

   - is_published

   - updated_at



4. integrations

   

   - id

   - integration_name

   - configuration_json

   - is_enabled

   - updated_at



5. visitors

   

   - id

   - visitor_id

   - first_visit_at

   - last_visit_at

   - device_type

   - browser

   - referrer

   - utm_source

   - utm_medium

   - utm_campaign

   - utm_content

   - fbclid



6. tracking_events

   

   - id

   - visitor_id

   - event_name

   - event_location

   - event_metadata

   - created_at



7. campaigns

   

   - id

   - campaign_name

   - status

   - start_date

   - end_date

   - created_at



Add appropriate indexes and relationships.



SECURITY:



- Enable RLS on all relevant tables.

- Public visitors should only read published landing page content.

- Public visitors must not access admin settings or integrations.

- Only authorized admins can manage content and integrations.

- Use safe, validated public event ingestion.

- Never trust frontend-supplied administrator roles.

- Do not store Meta access tokens or other secrets in publicly readable tables.



12. PERFORMANCE AND SEO



Optimize the landing page for Facebook Ads traffic.



Requirements:



- Fast loading.

- Mobile-first design.

- Optimized images and logo assets.

- Lazy loading where appropriate.

- Good Core Web Vitals.

- Proper page title and meta description.

- Open Graph metadata.

- Responsive typography.

- Avoid unnecessary scripts.

- Ensure Facebook Pixel does not block page rendering.



Suggested page title:



How to Buy ChatGPT Plus Cheaply & Other AI Subscriptions



Suggested meta description:



Learn how to access affordable AI subscriptions, get practical video training, receive support and explore AI subscription reselling opportunities.



13. FINAL IMPLEMENTATION REQUIREMENTS



Do not build a static prototype.



Build a fully functional application connected to my external Supabase project.



Before considering the project complete:



1. Ensure the public landing page works.

2. Ensure the admin login works.

3. Ensure admin authentication and authorization are secure.

4. Ensure landing page content is dynamically loaded from Supabase.

5. Ensure admin changes update the public landing page.

6. Ensure Facebook Pixel can be configured from the admin dashboard.

7. Ensure PageView, ViewContent and Lead events work correctly.

8. Ensure visitor analytics are stored correctly.

9. Ensure all WhatsApp CTA buttons use my supplied group link.

10. Ensure the countdown works and persists after refreshing.

11. Test all layouts on mobile.

12. Fix all console errors and broken functionality.



Build this in logical phases if necessary, but maintain one consistent project architecture.



Do not replace functional backend requirements with mock data.



Start by building the public landing page and the database architecture, then implement authentication, the admin dashboard, integrations and analytics.



At the end, provide clear instructions for connecting my external Supabase project and deploying the application.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f8aefedc-c7ff-46a0-930a-abdd3869b3f4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

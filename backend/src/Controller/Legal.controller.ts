import { Controller, Get, Header } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

const COMMON_STYLES = `
  :root {
    --bg: #09090b;
    --card: #18181b;
    --border: #27272a;
    --text: #f4f4f5;
    --text-muted: #a1a1aa;
    --accent: #38bdf8;
    --accent-glow: rgba(56, 189, 248, 0.15);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    line-height: 1.65;
    background-color: var(--bg);
    color: var(--text);
    padding: 40px 20px 80px;
  }
  .container {
    max-width: 840px;
    margin: 0 auto;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 44px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.4);
  }
  .brand-badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 9999px;
    background: var(--accent-glow);
    border: 1px solid rgba(56, 189, 248, 0.3);
    color: var(--accent);
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 16px;
  }
  h1 { font-size: 32px; font-weight: 700; color: #fff; margin-bottom: 8px; }
  .last-updated { color: var(--text-muted); font-size: 14px; margin-bottom: 32px; border-bottom: 1px solid var(--border); padding-bottom: 20px; }
  h2 { font-size: 20px; font-weight: 600; color: #fff; margin-top: 32px; margin-bottom: 12px; }
  h3 { font-size: 16px; font-weight: 600; color: #e4e4e7; margin-top: 20px; margin-bottom: 8px; }
  p, li { color: #d4d4d8; font-size: 15px; margin-bottom: 12px; }
  ul { padding-left: 22px; margin-bottom: 16px; }
  li { margin-bottom: 6px; }
  a { color: var(--accent); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .highlight-box {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid var(--border);
    border-left: 3px solid var(--accent);
    padding: 16px 20px;
    border-radius: 8px;
    margin: 20px 0;
  }
  .contact-box {
    margin-top: 40px;
    padding: 24px;
    background: rgba(56, 189, 248, 0.05);
    border: 1px solid rgba(56, 189, 248, 0.2);
    border-radius: 12px;
  }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px; }
  th, td { border: 1px solid var(--border); padding: 12px; text-align: left; }
  th { background: rgba(255, 255, 255, 0.05); color: #fff; }
`;

@Controller({ path: "Legal", version: '1' })
@ApiTags("Legal")
export class LegalController {

  @Get('Privacy')
  @Header('Content-Type', 'text/html')
  getPrivacyPolicy() {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Privacy Policy - Flazly</title>
        <style>${COMMON_STYLES}</style>
      </head>
      <body>
        <div class="container">
          <span class="brand-badge">Legal Documentation</span>
          <h1>Privacy Policy</h1>
          <p class="last-updated">Effective Date: November 14, 2026 | Version 2026.1</p>

          <p>Flazly ("we", "us", or "our") operates the Instagram DM automation, AI sales assistant, and CRM software platform. This Privacy Policy describes how we collect, use, store, disclose, and protect personal data when you access or use our services.</p>

          <div class="highlight-box">
            <strong>Key Privacy Summary:</strong>
            We only access your Instagram account via official Meta Graph APIs with your explicit OAuth consent. We do not sell personal data. We do not use your customer conversation data to train public foundational AI models.
          </div>

          <h2>1. Information We Collect</h2>
          <h3>A. Account and Workspace Information</h3>
          <p>When you create an account or administer a workspace, we collect your name, business email address, company name, salted password hash, role credentials, and billing metadata.</p>

          <h3>B. Meta / Instagram Integration Data</h3>
          <p>When you connect an Instagram Professional or Creator account via Meta OAuth, we receive:</p>
          <ul>
            <li>Connected Facebook Page ID, Instagram Business Account ID, and account username.</li>
            <li>Page Access Tokens (stored encrypted at rest via AES-256).</li>
            <li>Inbound Direct Messages (DMs), comments, story mentions, and media context delivered via real-time Meta webhooks.</li>
          </ul>

          <h3>C. Technical & Diagnostic Data</h3>
          <p>We log IP addresses for security audit trails, failed login attempts (to prevent credential stuffing), browser user-agent strings, and diagnostic error logs.</p>

          <h2>2. How We Process & Use Data</h2>
          <p>We process collected data solely for legitimate SaaS business purposes:</p>
          <ul>
            <li>To synchronize Instagram direct messages and comments into your CRM dashboard in real time.</li>
            <li>To execute user-configured AI automated replies, FAQ responses, and lead scoring.</li>
            <li>To manage team seats, user permissions, and billing subscriptions.</li>
            <li>To monitor system integrity, token expiration, and prevent abusive or spam activity.</li>
          </ul>

          <h2>3. Artificial Intelligence & LLM Data Protection</h2>
          <p>When generating automated replies, conversation excerpts and configured business knowledge are processed via enterprise API endpoints provided by our AI infrastructure partners (such as <strong>Groq Inc.</strong>, <strong>OpenAI LLC</strong>, and <strong>Google Cloud / Gemini</strong>).</p>
          <div class="highlight-box">
            <strong>Zero AI Model Training Guarantee:</strong> Data sent to our LLM API partners is processed in stateless inference calls under commercial API terms. Customer inputs, prompts, and message contents are <strong>never</strong> used to train, retrain, or improve public foundational language models.
          </div>

          <h2>4. Data Retention & Deletion</h2>
          <p>We retain your data only for as long as necessary to provide active CRM services:</p>
          <ul>
            <li><strong>Active Account Data:</strong> Maintained for the duration of your active subscription.</li>
            <li><strong>Audit Logs & Security Records:</strong> Retained for 90 days, after which they are automatically pruned.</li>
            <li><strong>Error & Diagnostic Logs:</strong> Retained for 30 days.</li>
            <li><strong>Account Erasure:</strong> When an account is purged or Meta disconnects, all stored tokens, message history, and lead records are permanently wiped within our databases.</li>
          </ul>

          <h2>5. Your Rights Under GDPR, CCPA, and Global Privacy Laws</h2>
          <p>Regardless of your geographic location, we extend full privacy rights to all users:</p>
          <ul>
            <li><strong>Right of Access:</strong> You may request or export a complete machine-readable copy of your data at any time via Settings &gt; Export My Data.</li>
            <li><strong>Right to Rectification:</strong> You may correct profile information directly within your dashboard.</li>
            <li><strong>Right to Erasure ("Right to be Forgotten"):</strong> You may initiate complete self-serve data erasure under Settings &gt; Danger Zone &gt; Delete Account & Purge Data.</li>
            <li><strong>Right to Withdraw Consent:</strong> You may disconnect your Instagram integration or revoke Meta OAuth access at any moment.</li>
          </ul>

          <h2>6. Third-Party Subprocessors</h2>
          <p>We share personal data exclusively with vetted infrastructure subprocessors under strict data privacy obligations. Review our dedicated <a href="/subprocessors">Subprocessor Disclosure</a> for the active list of providers.</p>

          <div class="contact-box">
            <h3>Contact Our Privacy Office</h3>
            <p>For data privacy inquiries, DPO communications, or deletion requests, contact:</p>
            <p><strong>Flazly Privacy Team</strong><br>
            Email: <a href="mailto:app.flazly@gmail.com">app.flazly@gmail.com</a><br>
            Location: Bangalore, Karnataka, India</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  @Get('Terms')
  @Header('Content-Type', 'text/html')
  getTermsOfService() {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Terms of Service - Flazly</title>
        <style>${COMMON_STYLES}</style>
      </head>
      <body>
        <div class="container">
          <span class="brand-badge">Legal Agreement</span>
          <h1>Terms of Service</h1>
          <p class="last-updated">Effective Date: November 14, 2026 | Version 2026.1</p>

          <p>These Terms of Service ("Terms") constitute a legally binding agreement between you ("Customer", "User", or "you") and Flazly ("Flazly", "we", "us", or "our") governing your access to and use of our SaaS platform, APIs, and website.</p>

          <h2>1. Eligibility & Age Requirements</h2>
          <p>The Service is designed strictly for commercial, business, creator, and agency use. You must be at least 18 years of age (or the legal age of majority in your jurisdiction) to register for and use Flazly. By registering, you warrant that you possess the legal authority to bind yourself or the organization you represent.</p>

          <h2>2. Account Responsibilities & Security</h2>
          <p>You are responsible for maintaining the confidentiality of your login credentials and two-factor authentication tokens. You agree to notify us immediately of any unauthorized account access. Flazly cannot and will not be liable for any loss or damage arising from your failure to safeguard your credentials.</p>

          <h2>3. Meta Platform & Developer Policy Compliance</h2>
          <p>Our automation relies on authorized integration with the Meta Graph API. As a condition of using Flazly:</p>
          <ul>
            <li>You agree to comply with all applicable Meta Platform Terms, Instagram Community Guidelines, and Developer Policies.</li>
            <li>You shall not use Flazly for bulk spam, unsolicited commercial messaging, fraudulent communications, or harassment.</li>
            <li>You represent that you are the lawful owner or authorized administrator of the connected Instagram professional accounts.</li>
            <li>We are not responsible for any enforcement action, account suspension, or API restriction imposed upon your account by Meta due to policy violations.</li>
          </ul>

          <h2>4. AI Automation Disclaimers & Customer Responsibility</h2>
          <p>Flazly provides AI-assisted response generation and lead qualification tools. Because Large Language Models generate text probabilistically:</p>
          <ul>
            <li>You maintain ultimate oversight and control over automated replies sent to your end customers.</li>
            <li>You agree to configure your Knowledge Base, Playbook rules, and working hours accurately.</li>
            <li>Flazly provides automated suppression and human-agent handoff features; your team is expected to monitor conversations where human intervention is warranted.</li>
            <li>Flazly disclaims all liability for customer misunderstandings, price misquotes, or commitments made by the AI engine outside your documented product catalog.</li>
          </ul>

          <h2>5. Subscriptions, Auto-Renewal & Cancellation</h2>
          <p>Certain tiers of Flazly are billed on a recurring monthly subscription basis.</p>
          <ul>
            <li><strong>14-Day Free Trial:</strong> New workspaces receive a 14-day free trial on eligible tiers without requiring a credit card.</li>
            <li><strong>Recurring Billing & Auto-Renewal:</strong> Paid subscriptions automatically renew each month on the designated billing date unless cancelled prior to renewal. Applicable charges will be processed using your saved payment method via our authorized payment gateway (Razorpay).</li>
            <li><strong>Taxes:</strong> All subscription prices are stated exclusive of applicable taxes (such as GST), which are calculated and added at checkout where legally required.</li>
            <li><strong>Cancellation:</strong> You may cancel your subscription at any time via your dashboard under Billing. Cancellation halts future charges; your workspace retains full access to paid features until the end of your prepaid billing period.</li>
            <li><strong>Refunds:</strong> Detailed eligibility and refund terms are governed by our dedicated <a href="/refund">Refund Policy</a>.</li>
          </ul>

          <h2>6. Intellectual Property & License</h2>
          <p>Flazly retains all right, title, and interest in and to the platform, including codebase, user interfaces, branding, and proprietary algorithms. You are granted a limited, non-exclusive, non-transferable, revocable license to access and use the Service for internal business operations during your subscription term.</p>

          <h2>7. Limitation of Liability</h2>
          <p>To the maximum extent permitted by applicable law, Flazly, its officers, directors, employees, and suppliers shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, goodwill, or service interruption, arising out of or related to your use of the Service.</p>

          <h2>8. Governing Law & Dispute Resolution</h2>
          <p>These Terms shall be governed by and construed in accordance with the substantive laws of India, without regard to conflict of law principles. Any legal dispute or proceeding shall be subject to the exclusive jurisdiction of the competent courts in Bangalore, Karnataka, India.</p>

          <h2>9. Intellectual Property & Copyright Notice</h2>
          <p>Flazly respects the intellectual property rights of others. If you believe your copyrighted material has been infringed, please send a written notice to <a href="mailto:app.flazly@gmail.com">app.flazly@gmail.com</a> containing: identification of the copyrighted work, location of the infringing content, and your authorized contact information. Note that Flazly has not designated an agent with the US Copyright Office under 17 U.S.C. § 512(c); all notices are processed directly by our legal team.</p>

          <div class="contact-box">
            <h3>Contact Us Regarding Terms</h3>
            <p>For questions or notices regarding these Terms, contact us at <a href="mailto:app.flazly@gmail.com">app.flazly@gmail.com</a>.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  @Get('Refund')
  @Header('Content-Type', 'text/html')
  getRefundPolicy() {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Refund & Cancellation Policy - Flazly</title>
        <style>${COMMON_STYLES}</style>
      </head>
      <body>
        <div class="container">
          <span class="brand-badge">Billing Transparency</span>
          <h1>Refund & Cancellation Policy</h1>
          <p class="last-updated">Effective Date: November 14, 2026 | Version 2026.1</p>

          <p>At Flazly, we believe in straightforward, transparent pricing with no hidden charges. This Refund & Cancellation Policy outlines the rules governing subscriptions, trial periods, cancellations, and billing adjustments.</p>

          <h2>1. 14-Day Free Evaluation Period</h2>
          <p>We provide a 14-day free trial on our Pro plans so you can evaluate Flazly in your production Instagram workflow before making a financial commitment. <strong>No credit card is required to begin your trial</strong>, ensuring zero risk of accidental or surprise charges.</p>

          <h2>2. Subscription Cancellation Rules</h2>
          <p>You have the absolute right to cancel your subscription at any time without penalty or friction:</p>
          <ul>
            <li><strong>Self-Serve Cancellation:</strong> Navigate to <strong>Billing &gt; Cancel Subscription</strong> directly in your dashboard. No sales calls or mandatory retention barriers are required.</li>
            <li><strong>Access After Cancellation:</strong> When you cancel, your subscription remains fully functional until the conclusion of your current paid billing period. You will never be billed again unless you manually re-subscribe.</li>
            <li><strong>Transition to Free Plan:</strong> At the end of the billing period, your workspace transitions automatically to our Free tier with no data loss.</li>
          </ul>

          <h2>3. Refund Eligibility & Exceptions</h2>
          <p>Because Flazly is a digital SaaS platform incurring immediate infrastructure, Meta API routing, and LLM GPU compute costs upon usage:</p>
          <ul>
            <li><strong>Standard Recurring Fees:</strong> Monthly subscription fees are generally non-refundable once the billing period has commenced and services have been utilized.</li>
            <li><strong>Duplicate or Incorrect Charges:</strong> If an administrative error or technical failure results in duplicate billing, we will issue a 100% full refund immediately upon verification.</li>
            <li><strong>Service Outages:</strong> If a persistent technical defect on our end prevents core functionality for more than 48 consecutive hours, you may request a pro-rated credit or refund for the affected period.</li>
          </ul>

          <h2>4. Dispute Resolution & Chargebacks</h2>
          <p>We encourage customers to contact our support team at <a href="mailto:app.flazly@gmail.com">app.flazly@gmail.com</a> before initiating a payment dispute or chargeback with your bank. We resolve legitimate billing discrepancies within 2-3 business days.</p>

          <div class="contact-box">
            <h3>Billing Support Inquiries</h3>
            <p>To request a billing review or refund assessment, please email:</p>
            <p><strong>Flazly Billing Team</strong><br>
            Email: <a href="mailto:app.flazly@gmail.com">app.flazly@gmail.com</a><br>
            Subject Line: Billing Review Request - [Workspace Name]</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  @Get('Subprocessors')
  @Header('Content-Type', 'text/html')
  getSubprocessors() {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Subprocessor Disclosure - Flazly</title>
        <style>${COMMON_STYLES}</style>
      </head>
      <body>
        <div class="container">
          <span class="brand-badge">Vendor Transparency</span>
          <h1>Subprocessor Disclosure</h1>
          <p class="last-updated">Last Updated: November 14, 2026 | Version 2026.1</p>

          <p>To deliver our AI-driven CRM and Instagram automation services, Flazly engages select third-party service providers ("Subprocessors"). Each subprocessor undergoes rigorous review for data protection, security controls, and adherence to international privacy standards (including GDPR and CCPA).</p>

          <table>
            <thead>
              <tr>
                <th>Provider & Entity</th>
                <th>Service Provided</th>
                <th>Processing Purpose</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Meta Platforms, Inc. / Meta Platforms Ireland</strong></td>
                <td>Instagram Graph API</td>
                <td>Ingesting and sending DMs, comments, and story webhooks</td>
                <td>USA / Ireland</td>
              </tr>
              <tr>
                <td><strong>Groq, Inc.</strong></td>
                <td>LPU AI Inference Engine</td>
                <td>Real-time message intent classification and response drafting (No model training)</td>
                <td>USA</td>
              </tr>
              <tr>
                <td><strong>OpenAI, LLC</strong></td>
                <td>Language Model API</td>
                <td>Complex reasoning and automated reply generation (Enterprise zero-retention)</td>
                <td>USA</td>
              </tr>
              <tr>
                <td><strong>Google LLC</strong></td>
                <td>OAuth & Gemini AI API</td>
                <td>User identity authentication and optional LLM response processing</td>
                <td>USA / Global</td>
              </tr>
              <tr>
                <td><strong>Razorpay Software Private Limited</strong></td>
                <td>Payment Gateway & Invoicing</td>
                <td>PCI-DSS compliant subscription billing and transaction processing</td>
                <td>India</td>
              </tr>
            </tbody>
          </table>

          <div class="highlight-box">
            <strong>Subprocessor Updates:</strong> Flazly maintains strict control over third-party data processing. Users are notified of any material changes to this subprocessor roster at least 30 days prior to new processing activities.
          </div>

          <div class="contact-box">
            <h3>Inquiries</h3>
            <p>For questions concerning our vendor compliance or data processing agreements, email <a href="mailto:app.flazly@gmail.com">app.flazly@gmail.com</a>.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

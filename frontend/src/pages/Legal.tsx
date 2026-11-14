import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

interface LegalPageProps {
  activeTab: 'privacy' | 'terms' | 'deletion' | 'refund' | 'subprocessors';
}

const PrivacyContent: React.FC = () => (
  <>
    <h1>Privacy Policy</h1>
    <p className="text-xs text-zinc-500 mb-6">Last Updated: November 14, 2026 | Version 2026.1</p>
    
    <section>
      <h2>1. Overview & Commitment to Privacy</h2>
      <p>
        At Flazly ("we", "us", "our"), we build automation and customer relationship management (CRM) solutions for professional Instagram creators, agencies, and e-commerce businesses. We value your trust and are committed to protecting the privacy, security, and integrity of your personal information, as well as the data processed through our application.
      </p>
      <p>
        This Privacy Policy explains how Flazly collects, stores, processes, shares, and protects your information, and how we handle data from Meta (Facebook and Instagram) APIs and third-party AI services. By using our platform, you consent to the data practices described in this policy.
      </p>
    </section>

    <section>
      <h2>2. Meta API Integration & Data Authority</h2>
      <p>
        Flazly integrates with the official Meta Graph API (Instagram Messaging API) to provide unified CRM inboxes, lead routing, and automated reply flows. In compliance with Meta Platform Terms and Developer Policies:
      </p>
      <ul>
        <li><strong>Authorized Access Only:</strong> We access your Instagram messaging data solely after you explicitly authorize access using official Meta OAuth dialogs.</li>
        <li><strong>No Unauthorized Storage:</strong> We do not permanently hoard raw conversational message histories. Inbound webhook payloads are processed in real time, categorized, and structured lead metadata is stored for your CRM pipeline.</li>
        <li><strong>Strict Purpose Limitation:</strong> We only request permissions necessary to deliver our CRM and automation features. We do not sell, rent, or trade any customer data accessed via Meta APIs to third parties.</li>
        <li><strong>Access Token Protection:</strong> All Facebook Page and Instagram access tokens are encrypted at rest using AES-256 encryption.</li>
      </ul>
    </section>

    <section>
      <h2>3. The Information We Collect</h2>
      <p>
        We collect data to provide, improve, and optimize our services. This collection falls into the following categories:
      </p>
      <h3>A. Account Registration Information</h3>
      <p>
        When you register for an account, we collect your name, business email address, company name, salted password hash, organization role, and compliance consent records (timestamp and version of accepted terms).
      </p>
      <h3>B. Connected Platform Metadata</h3>
      <p>
        To authorize message flow, we collect access tokens, page IDs, and connected Instagram account handles. These credentials remain encrypted at rest.
      </p>
      <h3>C. Incoming Messaging Metadata</h3>
      <p>
        Through Meta Webhooks, we receive information about direct messages, comments, and story replies sent to your connected account, including sender username, timestamp, message text, and story context. This text is processed by our AI core to execute automated response workflows.
      </p>
      <h3>D. Operational Logs</h3>
      <p>
        We capture operational diagnostics including interaction counts, automation trigger success rates, and token health status.
      </p>
    </section>

    <section>
      <h2>4. How We Use Collected Information</h2>
      <p>
        We use the collected data for specific, limited business purposes:
      </p>
      <ul>
        <li><strong>SaaS Delivery:</strong> To operate your account, synchronize your DMs and comments with the web inbox, and route messages to team members.</li>
        <li><strong>Workflow Automation:</strong> To trigger automated replies based on user-defined keywords, FAQ databases, and our AI sales assistant.</li>
        <li><strong>Lead Scoring:</strong> To qualify prospective buyers and update lead status (New, Hot, Qualified) according to your business rules.</li>
        <li><strong>Security & Abuse Prevention:</strong> To monitor system availability, detect unauthorized login attempts, and prevent spam.</li>
      </ul>
    </section>

    <section>
      <h2>5. Artificial Intelligence Processing & Zero Model Training Guarantee</h2>
      <p>
        To generate natural, context-aware automated replies, message text is processed through enterprise API endpoints provided by our vetted AI infrastructure partners: <strong>Groq, Inc.</strong>, <strong>OpenAI, LLC</strong>, and <strong>Google Cloud (Gemini)</strong>.
      </p>
      <div className="p-4 my-4 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 text-sm leading-relaxed">
        <strong>Strict Privacy Commitment:</strong> Flazly connects to AI providers exclusively through paid enterprise API services. Under these agreements, <strong>your customer data, prompts, and conversation content are never used to train, retrain, or improve public foundational AI models</strong>.
      </div>
    </section>

    <section>
      <h2>6. Data Security & Storage</h2>
      <p>
        We employ robust technical and administrative security measures:
      </p>
      <ul>
        <li><strong>Encryption:</strong> All data in transit is encrypted using Transport Layer Security (TLS 1.3), and sensitive secrets (OAuth tokens, API keys) are encrypted at rest using AES-256.</li>
        <li><strong>Access Controls:</strong> Role-based access controls (RBAC) restrict team member access to sensitive account configurations.</li>
        <li><strong>System Auditing:</strong> Regular automated security scanning, container auditing, and database vulnerability checks.</li>
      </ul>
    </section>

    <section>
      <h2>7. Data Retention Limits & Automated Deletion</h2>
      <p>
        We retain your information only as long as your account remains active or as needed to provide our services:
      </p>
      <ul>
        <li><strong>Account & CRM Records:</strong> Stored while your workspace remains active.</li>
        <li><strong>Diagnostic Error Logs:</strong> Automatically pruned and permanently deleted after 30 days.</li>
        <li><strong>Security Audit Trails:</strong> Retained for 90 days for compliance and incident investigation.</li>
        <li><strong>Instagram Disconnection:</strong> When you disconnect an Instagram page, all access tokens and active webhook listeners for that page are immediately revoked.</li>
      </ul>
    </section>

    <section>
      <h2>8. Your Legal Rights (GDPR & CCPA Compliance)</h2>
      <p>
        Regardless of your geographic jurisdiction, Flazly extends complete data privacy rights:
      </p>
      <ul>
        <li><strong>Right of Access & Portability:</strong> You may download a complete machine-readable JSON export of your personal data at any time via <strong>Settings &gt; Export My Data</strong>.</li>
        <li><strong>Right to Rectification:</strong> You may correct inaccurate profile data directly in your account settings.</li>
        <li><strong>Right to Erasure ("Right to be Forgotten"):</strong> You may permanently purge your account and all associated workspace data via <strong>Settings &gt; Delete Account & Purge Data</strong>.</li>
        <li><strong>Right to Opt-Out of Marketing:</strong> You may withdraw marketing consent anytime using the unsubscribe link in promotional emails or within your account settings.</li>
      </ul>
    </section>

    <section>
      <h2>9. Subprocessors</h2>
      <p>
        We do not sell personal data. We share information only with trusted infrastructure subprocessors necessary to operate the service. For full details on our providers, locations, and roles, see our <a href="/subprocessors" className="text-sky-400 hover:underline">Subprocessor Disclosure</a>.
      </p>
    </section>

    <section>
      <h2>10. Contact Us</h2>
      <p>
        If you have any questions, concerns, or requests regarding this Privacy Policy or data protection, please contact our Data Protection Office at:
      </p>
      <p className="font-semibold text-white mt-2">
        Email: <a href="mailto:app.flazly@gmail.com" className="text-sky-400">app.flazly@gmail.com</a><br />
        Location: Bangalore, Karnataka, India
      </p>
    </section>
  </>
);

const TermsContent: React.FC = () => (
  <>
    <h1>Terms of Service</h1>
    <p className="text-xs text-zinc-500 mb-6">Last Updated: November 14, 2026 | Version 2026.1</p>

    <section>
      <h2>1. Acceptance of Terms & Eligibility</h2>
      <p>
        By creating an account, accessing, or using Flazly ("Service"), you agree to be bound by these Terms of Service ("Terms") and our Privacy Policy. If you do not agree to these Terms, you may not access or use the Service.
      </p>
      <p>
        <strong>Age Requirement:</strong> The Service is intended exclusively for commercial, business, creator, and agency use. You must be at least 18 years of age (or the legal age of majority in your jurisdiction) to register for and use Flazly.
      </p>
    </section>

    <section>
      <h2>2. Description of Service</h2>
      <p>
        Flazly provides Instagram direct message automation, comment-to-DM triggers, AI sales assistance, and CRM pipeline management. The Service is provided "as is" and "as available". We reserve the right to modify, enhance, or discontinue features with reasonable notice where practical.
      </p>
    </section>

    <section>
      <h2>3. Meta Platform & Policy Compliance</h2>
      <p>
        Our Service operates via authorized integration with the Meta Graph API.
      </p>
      <ul>
        <li><strong>Compliance:</strong> You agree to use Flazly in strict compliance with all Meta Platform Terms, Instagram Community Guidelines, and Developer Policies.</li>
        <li><strong>Prohibited Messaging:</strong> You shall not use Flazly for bulk spam, unsolicited commercial messaging, harassing communications, deceptive phishing, or unlawful activities.</li>
        <li><strong>Account Integrity:</strong> You represent that you are the authorized administrator of the connected Instagram professional accounts. We are not liable for any restriction, rate limit, or suspension imposed on your Meta account by Meta.</li>
      </ul>
    </section>

    <section>
      <h2>4. User Accounts & Security</h2>
      <p>
        You are responsible for maintaining the confidentiality of your login credentials and two-factor authentication recovery codes. You agree to notify us immediately of any unauthorized use or security compromise of your account.
      </p>
    </section>

    <section>
      <h2>5. AI Automation Disclaimers & Customer Responsibility</h2>
      <p>
        Flazly provides automated reply workflows powered by Large Language Models.
      </p>
      <ul>
        <li><strong>Customer Oversight:</strong> You maintain supervisory responsibility for automated replies dispatched to your customers. You agree to maintain an accurate Knowledge Base and Product Catalog.</li>
        <li><strong>Probabilistic Output:</strong> You acknowledge that AI output is generated probabilistically. Flazly provides automated suppression and human-agent handoff controls so your team can intervene when complex inquiries occur.</li>
        <li><strong>No Binding Misrepresentations:</strong> Flazly disclaims liability for unintended AI output or commitments made outside your documented product catalog.</li>
      </ul>
    </section>

    <section>
      <h2>6. Subscription Billing, Auto-Renewal & Cancellations</h2>
      <p>
        Paid subscription tiers are billed on a recurring monthly basis.
      </p>
      <ul>
        <li><strong>14-Day Free Trial:</strong> We offer a 14-day free trial on Pro plans with no credit card required.</li>
        <li><strong>Auto-Renewal:</strong> Paid subscriptions automatically renew each month on your billing date unless cancelled prior to renewal. Applicable charges will be processed through our authorized payment processor (Razorpay).</li>
        <li><strong>Taxes:</strong> All subscription pricing is stated exclusive of applicable taxes (such as GST), which are calculated at checkout.</li>
        <li><strong>Frictionless Cancellation:</strong> You may cancel your subscription at any time directly from the Billing dashboard. Cancellation stops future charges; your plan remains fully active until the end of your prepaid billing period.</li>
        <li><strong>Refunds:</strong> Refund terms are governed by our dedicated <a href="/refund" className="text-sky-400 hover:underline">Refund Policy</a>.</li>
      </ul>
    </section>

    <section>
      <h2>7. Intellectual Property Rights</h2>
      <p>
        Flazly and its original logo, graphics, user interface design, and codebase are the exclusive property of Flazly and are protected by applicable intellectual property laws. You receive a limited, revocable, non-exclusive, non-transferable license to use the Service for your business operations.
      </p>
    </section>

    <section>
      <h2>8. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by applicable law, Flazly shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, goodwill, or third-party platform account status, resulting from your use of or inability to use the Service.
      </p>
    </section>

    <section>
      <h2>9. Governing Law & Jurisdiction</h2>
      <p>
        These Terms shall be governed and construed in accordance with the laws of India, without regard to conflict of law principles. Any dispute arising out of or related to these Terms shall be subject to the exclusive jurisdiction of the competent courts in Bangalore, Karnataka, India.
      </p>
    </section>

    <section>
      <h2>10. Copyright & Intellectual Property Takedown Policy</h2>
      <p>
        Flazly respects the intellectual property rights of others and responds to formal notices of alleged copyright infringement. If you believe your copyrighted work has been infringed by content processed through the Service, please deliver a notice to our copyright team at <a href="mailto:app.flazly@gmail.com" className="text-sky-400">app.flazly@gmail.com</a> including:
      </p>
      <ul>
        <li>Identification of the copyrighted work claimed to have been infringed.</li>
        <li>Identification of the infringing material and sufficient details to locate it.</li>
        <li>Your contact information (name, physical address, telephone number, and email).</li>
        <li>A good-faith statement that use of the material is not authorized by the copyright owner, agent, or law.</li>
        <li>A statement under penalty of perjury that your notice is accurate and you are authorized to act on behalf of the copyright owner.</li>
      </ul>
      <p className="text-xs text-zinc-400 mt-2">
        Note: Flazly has not formally designated a DMCA agent with the US Copyright Office under 17 U.S.C. § 512(c); however, we promptly investigate and act upon all legitimate intellectual property infringement notices.
      </p>
    </section>
  </>
);

const DeletionContent: React.FC = () => (
  <>
    <h1>Data Deletion Instructions</h1>
    <p className="text-xs text-zinc-500 mb-6">Last Updated: November 14, 2026 | Version 2026.1</p>

    <section>
      <h2>How to Manage and Delete Your Data</h2>
      <p>
        At Flazly, we respect your privacy and provide fully compliant, self-serve ways to revoke platform access and permanently delete all your data from our systems.
      </p>
    </section>

    <section>
      <h2>Option 1: Complete Account & Data Purge (In-App)</h2>
      <p>
        If you want to permanently delete your Flazly workspace and purge all databases containing your profile information, connected channels, and CRM logs:
      </p>
      <p>1. Log in to your <strong>Flazly Dashboard</strong>.</p>
      <p>2. Navigate to <strong>Settings</strong> &gt; <strong>Account Management</strong>.</p>
      <p>3. Under the "Danger Zone" section, click <strong>Delete Account & Purge Data</strong>.</p>
      <p>4. Confirm deletion. All access tokens, CRM logs, message metadata, and settings will be permanently and irreversibly purged from our servers within 10 minutes.</p>
    </section>

    <section>
      <h2>Option 2: Disconnect via Meta (Facebook / Instagram)</h2>
      <p>
        You can revoke Flazly's permissions to your Facebook and Instagram accounts directly through Meta's platform settings:
      </p>
      <p>1. Go to your Facebook profile's <strong>Settings & Privacy</strong> &gt; <strong>Settings</strong>.</p>
      <p>2. In the left-hand menu, click on <strong>Apps and Websites</strong>.</p>
      <p>3. Locate <strong>Flazly</strong> in the active list and click <strong>Remove</strong>.</p>
      <p>4. Check the box to confirm removal. This invalidates all API OAuth tokens instantly on Meta's side, triggering our automated deauthorization cleanup callback.</p>
    </section>

    <section>
      <h2>Option 3: Direct Email Request (Manual Purge)</h2>
      <p>
        If you are unable to access your dashboard or want to request a manual deletion of all personal data held by us, please submit a request to our data engineering team:
      </p>
      <ul>
        <li><strong>Email:</strong> <a href="mailto:app.flazly@gmail.com" className="text-sky-400">app.flazly@gmail.com</a></li>
        <li><strong>Subject Line:</strong> Data Deletion Request (Meta API)</li>
        <li><strong>Required Info:</strong> Please include your registered account email and your connected Instagram business handle.</li>
      </ul>
      <p>
        Upon receiving your email, we verify ownership of the account and process the full database deletion within 48 hours, returning a confirmation notice.
      </p>
    </section>
  </>
);

const RefundContent: React.FC = () => (
  <>
    <h1>Refund & Cancellation Policy</h1>
    <p className="text-xs text-zinc-500 mb-6">Last Updated: November 14, 2026 | Version 2026.1</p>

    <section>
      <h2>1. 14-Day Free Evaluation Period</h2>
      <p>
        We believe you should evaluate Flazly with your actual Instagram workflow before paying anything. We offer a <strong>14-day free trial on Pro plans with zero credit card required</strong> upfront. You will never be billed automatically at the end of the trial unless you explicitly choose to subscribe.
      </p>
    </section>

    <section>
      <h2>2. Subscription Cancellation Policy</h2>
      <p>
        We make cancellation easy, transparent, and completely self-service:
      </p>
      <ul>
        <li><strong>No Cancellation Fees:</strong> You can cancel your subscription at any time without penalty or hidden fees.</li>
        <li><strong>One-Click Cancellation:</strong> Navigate to <strong>Billing &gt; Cancel Subscription</strong> directly in your dashboard. You do not need to call or chat with a sales representative.</li>
        <li><strong>Access Until Cycle Ends:</strong> When you cancel, you retain full access to all paid features until the final day of your current paid billing period. After this date, your workspace transitions smoothly to our Free tier.</li>
      </ul>
    </section>

    <section>
      <h2>3. Refund Eligibility & Disputes</h2>
      <p>
        Because our service incurs real-time third-party computing and Meta API infrastructure costs upon activation:
      </p>
      <ul>
        <li><strong>Standard Subscriptions:</strong> Ongoing monthly subscription fees are non-refundable once the billing cycle has begun and service has been rendered.</li>
        <li><strong>Duplicate Charges & Billing Errors:</strong> If a technical glitch results in duplicate or erroneous billing, we will issue a full 100% refund immediately upon verification.</li>
        <li><strong>Service Outages:</strong> If a prolonged server outage attributable to our infrastructure prevents core automated messaging for more than 48 consecutive hours, you may request a pro-rated billing credit or refund for that period.</li>
      </ul>
    </section>

    <section>
      <h2>4. Contacting Billing Support</h2>
      <p>
        Before filing a dispute with your bank, please reach out to our billing team. We resolve valid billing concerns within 2-3 business days:
      </p>
      <p className="font-semibold text-white mt-2">
        Email: <a href="mailto:app.flazly@gmail.com" className="text-sky-400">app.flazly@gmail.com</a><br />
        Subject: Billing Assistance Request
      </p>
    </section>
  </>
);

const SubprocessorContent: React.FC = () => (
  <>
    <h1>Subprocessor Disclosure</h1>
    <p className="text-xs text-zinc-500 mb-6">Last Updated: November 14, 2026 | Version 2026.1</p>

    <section>
      <h2>Overview of Subprocessors</h2>
      <p>
        To provide scalable, reliable, and secure Instagram CRM and AI automation services, Flazly engages select third-party entities ("Subprocessors") to perform specific data processing functions. Each subprocessor is vetted for security, encryption standards, and GDPR/CCPA compliance.
      </p>
    </section>

    <section>
      <h2>List of Active Subprocessors</h2>
      <div className="overflow-x-auto my-6">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-zinc-700 text-zinc-300 font-semibold">
              <th className="py-3 px-4">Entity</th>
              <th className="py-3 px-4">Service</th>
              <th className="py-3 px-4">Purpose</th>
              <th className="py-3 px-4">Location</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800 text-zinc-400">
            <tr>
              <td className="py-3.5 px-4 font-medium text-white">Meta Platforms, Inc. / Ireland</td>
              <td className="py-3.5 px-4">Instagram Graph API</td>
              <td className="py-3.5 px-4">Ingesting DMs, comments, and story events via official webhooks</td>
              <td className="py-3.5 px-4">USA / Ireland</td>
            </tr>
            <tr>
              <td className="py-3.5 px-4 font-medium text-white">Groq, Inc.</td>
              <td className="py-3.5 px-4">LPU AI Inference</td>
              <td className="py-3.5 px-4">Ultra-low latency message intent classification and reply drafting (zero model training)</td>
              <td className="py-3.5 px-4">USA</td>
            </tr>
            <tr>
              <td className="py-3.5 px-4 font-medium text-white">OpenAI, LLC</td>
              <td className="py-3.5 px-4">Language Model API</td>
              <td className="py-3.5 px-4">Complex conversation summarization and customer support routing (zero model training)</td>
              <td className="py-3.5 px-4">USA</td>
            </tr>
            <tr>
              <td className="py-3.5 px-4 font-medium text-white">Google LLC</td>
              <td className="py-3.5 px-4">OAuth & Gemini API</td>
              <td className="py-3.5 px-4">User Google authentication and optional Gemini AI inference</td>
              <td className="py-3.5 px-4">USA / Global</td>
            </tr>
            <tr>
              <td className="py-3.5 px-4 font-medium text-white">Razorpay Software Pvt. Ltd.</td>
              <td className="py-3.5 px-4">Payment Gateway</td>
              <td className="py-3.5 px-4">PCI-DSS compliant subscription billing, invoice generation, and payment processing</td>
              <td className="py-3.5 px-4">India</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section>
      <h2>Subprocessor Updates & Policy</h2>
      <p>
        Flazly evaluates all subprocessors on a recurring basis. Whenever new subprocessors are engaged who process customer personal data, this disclosure page is updated and existing customers are notified.
      </p>
    </section>
  </>
);

const LegalPage: React.FC<LegalPageProps> = ({ activeTab }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <div className="legal-page flex-grow">
        <div className="background-decor">
          <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
        </div>

        <div className="legal-container">
          <article className="legal-content">
            {activeTab === 'privacy' && <PrivacyContent />}
            {activeTab === 'terms' && <TermsContent />}
            {activeTab === 'deletion' && <DeletionContent />}
            {activeTab === 'refund' && <RefundContent />}
            {activeTab === 'subprocessors' && <SubprocessorContent />}
          </article>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export const PrivacyPolicy: React.FC = () => <LegalPage activeTab="privacy" />;
export const TermsOfService: React.FC = () => <LegalPage activeTab="terms" />;
export const DataDeletion: React.FC = () => <LegalPage activeTab="deletion" />;
export const RefundPolicy: React.FC = () => <LegalPage activeTab="refund" />;
export const Subprocessors: React.FC = () => <LegalPage activeTab="subprocessors" />;

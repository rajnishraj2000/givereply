import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Privacy Policy — GiveReply",
  description: "Learn how GiveReply collects, uses, and safeguards your data and Instagram credentials.",
  alternates: {
    canonical: "/privacy",
  },
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20 text-foreground">
      <h1 className="text-3xl sm:text-4xl font-bold mb-8">Privacy Policy</h1>
      <div className="space-y-4 text-muted-foreground leading-relaxed">
        <p>Last updated: October 3, 2026</p>
        <p>This Privacy Policy describes how GiveReply (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) collects, uses, and discloses your information when you use our website and services at <strong>givereply.com</strong> (the &quot;Service&quot;). By using the Service, you agree to the collection and use of information in accordance with this Privacy Policy.</p>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">1. Information We Collect</h2>

        <h3 className="text-lg font-medium text-foreground mt-4 mb-2">1.1 Account Information</h3>
        <p>When you create an account, we collect:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li>Email address</li>
          <li>Name (if provided)</li>
          <li>Password (stored in hashed form)</li>
        </ul>

        <h3 className="text-lg font-medium text-foreground mt-4 mb-2">1.2 Instagram Account Data</h3>
        <p>When you connect your Instagram Professional or Business account via OAuth, we collect and store:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li><strong>Instagram User ID</strong> — Your Instagram Business Account ID, used to match incoming webhook events to your account</li>
          <li><strong>Username</strong> — Your Instagram handle, displayed in our dashboard</li>
          <li><strong>Profile Picture URL</strong> — Displayed in your dashboard</li>
          <li><strong>Access Token</strong> — A long-lived token issued by Meta, used to send Direct Messages and read comments on your behalf. Stored securely and encrypted at rest.</li>
        </ul>

        <h3 className="text-lg font-medium text-foreground mt-4 mb-2">1.3 Comment & Messaging Data</h3>
        <p>To provide our automation service, we process:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li><strong>Comments</strong> on your Instagram posts/reels — We receive these via Meta Webhooks to check against your configured automation keywords</li>
          <li><strong>Direct Messages</strong> — We send automated DMs on your behalf based on your automation rules. We log the message content, recipient, and delivery status.</li>
          <li><strong>Commenter/Recipient info</strong> — Instagram-scoped user ID and username of people who interact with your content, stored as contacts in your CRM.</li>
        </ul>

        <h3 className="text-lg font-medium text-foreground mt-4 mb-2">1.4 Usage & Analytics Data</h3>
        <p>We automatically collect basic usage data such as pages visited, feature usage, and error logs to improve the Service.</p>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">2. How We Use Your Data</h2>
        <p>We use the information we collect to:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li>Provide, operate, and maintain the Service</li>
          <li>Process Instagram comments and send automated Direct Messages as configured by you</li>
          <li>Store your contacts and message history for your CRM dashboard</li>
          <li>Process payments and manage your subscription</li>
          <li>Send you important notifications about your account or the Service</li>
          <li>Improve and develop new features</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">3. Data Sharing</h2>
        <p>We do <strong>not</strong> sell, rent, or trade your personal data. We share data only with:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li><strong>Meta/Instagram</strong> — To send DMs and read comments via the Instagram Graph API, as authorized by you</li>
          <li><strong>Supabase</strong> — Our database provider, for secure data storage</li>
          <li><strong>Upstash</strong> — For message queue processing and rate limiting</li>
          <li><strong>Razorpay</strong> — For payment processing (Pro plan only)</li>
          <li><strong>Cloudflare</strong> — For hosting and content delivery</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">4. Data Retention</h2>
        <p>We retain your data for as long as your account is active or as needed to provide the Service. Specifically:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li><strong>Account data</strong> — Retained until you delete your account</li>
          <li><strong>Message logs</strong> — Retained for 90 days, then automatically purged</li>
          <li><strong>Contact data</strong> — Retained until you delete your account or remove individual contacts</li>
          <li><strong>Instagram access tokens</strong> — Retained until you disconnect your Instagram account or delete your account</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground" id="data-deletion">5. Data Deletion</h2>
        <p>You can request deletion of your data in the following ways:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li><strong>In-App:</strong> Go to Dashboard → Settings → Delete Account. This permanently deletes all your data including workspaces, automations, contacts, message logs, and your account.</li>
          <li><strong>Via Instagram/Facebook:</strong> When you remove GiveReply from your Instagram or Facebook connected apps, we automatically receive a data deletion callback and remove all associated data.</li>
          <li><strong>Via Email:</strong> Contact us at <strong>givereplysupport@gmail.com</strong> to request data deletion. We will process your request within 30 days.</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">6. Security</h2>
        <p>We take the security of your data seriously:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li>All data is transmitted over HTTPS/TLS encryption</li>
          <li>Instagram access tokens are stored securely in our database</li>
          <li>Webhook payloads are verified using HMAC-SHA256 signature verification</li>
          <li>Payment processing is handled by PCI-compliant Razorpay — we never store card details</li>
          <li>API endpoints are protected with authentication and rate limiting</li>
        </ul>
        <p>While we strive to use commercially acceptable means to protect your data, no method of electronic storage or transmission is 100% secure.</p>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">7. Third-Party Services</h2>
        <p>Our Service integrates with Meta&apos;s Instagram API. Your use of Instagram is subject to <a href="https://www.facebook.com/privacy/policy/" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Meta&apos;s Privacy Policy</a>. We only access Instagram data that you explicitly authorize during the OAuth connection flow.</p>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">8. Children&apos;s Privacy</h2>
        <p>Our Service is not intended for anyone under the age of 18. We do not knowingly collect personal information from children under 18.</p>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">9. Changes to This Policy</h2>
        <p>We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the updated policy on this page and updating the &quot;Last updated&quot; date.</p>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">10. Contact Us</h2>
        <p>If you have any questions about this Privacy Policy or wish to exercise your data rights, contact us:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li><strong>Email:</strong> givereplysupport@gmail.com</li>
          <li><strong>Website:</strong> <a href="https://givereply.com" className="text-primary hover:underline">givereply.com</a></li>
        </ul>
      </div>
    </div>
  )
}

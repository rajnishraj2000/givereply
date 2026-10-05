import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Return and Refund Policy — GiveReply",
  description: "Read GiveReply's return and refund policy for Free and Pro subscription plans.",
  alternates: {
    canonical: "/refunds",
  },
}

export default function RefundPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20 text-foreground">
      <h1 className="text-3xl sm:text-4xl font-bold mb-8">Return and Refund Policy</h1>
      <div className="space-y-4 text-muted-foreground leading-relaxed">
        <p>At GiveReply, we value your satisfaction and strive to provide the best experience possible. Below are the terms for refunds and cancellations for our Free and Pro plans.</p>
        
        <h3 className="text-xl font-bold text-foreground mt-8 mb-4">1. Free Plan</h3>
        <ul className="list-disc pl-5 space-y-2">
          <li>The Free plan does not require payment and can be canceled or discontinued at any time without any obligation.</li>
          <li>Users on the Free plan can upgrade to a paid plan at any time.</li>
        </ul>

        <h3 className="text-xl font-bold text-foreground mt-8 mb-4">2. Pro Plan (Monthly/Annual)</h3>
        <ul className="list-disc pl-5 space-y-2">
          <li>You can cancel your Pro Plan subscription at any time.</li>
          <li><strong>Refund Policy:</strong> No refunds are provided for the current billing cycle. Once canceled, your subscription will not renew for the next billing cycle.</li>
          <li>Your access to premium features will remain active until the end of the current billing cycle.</li>
        </ul>

        <h3 className="text-xl font-bold text-foreground mt-8 mb-4">3. How to Cancel Your Subscription</h3>
        <p>To cancel your subscription, simply navigate to the Billing section in your dashboard and click "Cancel Subscription", or contact our support team at givereplysupport@gmail.com.</p>
        
        <h3 className="text-xl font-bold text-foreground mt-8 mb-4">4. Abuse of Refunds</h3>
        <p>We reserve the right to deny refunds to users who repeatedly subscribe and cancel to abuse the policy. Such accounts may also be subject to suspension.</p>
        
        <div className="mt-12 p-6 bg-secondary/50 rounded-xl border border-border">
          <h3 className="text-lg font-bold text-foreground mb-4">Contact Us</h3>
          <p className="mb-2">If you have any questions about our Returns and Refunds Policy, please contact us:</p>
          <ul className="space-y-2">
            <li><strong>By email:</strong> givereplysupport@gmail.com</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

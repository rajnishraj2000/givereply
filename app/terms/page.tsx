import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Terms and Conditions — GiveReply",
  description: "Read the terms and conditions for using GiveReply's Instagram automation service.",
  alternates: {
    canonical: "/terms",
  },
}

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20 text-foreground">
      <h1 className="text-3xl sm:text-4xl font-bold mb-8">Terms and Conditions</h1>
      <div className="space-y-4 text-muted-foreground leading-relaxed">
        <p><strong className="text-foreground">Welcome to GiveReply!</strong></p>
        <p>These terms and conditions outline the rules and regulations for the use of GiveReply's Website and Service.</p>
        <p>By accessing this website we assume you accept these terms and conditions. Do not continue to use GiveReply if you do not agree to take all of the terms and conditions stated on this page.</p>
        
        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">License</h2>
        <p>Unless otherwise stated, GiveReply and/or its licensors own the intellectual property rights for all material on GiveReply. All intellectual property rights are reserved. You may access this from GiveReply for your own personal use subjected to restrictions set in these terms and conditions.</p>
        <p>You must not:</p>
        <ul className="list-disc pl-5 space-y-1 mb-4">
          <li>Republish material from GiveReply</li>
          <li>Sell, rent or sub-license material from GiveReply</li>
          <li>Reproduce, duplicate or copy material from GiveReply</li>
          <li>Redistribute content from GiveReply</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">Content Liability</h2>
        <p>We shall not be held responsible for any content that appears on your Instagram account. You agree to protect and defend us against all claims that is rising on your Social Media. No messages should be sent that may be interpreted as libelous, obscene or criminal, or which infringes, otherwise violates, or advocates the infringement or other violation of, any third party rights.</p>
        
        <h2 className="text-xl font-semibold mt-8 mb-3 text-foreground">Publicity and Use of Name</h2>
        <p>By using our services, you grant GiveReply the right to use your name, logo, social media handle, profile image, and publicly available usage data for marketing and promotional purposes. If you prefer to opt out, you may contact us at givereplysupport@gmail.com.</p>
      </div>
    </div>
  )
}

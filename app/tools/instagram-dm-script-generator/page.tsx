"use client"

import { useState } from "react"
import Link from "next/link"
import { Sparkles, Copy, Check, ArrowRight, Wand2, MessageSquare, Shield, HelpCircle } from "lucide-react"
import { MarketingNav, MarketingFooter } from "@/components/marketing-shell"
import { FaqJsonLd } from "@/components/structured-data"

export default function DmScriptGeneratorPage() {
  const [goal, setGoal] = useState("lead_magnet")
  const [tone, setTone] = useState("friendly")
  const [keyword, setKeyword] = useState("GUIDE")
  const [offerName, setOfferName] = useState("Free Growth Checklist")
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)

  const templates: Record<string, Record<string, string[]>> = {
    lead_magnet: {
      friendly: [
        `Hey there! 🎉 So glad you commented for the ${offerName}!\n\nHere is your direct access link: {{LINK}}\n\nLet me know what you think after checking it out! 😊`,
        `Woohoo! Thanks for reaching out! 🙌\n\nI just pulled up your ${offerName}. You can grab it right here:\n👉 {{LINK}}\n\nEnjoy and hope it helps your journey!`,
        `Hey! As promised from my Reel, here is the ${offerName} you asked for:\n\n🔗 {{LINK}}\n\nSave this message so you can reference it anytime! 🚀`,
      ],
      direct: [
        `Here is your ${offerName} as requested:\n\n👉 {{LINK}}\n\nEverything you need is inside. Let me know if you run into any questions.`,
        `Thanks for commenting. Access the ${offerName} here:\n\n🔗 {{LINK}}\n\nBest of luck putting it into action!`,
        `Here is the direct link to the ${offerName}:\n\n{{LINK}}\n\nEnjoy the material!`,
      ],
      high_energy: [
        `YESS! 🔥 You made the right move grabbing this!\n\nHere is your VIP link to the ${offerName}:\n🚀 {{LINK}}\n\nGo crush it and tag me when you see results! 💪`,
        `Boom! 💥 Here it is!\n\nGrab your ${offerName} right here before anyone else:\n👉 {{LINK}}\n\nCan't wait to see your transformation!`,
        `LET'S GO! 🚀 So hyped to share this with you.\n\nYour ${offerName} is ready right here:\n🔗 {{LINK}}\n\nDive in now while it's fresh!`,
      ],
      urgent: [
        `Hey! Here is your access to the ${offerName}:\n\n👉 {{LINK}}\n\n⚠️ Heads up: This link is active for a limited time, so be sure to download or bookmark it today!`,
        `Thanks for commenting! You unlocked the ${offerName}:\n\n🔗 {{LINK}}\n\nMake sure to grab your copy now before this free access period ends.`,
        `Here is the ${offerName} you requested:\n\n{{LINK}}\n\nEnjoy it while it's still available! ⏳`,
      ],
    },
    product_sale: {
      friendly: [
        `Hey! 🎉 Super excited you're interested in ${offerName}!\n\nHere's the link with all the details and special pricing:\n👉 {{LINK}}\n\nFeel free to ask me any questions right here in this chat!`,
        `Thanks for checking out ${offerName}! 🙌\n\nYou can explore everything that's included and get started here:\n🔗 {{LINK}}\n\nI'm right here if you need help deciding.`,
        `Hey there! As promised on my post, here is the link to ${offerName}:\n\n👉 {{LINK}}\n\nCan't wait to have you join us! 😊`,
      ],
      direct: [
        `Here is the direct link to ${offerName}:\n\n🔗 {{LINK}}\n\nIncludes instant access and all bonuses. Reply here if you have questions.`,
        `Thanks for your interest. You can review ${offerName} and secure your spot here:\n\n👉 {{LINK}}`,
        `Access ${offerName} here:\n\n{{LINK}}\n\nLet me know if you need any assistance with checkout.`,
      ],
      high_energy: [
        `You're gonna LOVE this! 🔥\n\nHere is your private link to grab ${offerName}:\n🚀 {{LINK}}\n\nLet's get this done! 💪`,
        `Ready to take things to the next level? 💥\n\nHere's the link to ${offerName}:\n👉 {{LINK}}\n\nSee you on the inside!`,
        `BOOM! 🎉 Thank you for asking about ${offerName}!\n\nHere is your instant access link:\n🔗 {{LINK}}\n\nLet's do this!`,
      ],
      urgent: [
        `Hey! Here is the link to ${offerName}:\n\n👉 {{LINK}}\n\n⏰ Reminder: The special discount code is closing soon, so make sure to check it out today!`,
        `Thanks for commenting! Grab ${offerName} before spots fill up:\n\n🔗 {{LINK}}\n\nLimited availability remaining!`,
        `Here is your access link to ${offerName}:\n\n{{LINK}}\n\n⚠️ Discount expires shortly!`,
      ],
    },
    coaching: {
      friendly: [
        `Hey! 👋 So happy you reached out about ${offerName}!\n\nYou can view my calendar and pick a time that works best for you here:\n👉 {{LINK}}\n\nLooking forward to speaking with you!`,
        `Thanks for commenting! 🙌\n\nI'd love to chat about your goals. Here is the link to book your session:\n🔗 {{LINK}}\n\nTalk soon!`,
        `Hey there! Here's the link to learn more and book your spot for ${offerName}:\n\n👉 {{LINK}}\n\nExcited to connect!`,
      ],
      direct: [
        `Here is the booking link for ${offerName}:\n\n👉 {{LINK}}\n\nSelect a time that suits your schedule. Talk soon.`,
        `Thanks for reaching out. You can schedule your call here:\n\n🔗 {{LINK}}`,
        `Schedule your ${offerName} session here:\n\n{{LINK}}\n\nPlease fill out the short form before our call.`,
      ],
      high_energy: [
        `YES! So pumped to connect with you! 🔥\n\nGrab a slot on my personal calendar here:\n🚀 {{LINK}}\n\nLet's build something massive together!`,
        `Let's make this happen! 💥\n\nBook your 1-on-1 session right here:\n👉 {{LINK}}\n\nCan't wait to dive into your business!`,
        `Ready to scale? 🚀\n\nPick your time slot here:\n🔗 {{LINK}}\n\nLet's get to work!`,
      ],
      urgent: [
        `Hey! Here is the link to book ${offerName}:\n\n👉 {{LINK}}\n\n⚠️ I only take on 3 new clients this month, so grab a slot before the calendar closes!`,
        `Thanks for reaching out! Book here:\n\n🔗 {{LINK}}\n\nSpots are nearly fully booked for this week.`,
        `Here is the calendar link:\n\n{{LINK}}\n\nLast few consultation slots remaining!`,
      ],
    },
  }

  const currentCategory = templates[goal] || templates.lead_magnet
  const activeScripts = currentCategory[tone] || currentCategory.friendly

  function copyToClipboard(text: string, idx: number) {
    navigator.clipboard.writeText(text)
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 2000)
  }

  const faqs = [
    {
      q: "What makes a high-converting Instagram comment-to-DM script?",
      a: "Deliver the promised link in the very first message, match the casual tone of your Reel, and keep your CTA clear without multi-step qualification questions upfront.",
    },
    {
      q: "What comment trigger keywords work best on Instagram Reels?",
      a: "Short, punchy 1-word keywords like LINK, GUIDE, FREE, CODE, or ACCESS maximize comment velocity and avoid typos.",
    },
    {
      q: "Can I automate these DM scripts automatically when people comment?",
      a: "Yes. Paste any generated script into GiveReply, set your trigger keyword, and GiveReply replies publicly and DMs commenters automatically within seconds via the official Meta Graph API.",
    },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <FaqJsonLd faqs={faqs} />
      <MarketingNav ctaLabel="Automate Free" />

      <main className="flex-1">
      {/* Header */}
      <section className="pt-14 pb-8 px-6 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border border-border bg-card text-blue-600 dark:text-blue-400 text-xs font-mono font-semibold mb-4">
          <Wand2 className="size-3.5" /> 100% FREE CREATOR TOOL
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Instagram DM Script Generator
        </h1>
        <p className="mt-4 text-sm sm:text-base text-muted-foreground">
          Generate high-converting direct message templates for your Instagram Reels & post automations. Customize your goal and tone, then copy in 1 click.
        </p>
      </section>

      {/* Generator Tool Card */}
      <section className="px-6 pb-16 max-w-4xl mx-auto w-full">
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Goal Selector */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                1. What is your goal?
              </label>
              <select
                value={goal}
                onChange={e => setGoal(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-border bg-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="lead_magnet">Free Lead Magnet / Guide / Ebook</option>
                <option value="product_sale">Course or Digital Product Sale</option>
                <option value="coaching">1-on-1 Coaching / Call Booking</option>
              </select>
            </div>

            {/* Tone Selector */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                2. Choose your brand tone
              </label>
              <select
                value={tone}
                onChange={e => setTone(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-border bg-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="friendly">Friendly & Casual 😊</option>
                <option value="direct">Direct & Value-Packed 🎯</option>
                <option value="high_energy">High Energy Creator Style 🔥</option>
                <option value="urgent">Urgent & Time-Limited ⏳</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                3. Name of your offer / guide
              </label>
              <input
                type="text"
                value={offerName}
                onChange={e => setOfferName(e.target.value)}
                placeholder="e.g. 5-Day Workout Guide"
                className="w-full h-11 px-3 rounded-lg border border-border bg-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                4. Trigger keyword for comments
              </label>
              <input
                type="text"
                value={keyword}
                onChange={e => setKeyword(e.target.value.toUpperCase())}
                placeholder="e.g. WORKOUT"
                className="w-full h-11 px-3 rounded-lg border border-border bg-secondary/30 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Generated Outputs */}
          <div className="pt-6 border-t border-border space-y-4">
            <h3 className="text-sm font-semibold flex items-center justify-between">
              <span>Generated High-Converting DM Scripts</span>
              <span className="text-xs text-muted-foreground font-normal">Click any script to copy</span>
            </h3>

            <div className="space-y-3">
              {activeScripts.map((script, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-secondary/40 border border-border/80 hover:border-primary/50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
                >
                  <pre className="font-sans text-xs sm:text-sm whitespace-pre-wrap leading-relaxed text-foreground/90 flex-1">
                    {script}
                  </pre>
                  <button
                    onClick={() => copyToClipboard(script, idx)}
                    className="shrink-0 px-3 py-1.5 rounded-md bg-secondary border border-border text-xs font-medium flex items-center gap-1.5 hover:bg-primary hover:text-primary-foreground transition-all"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="size-3.5 text-green-500" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" /> Copy Script
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* In-tool Conversion Banner */}
          <div className="mt-8 p-5 rounded-xl border border-border bg-secondary/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-bold text-sm text-foreground">Want to automate this script when someone comments &quot;{keyword}&quot;?</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                GiveReply sends this message instantly to your commenters on autopilot. Free for 1,000 DMs/month.
              </p>
            </div>
            <Link
              href="/signup"
              className="shrink-0 h-10 px-5 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              Automate with GiveReply <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* SEO Explanatory Guide */}
      <section className="py-10 px-6 max-w-4xl mx-auto w-full border-t border-border">
        <h2 className="text-2xl font-bold mb-4">How to Write Instagram DM Automation Scripts that Convert</h2>
        <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            When someone comments on your Instagram Reel, their attention span is at its absolute peak. To convert that comment into a click or sale, follow these 3 golden rules:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong className="text-foreground">Deliver the link immediately:</strong> Don&apos;t ask 5 qualification questions before giving them what they asked for. Give the link in the first message.</li>
            <li><strong className="text-foreground">Keep it warm and human:</strong> Avoid robotic &quot;Thank you for contacting customer support&quot; corporate jargon. Talk like a creator chatting with a friend.</li>
            <li><strong className="text-foreground">Add a simple Follow-Up:</strong> On Pro, schedule a follow-up DM 2 hours or 24 hours later (e.g. &quot;Hey! Did you get a chance to check the link?&quot;) to recover missed clicks.</li>
          </ul>
        </div>
      </section>

      {/* AEO FAQ Section */}
      <section className="py-10 px-6 max-w-4xl mx-auto w-full border-t border-border">
        <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                <HelpCircle className="size-4 text-blue-600 dark:text-blue-400 shrink-0" /> {faq.q}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pl-6">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
      </main>

      <MarketingFooter />
    </div>
  )
}

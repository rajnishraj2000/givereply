import Image from "next/image"

export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      <Image 
        src="/logo.png" 
        alt="GiveReply Logo" 
        fill
        className="object-contain dark:invert"
        priority
      />
    </div>
  )
}

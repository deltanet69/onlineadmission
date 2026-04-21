"use client"

export function ProofImage({ src }: { src: string }) {
  return (
    <img
      src={src}
      alt="Payment Proof"
      className="w-full h-48 object-cover"
      onError={(e) => {
        e.currentTarget.src = ""
        e.currentTarget.style.display = "none"
      }}
    />
  )
}

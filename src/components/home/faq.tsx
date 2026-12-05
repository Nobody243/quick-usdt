import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

const QUESTIONS = [
  {
    q: 'Is this a real exchange?',
    a: 'No. Quick USDT is a portfolio project that shows how a peer-to-peer marketplace can be built. It does not hold, move or settle any money or crypto, and it is not a financial service.',
  },
  {
    q: 'Where do the offers and traders come from?',
    a: 'In demo mode everything you see is fictional sample data that ships with the app. Names, prices, ratings and reviews are invented and do not describe real people or a real market.',
  },
  {
    q: 'What does "Try the demo" do?',
    a: 'It signs you in as a sample buyer or sample seller by setting a cookie in your browser. No account is created and no credentials are involved. Anything you change is kept in cookies on your device and is cleared when you sign out.',
  },
  {
    q: 'How would a trade work in a real deployment?',
    a: 'A buyer opens a trade against an offer, pays the seller directly using the agreed method, and marks the trade as paid. The seller confirms receipt and releases the USDT. This project models those states and who is allowed to move between them, but the escrow step itself is simulated.',
  },
  {
    q: 'Why is seller verification disabled in the demo?',
    a: 'Identity checks involve personal information, and a public demo should never collect that. The verification screen is shown as a read-only preview. With a Supabase backend connected, submissions are stored with row level security and reviewed by an admin.',
  },
  {
    q: 'What is it built with?',
    a: 'Next.js App Router with React Server Components and server actions, Tailwind CSS with shadcn/ui components, and Supabase for authentication and Postgres. One data-access layer switches between Supabase and the built-in demo store.',
  },
]

export function Faq() {
  return (
    <Accordion type="single" collapsible className="border-t">
      {QUESTIONS.map((item, index) => (
        <AccordionItem key={item.q} value={`item-${index}`}>
          <AccordionTrigger>{item.q}</AccordionTrigger>
          <AccordionContent>{item.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

import type { Metadata } from "next";
import { eventsByDate } from "@/data/events";
import { EventCarousel } from "@/components/events/EventCarousel";
import { PageHeader } from "@/components/ui/PageHeader";
import { FadeIn } from "@/components/ui/FadeIn";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Speaker sessions, founder chats, office visits and community socials — catch up on what VEST has been doing.",
};

export default function Events() {
  return (
    <>
      <PageHeader
        title="Events"
        description="Join us for speaker sessions, founder chats, workshops and community socials. Catch up on what we've been doing below."
      />

      <section aria-label="Events" className="section bg-haze pt-0">
        <div className="container-content">
          <FadeIn className="reveal-media">
            <EventCarousel events={eventsByDate} />
          </FadeIn>
        </div>
      </section>
    </>
  );
}

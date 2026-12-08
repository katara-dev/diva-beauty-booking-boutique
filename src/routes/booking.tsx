import { createFileRoute } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";

import { BookingFlow } from "@/components/booking/BookingFlow";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageHead } from "@/lib/seo";

const searchSchema = z.object({
  service: z.string().optional(),
  package: z.string().optional(),
});

export const Route = createFileRoute("/booking")({
  validateSearch: zodValidator(searchSchema),
  head: () =>
    pageHead(
      "Book an Appointment",
      "Book your DivaÉ appointment online: choose services or a package, your professional, date and time.",
    ),
  component: BookPage,
});

function BookPage() {
  const search = Route.useSearch();
  return (
    <SiteLayout>
      <BookingFlow initialService={search.service ?? null} initialPackage={search.package ?? null} />
    </SiteLayout>
  );
}

import { createFileRoute, redirect } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";

// The booking page used to live at /book: keep old links working.
export const Route = createFileRoute("/book")({
  validateSearch: zodValidator(
    z.object({ service: z.string().optional(), package: z.string().optional() }),
  ),
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/booking", search, statusCode: 301 });
  },
});

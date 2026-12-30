import Link from "next/link";
import { Wordmark } from "@/components/ui/wordmark";

// Also what a student sees when a course or room link points at
// something that is gone, so it says that plainly and gives a way back.
//
// No session check here: anything request-specific in the root 404 makes
// every page in the app render per request, the landing page included.
// Today sends signed-out visitors to sign up, so one link serves both.
export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ground px-6">
      <div className="w-full max-w-md">
        <Wordmark size="small" />

        <h1 className="mt-10 font-display text-4xl uppercase leading-[0.95] text-ink">
          Nothing here
        </h1>

        <p className="mt-4 text-lg text-ink/75">
          That page does not exist, or it was removed. Check the link, or start
          again from the top.
        </p>

        <Link href="/today" className="mt-8 inline-flex rounded-full bg-ink px-8 py-4 text-lg font-bold text-ground hover:opacity-80">
          Back to CampusOS
        </Link>
      </div>
    </main>
  );
}

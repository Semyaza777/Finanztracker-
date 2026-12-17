import { redirect } from "next/navigation";

/** Settings now live in the Profil tab. Kept so old links keep working. */
export default function SettingsPage() {
  redirect("/profile");
}

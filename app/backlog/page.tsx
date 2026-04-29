/**
 * /backlog → redirects to /home/backlog (the sidebar-shell version)
 * Keeping this file so old bookmarks / links don't 404.
 */
import { redirect } from "next/navigation";

export default function BacklogRedirect() {
  redirect("/home/backlog");
}

/**
 * /roadmap → redirects to /home/roadmap (the sidebar-shell version)
 * Keeping this file so old bookmarks / links don't 404.
 */
import { redirect } from "next/navigation";

export default function RoadmapRedirect() {
  redirect("/home/roadmap");
}

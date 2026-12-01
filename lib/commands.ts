import { profile, projects } from "@/lib/content";

export type Command = {
  id: string;
  group: "Go to" | "Actions" | "Projects" | "Elsewhere";
  label: string;
  hint?: string;
  /* single-key shortcut that works anywhere outside a text field */
  shortcut?: string;
  href?: string;
  external?: boolean;
  action?: "copy-email" | "sound" | "invert" | "receipt" | "service";
};

const klydoCase = "https://klydo.mehuldadlani.dev";

export const commands: Command[] = [
  { id: "work", group: "Go to", label: "Work", shortcut: "w", href: "/#work" },
  { id: "projects", group: "Go to", label: "Projects", shortcut: "p", href: "/#projects" },
  { id: "awards", group: "Go to", label: "Awards", shortcut: "a", href: "/#awards" },
  { id: "now", group: "Go to", label: "Right now", hint: "live channels", shortcut: "n", href: "/#now" },
  { id: "contact", group: "Go to", label: "Contact", shortcut: "c", href: "/#contact" },
  { id: "top", group: "Go to", label: "Top of page", shortcut: "t", href: "/#top" },

  { id: "receipt", group: "Actions", label: "Print the 30-second receipt", hint: "for people with 30 seconds", shortcut: "q", action: "receipt" },
  { id: "cv", group: "Actions", label: "Open résumé", hint: "cv.mehuldadlani.dev", shortcut: "r", href: profile.cv, external: true },
  { id: "copy", group: "Actions", label: "Copy email", hint: profile.email, shortcut: "e", action: "copy-email" },
  { id: "mail", group: "Actions", label: "Write an email", hint: "opens your mail app", href: `mailto:${profile.email}` },
  { id: "sound", group: "Actions", label: "Toggle sound", shortcut: "s", action: "sound" },
  { id: "invert", group: "Actions", label: "Invert the page", hint: "graphite and paper swap", shortcut: "i", action: "invert" },
  { id: "service", group: "Actions", label: "Service mode", hint: "voids the warranty", shortcut: "v", action: "service" },

  ...projects.map(
    (p): Command => ({
      id: `p-${p.id}`,
      group: "Projects",
      label: p.name,
      hint: p.kind,
      href: `/#${p.id}`,
    })
  ),
  { id: "p-klydo", group: "Projects", label: "Klydo case study", hint: "klydo.mehuldadlani.dev", href: klydoCase, external: true },

  { id: "github", group: "Elsewhere", label: "GitHub", hint: `@${profile.githubHandle}`, href: profile.github, external: true },
  { id: "linkedin", group: "Elsewhere", label: "LinkedIn", href: profile.linkedin, external: true },
];

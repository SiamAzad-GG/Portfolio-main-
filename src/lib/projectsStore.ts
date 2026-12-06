import defaults from "@/data/projects.json";

export type ProjectLink = {
  label: string;
  url: string;
};

export type Project = {
  id: string;
  title: string;
  category: string;
  description: string;
  longDescription?: string;
  tags: string[];
  thumbnail: string;
  images?: string[];
  link: string;
  linkLabel?: string;
  extraLinks?: ProjectLink[];
  showcase: boolean;
  visible: boolean;
  order: number;
};

const KEY = "portfolio.projects.v1";
const PASS_KEY = "portfolio.admin.passcode.v1";

export const defaultProjects = defaults as Project[];

export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed || trimmed === "#") return "#";
  if (/^(https?:\/\/|mailto:|tel:|\/)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function loadProjects(): Project[] {
  if (typeof window === "undefined") return defaultProjects;
  try {
    const saved = localStorage.getItem(KEY);
    if (!saved) return defaultProjects;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : defaultProjects;
  } catch {
    return defaultProjects;
  }
}

export function saveProjects(projects: Project[]) {
  localStorage.setItem(KEY, JSON.stringify(projects));
  window.dispatchEvent(new Event("portfolio-projects-updated"));
}

export function resetProjects() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("portfolio-projects-updated"));
}

export function getAdminPasscode(): string {
  const envPass = import.meta.env["VITE_ADMIN_PASSCODE"];
  if (typeof window === "undefined") return envPass || "siam";
  try {
    return localStorage.getItem(PASS_KEY) || envPass || "siam";
  } catch {
    return envPass || "siam";
  }
}

export function setAdminPasscode(nextPass: string) {
  const clean = nextPass.trim();
  if (!clean) return;
  localStorage.setItem(PASS_KEY, clean);
}

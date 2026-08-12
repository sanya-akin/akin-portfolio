import fs from "node:fs/promises";
import path from "node:path";

/**
 * Projects are generated from the contents of `/public`. Every subdirectory is
 * one project and the image files inside it are that project's pieces, ordered
 * by filename. Dropping a new folder into `/public` adds a project  no code
 * changes needed.
 *
 * A folder may also contain an optional `meta.json`:
 *
 *   {
 *     "title": "Bridal Shower",     // defaults to the folder name, title-cased
 *     "category": "Lab",            // which tab it sits under
 *     "description": "…",           // blank paragraphs are simply not rendered
 *     "order": 4                    // sorts projects, and their categories, too
 *   }
 */

const PUBLIC_DIR = path.join(process.cwd(), "public");

const IMAGE_EXTENSIONS = new Set([
  ".webp",
  ".avif",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
]);

/** Animated formats are passed through untouched so they keep animating. */
const ANIMATED_EXTENSIONS = new Set([".gif"]);

const DEFAULT_CATEGORY = "Client work";

const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

export type ProjectImage = {
  src: string;
  alt: string;
  animated: boolean;
};

export type Project = {
  slug: string;
  title: string;
  category: string;
  description: string;
  order: number;
  images: ProjectImage[];
};

export type Category = {
  name: string;
  projects: Project[];
};

type ProjectMeta = Partial<Pick<Project, "title" | "category" | "description">> & {
  order?: number;
};

/** "bridal-shower" / "bridal shower" / "bridal_shower" -> "Bridal Shower" */
function titleFromFolderName(folder: string): string {
  return folder
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function slugify(folder: string): string {
  return folder
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function readMeta(folder: string): Promise<ProjectMeta> {
  const file = path.join(PUBLIC_DIR, folder, "meta.json");

  let raw: string;
  try {
    raw = await fs.readFile(file, "utf8");
  } catch {
    return {}; // meta.json is optional
  }

  try {
    return JSON.parse(raw) as ProjectMeta;
  } catch (error) {
    console.warn(`Ignoring malformed ${folder}/meta.json:`, error);
    return {};
  }
}

async function readProject(folder: string): Promise<Project | null> {
  const entries = await fs.readdir(path.join(PUBLIC_DIR, folder), {
    withFileTypes: true,
  });

  const files = entries
    .filter(
      (entry) =>
        entry.isFile() &&
        IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()),
    )
    .map((entry) => entry.name)
    .sort(collator.compare);

  if (files.length === 0) return null;

  const meta = await readMeta(folder);
  const title = meta.title?.trim() || titleFromFolderName(folder);

  return {
    slug: slugify(folder),
    title,
    category: meta.category?.trim() || DEFAULT_CATEGORY,
    description: meta.description?.trim() ?? "",
    order: typeof meta.order === "number" ? meta.order : Number.MAX_SAFE_INTEGER,
    images: files.map((file, i) => ({
      // Encode once here so spaces in folder/file names survive the URL.
      src: `/${encodeURIComponent(folder)}/${encodeURIComponent(file)}`,
      alt: `${title} - image ${i + 1} of ${files.length}`,
      animated: ANIMATED_EXTENSIONS.has(path.extname(file).toLowerCase()),
    })),
  };
}

export async function getProjects(): Promise<Project[]> {
  const entries = await fs.readdir(PUBLIC_DIR, { withFileTypes: true });

  const projects = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => readProject(entry.name)),
  );

  return projects
    .filter((project): project is Project => project !== null)
    .sort(
      (a, b) => a.order - b.order || collator.compare(a.title, b.title),
    );
}

/**
 * Groups projects into the tabs shown above the project list. Categories are
 * discovered from the projects themselves and ordered by their lowest `order`,
 * so the tab strip stays data-driven.
 */
export async function getCategories(): Promise<Category[]> {
  const projects = await getProjects();
  const categories = new Map<string, Project[]>();

  for (const project of projects) {
    const group = categories.get(project.category);
    if (group) group.push(project);
    else categories.set(project.category, [project]);
  }

  return [...categories.entries()].map(([name, group]) => ({
    name,
    projects: group,
  }));
}

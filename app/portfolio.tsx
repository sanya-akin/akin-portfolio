"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/projects";
import Gallery from "./gallery";

/**
 * Contact links come from the environment  see .env.example. NEXT_PUBLIC_ vars
 * are inlined at build time, so they have to be read as whole expressions here
 * rather than pulled off a destructured `process.env`.
 */
const EMAIL = process.env.NEXT_PUBLIC_EMAIL ?? "";
const TWITTER_URL = process.env.NEXT_PUBLIC_TWITTER_URL ?? "";
const ARTICLES_URL = process.env.NEXT_PUBLIC_ARTICLES_URL ?? "";

export default function Portfolio({ categories }: { categories: Category[] }) {
    const [categoryName, setCategoryName] = useState(categories[0]?.name ?? "");
    const [slug, setSlug] = useState(categories[0]?.projects[0]?.slug ?? "");
    const [index, setIndex] = useState(0);
    // Separate per-section hover state, so hovering a project row can't dim
    // the tab strip and hovering a tab can't dim the project list.
    const [hoveredTab, setHoveredTab] = useState<string | null>(null);
    const [hoveredProject, setHoveredProject] = useState<string | null>(null);
    // Reaching for the email recedes the two secondary links the same way.
    const [emailHovered, setEmailHovered] = useState(false);

    const category =
        categories.find((entry) => entry.name === categoryName) ??
        categories[0];
    // Falls back to the first project whenever the selection isn't in this tab.
    const project =
        category?.projects.find((entry) => entry.slug === slug) ??
        category?.projects[0];

    const length = project?.images.length ?? 0;

    const selectCategory = useCallback((next: Category) => {
        setCategoryName(next.name);
        setSlug(next.projects[0]?.slug ?? "");
        setIndex(0);
    }, []);

    const selectProject = useCallback((nextSlug: string) => {
        setSlug(nextSlug);
        setIndex(0);
    }, []);

    const stepImage = useCallback(
        (delta: number) => {
            if (!category || !project) return;

            const next = index + delta;
            if (next >= 0 && next < length) {
                setIndex(next);
                return;
            }

            const projects = category.projects;
            if (projects.length <= 1) {
                setIndex((next + length) % length);
                return;
            }

            // Ran off the end of this project's images: auto-advance into the
            // neighboring project instead of restarting at image 1.
            const currentIdx = projects.findIndex(
                (entry) => entry.slug === project.slug,
            );
            const nextProject =
                projects[(currentIdx + delta + projects.length) % projects.length];
            setSlug(nextProject.slug);
            setIndex(delta > 0 ? 0 : nextProject.images.length - 1);
        },
        [category, project, index, length],
    );

    const stepProject = useCallback(
        (delta: number) => {
            if (!category || !project) return;

            const projects = category.projects;
            if (projects.length <= 1) return;

            const currentIdx = projects.findIndex(
                (entry) => entry.slug === project.slug,
            );
            const nextProject =
                projects[(currentIdx + delta + projects.length) % projects.length];
            selectProject(nextProject.slug);
        },
        [category, project, selectProject],
    );

    // While a row or tab is hovered it becomes the only dark item in its own
    // section; hovering the item that's already active is a no-op either way.
    const litTab = (name: string) =>
        hoveredTab ? hoveredTab === name : name === category?.name;
    const litProject = (projectSlug: string) =>
        hoveredProject ? hoveredProject === projectSlug : projectSlug === project?.slug;

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            switch (event.key) {
                case "ArrowLeft":
                    stepImage(-1);
                    break;
                case "ArrowRight":
                    stepImage(1);
                    break;
                case "ArrowUp":
                    stepProject(-1);
                    break;
                case "ArrowDown":
                    stepProject(1);
                    break;
                default:
                    return;
            }
            event.preventDefault();
        }

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [stepImage, stepProject]);

    if (!category || !project) {
        return (
            <main className="p-5 text-[17px] text-muted">
                Add a folder of images to /public to publish a project.
            </main>
        );
    }

    return (
        <main className="flex min-h-dvh flex-col px-6 pt-8 pb-14 lg:grid lg:h-dvh lg:min-h-[30rem] lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-[1fr_auto] lg:gap-x-8 lg:px-5 lg:py-5">
            <div className="flex min-w-0 flex-col lg:col-start-1 lg:row-start-1">
                <header className="text-[11px] leading-[1.35] text-meta lg:text-[clamp(10px,1.35dvh,11px)]">
                    <p>Graphic Designer</p>
                    <p>Portfolio 2026</p>
                </header>

                <div className="hidden lg:block lg:flex-[0.56]" aria-hidden />

                <section className="mt-10 lg:mt-0">
                    <p className="max-w-[38rem] text-[17px] leading-[1.5] lg:max-w-none lg:text-[clamp(13.5px,min(1.85dvh,1.15vw),17px)]">
                        <span className="lg:block">
                            Hiii, I&rsquo;m Akin. I design brand identities and
                            websites.{" "}
                        </span>
                        <span className="lg:block">
                            I&rsquo;m available for freelance and full-time
                            roles.
                        </span>
                    </p>

                    <div className="mt-6 flex flex-wrap items-baseline gap-x-[22px] gap-y-2 text-[17px] lg:mt-[clamp(14px,2.4dvh,30px)] lg:text-[clamp(13.5px,min(1.85dvh,1.15vw),17px)]">
                        {EMAIL && (
                            <CopyEmail onHoverChange={setEmailHovered} />
                        )}
                        {TWITTER_URL && (
                            <a
                                href={TWITTER_URL}
                                target="_blank"
                                rel="noreferrer"
                                className={`underline-offset-[3px] transition-colors duration-200 hover:underline ${
                                    emailHovered
                                        ? "text-muted"
                                        : "text-foreground"
                                }`}
                            >
                                Twitter
                            </a>
                        )}
                        {ARTICLES_URL && (
                            <a
                                href={ARTICLES_URL}
                                target="_blank"
                                rel="noreferrer"
                                className={`underline-offset-[3px] transition-colors duration-200 hover:underline ${
                                    emailHovered
                                        ? "text-muted"
                                        : "text-foreground"
                                }`}
                            >
                                Articles
                            </a>
                        )}
                    </div>
                </section>

                <div className="hidden lg:block lg:flex-1" aria-hidden />

                {/* Mobile project switcher sits right above the gallery so work is immediately visible. */}
                <nav aria-label="Projects" className="mt-10 border-t border-rule pt-7 lg:hidden">
                    {categories.length > 1 ? (
                        <div className="mb-3 flex items-baseline gap-5 text-[12px] leading-[1.25]">
                            {categories.map((entry) => (
                                <button
                                    key={entry.name}
                                    type="button"
                                    onClick={() => selectCategory(entry)}
                                    aria-pressed={entry.name === category.name}
                                    className={`transition-colors duration-200 ${
                                        entry.name === category.name
                                            ? "text-foreground"
                                            : "text-muted"
                                    }`}
                                >
                                    {entry.name}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="mb-3 text-[11px] leading-[1.35] text-meta">
                            {category.name}
                        </p>
                    )}

                    <ul className="flex items-baseline gap-7 overflow-x-auto text-[17px] leading-[1.25]">
                        {category.projects.map((entry) => (
                            <li key={entry.slug} className="shrink-0">
                                <button
                                    type="button"
                                    onClick={() => selectProject(entry.slug)}
                                    aria-current={entry.slug === project.slug}
                                    className={`transition-colors duration-200 ${
                                        entry.slug === project.slug
                                            ? "text-foreground"
                                            : "text-muted"
                                    }`}
                                >
                                    {entry.title}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>

            <Gallery
                key={project.slug}
                images={project.images}
                index={index}
                onStep={stepImage}
                className="mt-5 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mt-0"
            />

            <div className="mt-8 flex flex-col lg:col-start-1 lg:row-start-2 lg:mt-0 lg:mb-[clamp(8px,1.8dvh,20px)] lg:flex-row lg:gap-[clamp(24px,3.8vw,59px)]">
                <nav
                    aria-label="Projects"
                    className="hidden w-[clamp(165px,15vw,235px)] shrink-0 lg:block"
                >
                    <div
                        onMouseLeave={() => setHoveredTab(null)}
                        onBlur={() => setHoveredTab(null)}
                        className="flex items-baseline justify-between border-b border-rule pb-[clamp(10px,1.8dvh,20px)] text-[clamp(13.5px,min(1.85dvh,1.15vw),17px)] leading-[1.25]"
                    >
                        {categories.map((entry) => (
                            <button
                                key={entry.name}
                                type="button"
                                onClick={() => selectCategory(entry)}
                                onMouseEnter={() => setHoveredTab(entry.name)}
                                onFocus={() => setHoveredTab(entry.name)}
                                aria-pressed={entry.name === category.name}
                                className={`transition-colors duration-200 ${
                                    litTab(entry.name)
                                        ? "text-foreground"
                                        : "text-muted"
                                }`}
                            >
                                {entry.name}
                            </button>
                        ))}
                    </div>

                    <ul
                        onMouseLeave={() => setHoveredProject(null)}
                        onBlur={() => setHoveredProject(null)}
                    >
                        {category.projects.map((entry) => (
                            <li key={entry.slug}>
                                <button
                                    type="button"
                                    onClick={() => selectProject(entry.slug)}
                                    onMouseEnter={() =>
                                        setHoveredProject(entry.slug)
                                    }
                                    onFocus={() =>
                                        setHoveredProject(entry.slug)
                                    }
                                    aria-current={entry.slug === project.slug}
                                    className={`block w-full border-b border-rule py-[clamp(10px,1.7dvh,19px)] text-left text-[clamp(13.5px,min(1.85dvh,1.15vw),17px)] leading-[1.25] transition-colors duration-200 ${
                                        litProject(entry.slug)
                                            ? "text-foreground"
                                            : "text-muted"
                                    }`}
                                >
                                    {entry.title}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                {project.description && (
                    <div className="max-w-[22.5rem] text-[14px] leading-[1.7] text-body lg:max-w-[clamp(17rem,22vw,22.5rem)] lg:text-[clamp(11.5px,min(1.55dvh,0.95vw),14px)] lg:leading-[1.6]">
                        {project.description
                            .split(/\n{2,}/)
                            .map((paragraph) => (
                                <p
                                    key={paragraph}
                                    className="mt-6 first:mt-0 lg:mt-[clamp(12px,2dvh,24px)] lg:first:mt-0"
                                >
                                    {paragraph}
                                </p>
                            ))}
                    </div>
                )}
            </div>
        </main>
    );
}

function CopyEmail({
    onHoverChange,
}: {
    onHoverChange: (hovered: boolean) => void;
}) {
    const [copied, setCopied] = useState(false);
    const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timeout.current) clearTimeout(timeout.current);
        };
    }, []);

    async function copy() {
        try {
            await navigator.clipboard.writeText(EMAIL);
        } catch {
            return; // Clipboard blocked  leave the label alone rather than lie.
        }

        setCopied(true);
        if (timeout.current) clearTimeout(timeout.current);
        timeout.current = setTimeout(() => setCopied(false), 1800);
    }

    return (
        <button
            type="button"
            onClick={copy}
            onMouseEnter={() => onHoverChange(true)}
            onMouseLeave={() => onHoverChange(false)}
            onFocus={() => onHoverChange(true)}
            onBlur={() => onHoverChange(false)}
            className="text-accent underline-offset-[3px] hover:underline"
        >
            {copied ? "Email copied" : "Copy my Email"}
        </button>
    );
}

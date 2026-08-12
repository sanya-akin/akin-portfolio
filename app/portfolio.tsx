"use client";

import { useEffect, useRef, useState } from "react";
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
    // While any row or tab is hovered it becomes the only dark item and the
    // rest of the table drops back to grey, including the current selection.
    const [hovered, setHovered] = useState<string | null>(null);
    // Reaching for the email recedes the two secondary links the same way.
    const [emailHovered, setEmailHovered] = useState(false);

    const lit = (key: string, selected: boolean) =>
        hovered ? hovered === key : selected;

    const category =
        categories.find((entry) => entry.name === categoryName) ??
        categories[0];
    // Falls back to the first project whenever the selection isn't in this tab.
    const project =
        category?.projects.find((entry) => entry.slug === slug) ??
        category?.projects[0];

    const length = project?.images.length ?? 0;

    useEffect(() => {
        if (length === 0) return;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

            const delta = event.key === "ArrowLeft" ? -1 : 1;
            setIndex((current) => (current + delta + length) % length);
        }

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [length]);

    if (!category || !project) {
        return (
            <main className="p-5 text-[17px] text-muted">
                Add a folder of images to /public to publish a project.
            </main>
        );
    }

    function selectCategory(next: Category) {
        setCategoryName(next.name);
        setSlug(next.projects[0]?.slug ?? "");
        setIndex(0);
    }

    function selectProject(nextSlug: string) {
        setSlug(nextSlug);
        setIndex(0);
    }

    return (
        <main className="flex min-h-dvh flex-col gap-14 px-6 py-10 lg:h-dvh lg:min-h-[38rem] lg:flex-row lg:items-stretch lg:gap-8 lg:px-5 lg:py-5">
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="text-[11px] leading-[1.35] text-meta lg:pt-[3.5rem]">
                    <p>Graphic Designer</p>
                    <p>Portfolio 2026</p>
                </header>

                <div className="hidden lg:block lg:flex-[0.56]" aria-hidden />

                <section className="mt-16 lg:mt-0">
                    <p className="max-w-[38rem] text-[17px] leading-[1.5] lg:max-w-none">
                        <span className="lg:block">
                            Hiii, I&rsquo;m Akin. I&rsquo;m a graphic designer
                            who flirts with interface design.{" "}
                        </span>
                        <span className="lg:block">
                            I&rsquo;m available for freelance and full-time
                            roles. Please hire me.
                        </span>
                    </p>

                    <div className="mt-[1.9rem] flex flex-wrap items-baseline gap-x-[22px] gap-y-2 text-[17px]">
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

                <div className="mt-16 flex flex-col gap-10 lg:mt-0 lg:mb-5 lg:flex-row lg:gap-[59px]">
                    <nav
                        aria-label="Projects"
                        onMouseLeave={() => setHovered(null)}
                        onBlur={() => setHovered(null)}
                        className="w-full lg:w-[235px] lg:shrink-0"
                    >
                        <div className="flex items-baseline justify-between border-b border-rule pb-5 text-[17px] leading-[1.25]">
                            {categories.map((entry) => (
                                <button
                                    key={entry.name}
                                    type="button"
                                    onClick={() => selectCategory(entry)}
                                    onMouseEnter={() =>
                                        setHovered(`tab:${entry.name}`)
                                    }
                                    onFocus={() =>
                                        setHovered(`tab:${entry.name}`)
                                    }
                                    aria-pressed={entry.name === category.name}
                                    className={`transition-colors duration-200 ${
                                        lit(
                                            `tab:${entry.name}`,
                                            entry.name === category.name,
                                        )
                                            ? "text-foreground"
                                            : "text-muted"
                                    }`}
                                >
                                    {entry.name}
                                </button>
                            ))}
                        </div>

                        <ul>
                            {category.projects.map((entry) => (
                                <li key={entry.slug}>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            selectProject(entry.slug)
                                        }
                                        onMouseEnter={() =>
                                            setHovered(`project:${entry.slug}`)
                                        }
                                        onFocus={() =>
                                            setHovered(`project:${entry.slug}`)
                                        }
                                        aria-current={
                                            entry.slug === project.slug
                                        }
                                        className={`block w-full border-b border-rule py-[19.4px] text-left text-[17px] leading-[1.25] transition-colors duration-200 ${
                                            lit(
                                                `project:${entry.slug}`,
                                                entry.slug === project.slug,
                                            )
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
                        <div className="max-w-[22.5rem] text-[14px] leading-[1.7] text-body">
                            {project.description
                                .split(/\n{2,}/)
                                .map((paragraph) => (
                                    <p
                                        key={paragraph}
                                        className="mt-6 first:mt-0"
                                    >
                                        {paragraph}
                                    </p>
                                ))}
                        </div>
                    )}
                </div>
            </div>

            <Gallery
                key={project.slug}
                images={project.images}
                index={index}
                onSelect={setIndex}
            />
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

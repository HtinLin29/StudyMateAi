"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, MessageSquareText, BrainCircuit } from "lucide-react";
import { Logo } from "@/components/logo";
import { SettingsMenu } from "@/components/settings-menu";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/i18n-provider";
import type { TranslationKey } from "@/lib/i18n/dictionaries";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={fadeUp}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function LandingPage() {
  const { t } = useI18n();

  const features: {
    icon: typeof BookOpen;
    titleKey: TranslationKey;
    descKey: TranslationKey;
  }[] = [
    {
      icon: BookOpen,
      titleKey: "landing.feature1Title",
      descKey: "landing.feature1Desc",
    },
    {
      icon: MessageSquareText,
      titleKey: "landing.feature2Title",
      descKey: "landing.feature2Desc",
    },
    {
      icon: BrainCircuit,
      titleKey: "landing.feature3Title",
      descKey: "landing.feature3Desc",
    },
  ];

  const steps: {
    number: string;
    titleKey: TranslationKey;
    descKey: TranslationKey;
  }[] = [
    {
      number: "01",
      titleKey: "landing.step1Title",
      descKey: "landing.step1Desc",
    },
    {
      number: "02",
      titleKey: "landing.step2Title",
      descKey: "landing.step2Desc",
    },
    {
      number: "03",
      titleKey: "landing.step3Title",
      descKey: "landing.step3Desc",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,hsl(239_84%_67%/0.22),transparent_55%),radial-gradient(circle_at_85%_20%,hsl(173_58%_39%/0.12),transparent_35%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(hsl(var(--foreground)/0.08)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />

      <header className="relative z-20 border-b border-border/60 bg-background/40 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
          <Logo href="/" className="min-w-0 truncate text-base sm:text-xl" />
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <SettingsMenu />
            <Button asChild variant="ghost" size="sm" className="px-2 sm:px-3">
              <Link href="/login">{t("nav.login")}</Link>
            </Button>
            <Button asChild size="sm" className="px-2 sm:px-3">
              <Link href="/signup">{t("nav.signup")}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        <section className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-6xl flex-col justify-center px-4 py-16 sm:min-h-[calc(100vh-4rem)] sm:px-6 sm:py-20 md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <Logo href="/" className="mb-6 text-3xl sm:mb-8 sm:text-4xl md:text-5xl" />
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-5xl md:leading-[1.1]">
              {t("landing.heroTitle")}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">
              {t("landing.heroSubtitle")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center">
              <Button asChild size="lg" className="h-11 w-full px-6 text-base sm:w-auto">
                <Link href="/signup">{t("landing.cta")}</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-11 w-full px-6 text-base sm:w-auto"
              >
                <Link href="/login">{t("landing.haveAccount")}</Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            aria-hidden
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute right-0 top-28 hidden h-[28rem] w-[28rem] -translate-y-8 translate-x-8 lg:block xl:right-[8%]"
          >
            <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_180deg_at_50%_50%,hsl(239_84%_67%/0.25),transparent_40%,hsl(173_58%_39%/0.2),transparent_75%)] blur-2xl" />
            <div className="absolute inset-12 rounded-[2rem] border border-border bg-card/40 shadow-[0_0_80px_hsl(239_84%_67%/0.12)] backdrop-blur-sm" />
            <div className="absolute inset-20 space-y-3 rounded-2xl border border-border bg-background/70 p-5">
              <div className="h-2 w-24 rounded-full bg-primary/50" />
              <div className="h-2 w-full rounded-full bg-muted" />
              <div className="h-2 w-5/6 rounded-full bg-muted" />
              <div className="mt-6 h-16 rounded-xl bg-primary/10 ring-1 ring-primary/20" />
              <div className="h-10 w-3/4 rounded-xl bg-muted/80" />
            </div>
          </motion.div>
        </section>

        <section className="border-t border-border/60 bg-background/50 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <h2 className="text-3xl font-semibold tracking-tight">
                {t("landing.featuresTitle")}
              </h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                {t("landing.featuresSubtitle")}
              </p>
            </Reveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {features.map((feature, index) => (
                <Reveal key={feature.titleKey} delay={index * 0.08}>
                  <div className="h-full rounded-xl border border-border bg-card/60 p-6 transition-colors hover:border-primary/30 hover:bg-card">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <feature.icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-medium">{t(feature.titleKey)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {t(feature.descKey)}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <h2 className="text-3xl font-semibold tracking-tight">
                {t("landing.howTitle")}
              </h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                {t("landing.howSubtitle")}
              </p>
            </Reveal>

            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.08}>
                  <li className="relative">
                    <span className="font-mono text-sm font-medium text-primary">
                      {step.number}
                    </span>
                    <h3 className="mt-3 text-xl font-medium">
                      {t(step.titleKey)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {t(step.descKey)}
                    </p>
                  </li>
                </Reveal>
              ))}
            </ol>

            <Reveal className="mt-14" delay={0.1}>
              <Button asChild size="lg" className="h-11 px-6">
                <Link href="/signup">{t("landing.cta")}</Link>
              </Button>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo href="/" className="text-base" />
          <p className="text-sm text-muted-foreground">{t("landing.builtBy")}</p>
        </div>
      </footer>
    </div>
  );
}

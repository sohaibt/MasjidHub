"use client";

import { useMemo, useState } from "react";
import { Clock, MapPin, User } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import {
  t,
  getProgramCategoryBadgeVariant,
  getProgramCategoryLabel,
} from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { MasjidProgram } from "@/lib/types";

const categoryFilters = [
  { key: "all", i18n: "programs_all" as const },
  { key: "quran", i18n: "programs_quran" as const },
  { key: "hadith", i18n: "programs_hadith" as const },
  { key: "arabic", i18n: "programs_arabic" as const },
  { key: "youth", i18n: "programs_youth" as const },
  { key: "ramadan", i18n: "programs_ramadan" as const },
];

export function ProgramsSection({ programs }: { programs: MasjidProgram[] }) {
  const { lang, isRTL } = useLanguage();
  const [filter, setFilter] = useState("all");

  const filteredPrograms = useMemo(() => {
    if (filter === "all") return programs;
    return programs.filter((program) => program.category === filter);
  }, [programs, filter]);

  if (programs.length === 0) {
    return null;
  }

  return (
    <section id="programs" className="py-16 bg-canvas">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-brand mb-8 text-center font-amiri">
          {t("programs_title", lang)}
        </h2>

        <div className="flex justify-center mb-10">
          <div className="w-24 h-1 bg-accent rounded-full" />
        </div>

        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {categoryFilters.map((cf) => (
            <Button
              key={cf.key}
              variant={filter === cf.key ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(cf.key)}
            >
              {t(cf.i18n, lang)}
            </Button>
          ))}
        </div>

        {filteredPrograms.length === 0 ? (
          <p className="text-muted text-center py-8">{t("programs_empty", lang)}</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPrograms.map((program) => {
              const title = isRTL
                ? program.title_ar || program.title_en
                : program.title_en;
              const description = isRTL
                ? program.description_ar || program.description_en
                : program.description_en;
              const schedule = isRTL
                ? program.schedule_ar || program.schedule_en
                : program.schedule_en;
              const instructor = isRTL
                ? program.instructor_ar || program.instructor_en
                : program.instructor_en;
              const location = isRTL
                ? program.location_ar || program.location_en
                : program.location_en;

              return (
                <Card key={program.id}>
                  <CardHeader>
                    <Badge
                      variant={getProgramCategoryBadgeVariant(program.category)}
                      className="mb-2 w-fit"
                    >
                      {getProgramCategoryLabel(program.category, lang)}
                    </Badge>
                    <CardTitle className="text-brand font-amiri">{title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-2 text-sm text-muted mb-3">
                      {schedule && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {schedule}
                        </span>
                      )}
                      {instructor && (
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          {t("programs_instructor", lang)}: {instructor}
                        </span>
                      )}
                      {location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {location}
                        </span>
                      )}
                    </div>
                    <p className="text-muted text-sm leading-relaxed">
                      {description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

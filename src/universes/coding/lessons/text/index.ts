import { currentSettings } from "../../../../core/settings.ts";
import type { Lesson } from "../../lessons.ts";
import { en } from "./en.ts";
import { nl, type LessonTexts } from "./nl.ts";

export const lessonText = (lesson: Lesson) =>
  ({ nl, en })[currentSettings().language][lesson.id as keyof LessonTexts];

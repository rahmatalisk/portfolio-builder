"use client";

/**
 * Drag & drop to change the ORDER of sections, switch to show / hide them.
 * Uses dnd-kit (free, open source). Works with mouse, touch and keyboard
 * (focus the handle, press Space, use arrow keys, press Space again).
 */
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { SECTION_LABELS, type SectionKey } from "@/lib/portfolio-config";
import { cn } from "@/lib/utils";
import { EditorCard } from "./editor-card";

type Section = { key: SectionKey; visible: boolean };

const HINTS: Record<SectionKey, string> = {
  about: "Your bio from the Profile tab",
  skills: "Skill chips",
  experience: "Jobs, internships and roles",
  projects: "Your project cards",
  education: "Degrees and schools",
  certificates: "Courses and awards",
  testimonials: "Kind words you have approved",
  blog: "Your 3 newest blog posts",
  contact: "Email button and social links",
};

export function SectionsTab({ sections, onChange }: { sections: Section[]; onChange: (s: Section[]) => void }) {
  const sensors = useSensors(
    // Start dragging only after moving 4px, so clicks on the switch still work.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = sections.findIndex((s) => s.key === active.id);
    const to = sections.findIndex((s) => s.key === over.id);
    onChange(arrayMove(sections, from, to));
  }

  function setVisible(key: SectionKey, visible: boolean) {
    onChange(sections.map((s) => (s.key === key ? { ...s, visible } : s)));
  }

  return (
    <EditorCard title="Sections" description="Drag to reorder. Switch off what you do not want to show. Empty sections hide themselves.">
      {/* A fixed `id` keeps server and browser HTML identical (no hydration warning). */}
      <DndContext id="sections-dnd" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={sections.map((s) => s.key)} strategy={verticalListSortingStrategy}>
          <ul className="grid gap-2">
            {sections.map((section) => (
              <SortableRow key={section.key} section={section} onVisibleChange={(v) => setVisible(section.key, v)} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </EditorCard>
  );
}

function SortableRow({ section, onVisibleChange }: { section: Section; onVisibleChange: (v: boolean) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.key });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-3 rounded-xl border bg-background p-3",
        isDragging && "relative z-10 shadow-lg ring-2 ring-primary/40",
        !section.visible && "opacity-60",
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Drag ${SECTION_LABELS[section.key]}`}
        className="flex size-8 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-muted active:cursor-grabbing"
      >
        <GripVerticalIcon className="size-4" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{SECTION_LABELS[section.key]}</p>
        <p className="truncate text-sm text-muted-foreground">{HINTS[section.key]}</p>
      </div>
      <Switch
        checked={section.visible}
        onCheckedChange={(checked) => onVisibleChange(checked)}
        aria-label={`Show ${SECTION_LABELS[section.key]}`}
      />
    </li>
  );
}

"use client";

import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Field } from "@/components/form/field";
import { TextareaField } from "@/components/form/textarea-field";
import { cn } from "@/lib/utils";
import { ChipsInput } from "./chips-input";
import { ImageUpload } from "./image-upload";

/**
 * ONE component edits every list (experience, education, projects,
 * certificates). Each list just describes its fields in a small config,
 * so we do not repeat the same add / remove / move code four times.
 */

export type FieldConfig = {
  key: string;
  label: string;
  type?: "text" | "url" | "textarea" | "image" | "tags";
  placeholder?: string;
  half?: boolean; // take half the width on wider screens
  maxLength?: number;
};

type Item = { id: string } & Record<string, unknown>;

type ListEditorProps<T extends Item> = {
  name: string; // "projects" – used for error keys like "projects.2.title"
  items: T[];
  onChange: (items: T[]) => void;
  fields: FieldConfig[];
  createItem: () => T;
  itemTitle: (item: T) => string;
  addLabel: string;
  emptyText: string;
  max: number;
  errors: Record<string, string>;
  /** Optional extra button next to a field's label (e.g. the AI helper). */
  fieldAction?: (fieldKey: string, item: T, setValue: (value: unknown) => void) => React.ReactNode;
};

export function ListEditor<T extends Item>({
  name,
  items,
  onChange,
  fields,
  createItem,
  itemTitle,
  addLabel,
  emptyText,
  max,
  errors,
  fieldAction,
}: ListEditorProps<T>) {
  // Which items are expanded. New items open automatically.
  const [openIds, setOpenIds] = useState<string[]>([]);

  function add() {
    const item = createItem();
    onChange([...items, item]);
    setOpenIds((ids) => [...ids, item.id]);
  }

  function update(index: number, key: string, value: unknown) {
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  }

  function remove(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...items];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function toggle(id: string) {
    setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{emptyText}</p>
      )}

      {items.map((item, index) => {
        const prefix = `${name}.${index}.`;
        const hasError = Object.keys(errors).some((key) => key.startsWith(prefix));
        const open = openIds.includes(item.id) || hasError; // always show items with errors

        return (
          <div key={item.id} className={cn("rounded-xl border bg-background", hasError && "border-destructive")}>
            {/* Item header: title + actions */}
            <div className="flex items-center gap-1 p-2 pl-4">
              <button
                type="button"
                onClick={() => toggle(item.id)}
                aria-expanded={open}
                className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left font-medium"
              >
                <ChevronDownIcon className={cn("size-4 shrink-0 transition-transform", !open && "-rotate-90")} />
                <span className="truncate">{itemTitle(item) || "Untitled"}</span>
              </button>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
                <ArrowUpIcon />
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Move down" disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                <ArrowDownIcon />
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Delete" onClick={() => remove(index)} className="text-muted-foreground hover:text-destructive">
                <Trash2Icon />
              </Button>
            </div>

            {/* Item fields */}
            {open && (
              <div className="grid gap-5 border-t p-4 sm:grid-cols-2">
                {fields.map((field) => (
                  <div key={field.key} className={cn(!field.half && "sm:col-span-2")}>
                    <ItemField
                      field={field}
                      id={`${prefix}${field.key}`}
                      value={item[field.key]}
                      error={errors[`${prefix}${field.key}`]}
                      onChange={(value) => update(index, field.key, value)}
                      action={fieldAction?.(field.key, item, (value) => update(index, field.key, value))}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <Button type="button" variant="outline" className="h-10 border-dashed" onClick={add} disabled={items.length >= max}>
        <PlusIcon /> {items.length >= max ? `Limit of ${max} reached` : addLabel}
      </Button>
    </div>
  );
}

/** Renders the right input for a field type. */
function ItemField({
  field,
  id,
  value,
  error,
  onChange,
  action,
}: {
  field: FieldConfig;
  id: string;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
  action?: React.ReactNode;
}) {
  switch (field.type) {
    case "textarea":
      return (
        <TextareaField
          label={field.label}
          labelAction={action}
          name={id}
          rows={4}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          error={error}
        />
      );
    case "image":
      return <ImageUpload label={field.label} value={String(value ?? "")} onChange={onChange} />;
    case "tags":
      return (
        <div className="grid gap-2">
          <Label htmlFor={id}>{field.label}</Label>
          <ChipsInput
            id={id}
            value={(value as string[]) ?? []}
            onChange={onChange}
            max={8}
            placeholder={field.placeholder ?? "Type and press Enter"}
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      );
    default:
      return (
        <Field
          label={field.label}
          name={id}
          type={field.type === "url" ? "url" : "text"}
          placeholder={field.placeholder}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          error={error}
        />
      );
  }
}

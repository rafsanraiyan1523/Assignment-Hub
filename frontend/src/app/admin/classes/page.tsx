"use client";

import { classesApi } from "@/lib/api/classes";
import { NameDescriptionResourcePage } from "@/components/admin/NameDescriptionResourcePage";

export default function AdminClassesPage() {
  return (
    <NameDescriptionResourcePage
      resourceLabel="Class"
      resourcePluralLabel="Classes"
      pageDescription="Manage the classes/courses students and teachers are assigned to."
      api={classesApi}
    />
  );
}

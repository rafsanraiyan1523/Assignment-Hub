"use client";

import { subjectsApi } from "@/lib/api/subjects";
import { NameDescriptionResourcePage } from "@/components/admin/NameDescriptionResourcePage";

export default function AdminSubjectsPage() {
  return (
    <NameDescriptionResourcePage
      resourceLabel="Subject"
      pageDescription="Manage the subjects taught across classes."
      api={subjectsApi}
    />
  );
}

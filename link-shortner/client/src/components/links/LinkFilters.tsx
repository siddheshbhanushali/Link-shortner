"use client";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { SORT_OPTIONS } from "@/lib/constants";
import { FiSearch } from "react-icons/fi";

interface LinkFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
}

export default function LinkFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
}: LinkFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="flex-1">
        <Input
          placeholder="Search links..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          icon={<FiSearch className="w-4 h-4" />}
        />
      </div>
      <Select
        options={[
          { label: "All Status", value: "" },
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ]}
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="w-full sm:w-40"
      />
      <Select
        options={SORT_OPTIONS}
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        className="w-full sm:w-48"
      />
    </div>
  );
}

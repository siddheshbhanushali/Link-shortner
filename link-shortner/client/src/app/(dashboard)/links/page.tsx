"use client";

import { useState, useEffect, useCallback } from "react";
import { linksApi } from "@/lib/api";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import LinkCard from "@/components/links/LinkCard";
import LinkFilters from "@/components/links/LinkFilters";
import CreateLinkModal from "@/components/links/CreateLinkModal";
import type { Link, Pagination as PaginationType } from "@/types";
import toast from "react-hot-toast";
import { FiPlus, FiLink } from "react-icons/fi";

export default function LinksPage() {
  const [links, setLinks] = useState<Link[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("createdAt:desc");
  const [page, setPage] = useState(1);

  const fetchLinks = useCallback(async () => {
    setIsLoading(true);
    try {
      const [sortBy, sortOrder] = sort.split(":");
      const res = await linksApi.getAll({
        page,
        limit: 10,
        search: search || undefined,
        status: status || undefined,
        sortBy,
        sortOrder: sortOrder as "asc" | "desc",
      });
      setLinks(res.data.links);
      setPagination(res.data.pagination);
    } catch {
      toast.error("Failed to load links");
    } finally {
      setIsLoading(false);
    }
  }, [page, search, status, sort]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchLinks();
    }, 300);
    return () => clearTimeout(debounce);
  }, [fetchLinks]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, status, sort]);

  const handleCreated = (newLink: Link) => {
    setLinks((prev) => [newLink, ...prev]);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await linksApi.delete(deleteTarget);
      setLinks((prev) => prev.filter((l) => l._id !== deleteTarget));
      toast.success("Link deleted");
    } catch {
      toast.error("Failed to delete link");
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Links</h1>
          <p className="text-zinc-500 mt-1">Manage all your shortened links</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <FiPlus className="w-4 h-4" />
          Create Link
        </Button>
      </div>

      <LinkFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        sort={sort}
        onSortChange={setSort}
      />

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : links.length === 0 ? (
        <EmptyState
          icon={<FiLink className="w-16 h-16" />}
          title="No links found"
          description={
            search || status
              ? "Try adjusting your filters"
              : "Create your first short link to get started"
          }
          action={
            !search && !status ? (
              <Button onClick={() => setIsCreateOpen(true)}>
                <FiPlus className="w-4 h-4" />
                Create Link
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {links.map((link) => (
            <LinkCard
              key={link._id}
              link={link}
              onDelete={(id) => setDeleteTarget(id)}
            />
          ))}
        </div>
      )}

      {pagination && (
        <Pagination pagination={pagination} onPageChange={setPage} />
      )}

      <CreateLinkModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleCreated}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Link"
        message="Are you sure you want to delete this link? All analytics data will be lost. This action cannot be undone."
        isLoading={isDeleting}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { linksApi } from "@/lib/api";
import toast from "react-hot-toast";
import type { Link } from "@/types";
import { FiLink, FiHash, FiTag, FiLock, FiCalendar } from "react-icons/fi";

interface CreateLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (link: Link) => void;
}

export default function CreateLinkModal({
  isOpen,
  onClose,
  onCreated,
}: CreateLinkModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [form, setForm] = useState({
    originalUrl: "",
    customAlias: "",
    title: "",
    description: "",
    tags: "",
    password: "",
    expiresAt: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload: any = {
        originalUrl: form.originalUrl,
      };

      if (form.customAlias) payload.customAlias = form.customAlias;
      if (form.title) payload.title = form.title;
      if (form.description) payload.description = form.description;
      if (form.tags) {
        payload.tags = form.tags
          .split(",")
          .map((t: string) => t.trim())
          .filter(Boolean);
      }
      if (form.password) payload.password = form.password;
      if (form.expiresAt)
        payload.expiresAt = new Date(form.expiresAt).toISOString();

      const res = await linksApi.create(payload);
      toast.success("Link created successfully!");
      onCreated(res.data);
      resetForm();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create link");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      originalUrl: "",
      customAlias: "",
      title: "",
      description: "",
      tags: "",
      password: "",
      expiresAt: "",
    });
    setShowAdvanced(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Short Link"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Destination URL *"
          type="url"
          placeholder="https://example.com/very-long-url"
          value={form.originalUrl}
          onChange={(e) => setForm({ ...form, originalUrl: e.target.value })}
          icon={<FiLink className="w-4 h-4" />}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Custom Alias (optional)"
            placeholder="my-link"
            value={form.customAlias}
            onChange={(e) => setForm({ ...form, customAlias: e.target.value })}
            icon={<FiHash className="w-4 h-4" />}
          />
          <Input
            label="Title (optional)"
            placeholder="My awesome link"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-sm text-indigo-400 hover:text-indigo-300 cursor-pointer"
        >
          {showAdvanced ? "Hide" : "Show"} advanced options
        </button>

        {showAdvanced && (
          <div className="space-y-4 pt-2 border-t border-zinc-800">
            <Input
              label="Description (optional)"
              placeholder="A brief description..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <Input
              label="Tags (comma separated)"
              placeholder="marketing, social, campaign"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              icon={<FiTag className="w-4 h-4" />}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Password Protection (optional)"
                type="password"
                placeholder="••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                icon={<FiLock className="w-4 h-4" />}
              />
              <Input
                label="Expiration Date (optional)"
                type="datetime-local"
                value={form.expiresAt}
                onChange={(e) =>
                  setForm({ ...form, expiresAt: e.target.value })
                }
                icon={<FiCalendar className="w-4 h-4" />}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" type="button" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Create Link
          </Button>
        </div>
      </form>
    </Modal>
  );
}

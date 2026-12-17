import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import styles from "@/shared/styles/AdminTable.module.css";
import AdminPageHeader from "@/shared/ui/layout/AdminPageHeader";
import {
  StatusToggle,
  EmptyState,
  ConfirmDialog,
  Spinner,
  InteractiveHoverButton,
  Button,
  OptimizedImage,
  useToast,
} from "@/shared/ui";
import { CategoryService } from "../services/category.service";

export default function AdminCategories() {
  const toast = useToast();
  const navigate = useNavigate();
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [modifiedId, setModifiedId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    CategoryService.getAll()
      .then((d) => setCats(d.categories || d || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await CategoryService.delete(id);
      toast.success("Category deleted successfully");
      load();
    } catch (err) {
      toast.error(err?.message || "Failed to delete category.");
    } finally {
      setDeleting(null);
      setConfirmDelete(null);
    }
  };

  const handleToggleStatus = async (cat, newChecked) => {
    const id = cat.id;
    setTogglingId(id);
    const nextStatus = newChecked ? 1 : 0;
    try {
      await CategoryService.update(id, { status: nextStatus, is_active: newChecked });
      setCats((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: nextStatus, is_active: newChecked } : c))
      );
      setModifiedId(id);
      setTimeout(() => setModifiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch (err) {
      toast.error(err?.message || "Failed to update category status.");
      load();
    } finally {
      setTogglingId(null);
    }
  };

  const filteredCats = cats.filter((c) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      c.name?.toLowerCase().includes(term) ||
      c.description?.toLowerCase().includes(term)
    );
  });

  return (
    <div className={styles.dashboard}>
      <AdminPageHeader
        title="Product categories"
        count={filteredCats.length}
        countLabel="categories"
        search={search}
        onSearchChange={(e) => setSearch(e.target.value)}
        onSearchClear={() => setSearch("")}
        searchPlaceholder="Search categories..."
        actions={
          <InteractiveHoverButton onClick={() => navigate("/admin/categories/new")} className="font-bold shadow-sm">
            Add category
          </InteractiveHoverButton>
        }
      />

      <div className={styles.card}>
        <div className={styles.thead} style={{ gridTemplateColumns: "1.8fr 2fr 100px 1fr 100px" }}>
          <span>Category</span>
          <span>Description</span>
          <span>Status</span>
          <span>Created date</span>
          <span style={{ textDirection: "rtl", paddingRight: "16px" }}>Actions</span>
        </div>
        {loading ? [1, 2, 3].map((i) => <div key={i} className={styles.skeleRow} />) :
          filteredCats.length === 0 ? (
            <EmptyState
              icon="hugeicons:tag-01"
              title={search ? "No matching categories found" : "No categories created"}
              description={search ? "Try searching for a different keyword." : "Create categories to organize your product catalog."}
              action={
                !search ? (
                  <InteractiveHoverButton onClick={() => navigate("/admin/categories/new")} className="font-bold shadow-sm">
                    Add category
                  </InteractiveHoverButton>
                ) : undefined
              }
              size="sm"
            />
          ) : filteredCats.map((c) => {
            const isActive = c.status !== 0 && c.status !== "0" && c.is_active !== false;
            return (
              <div
                key={c.id}
                className={`${styles.trow} ${modifiedId === c.id ? styles.rowModifiedHighlight : ""} ${deleting === c.id ? styles.rowDeleting : ""}`}
                style={{ gridTemplateColumns: "1.8fr 2fr 100px 1fr 100px" }}
              >
                <div className={styles.prodCell}>
                  {c.image ? (
                    <div className={styles.thumb}>
                      <OptimizedImage src={c.image} alt={c.name} className="w-full h-full object-cover rounded" />
                    </div>
                  ) : (
                    <div className={styles.catIcon}><Icon icon="hugeicons:tag-01" className="w-4 h-4" /></div>
                  )}
                  <span className={styles.prodName}>{c.name}</span>
                </div>
                <span className={styles.muted}>{c.description || "—"}</span>
                <span onClick={(e) => e.stopPropagation()}>
                  <StatusToggle
                    checked={isActive}
                    onChange={(checked) => handleToggleStatus(c, checked)}
                    disabled={togglingId === c.id}
                    size="sm"
                    showStatusLabel
                    onLabel="Live"
                    offLabel="Hidden"
                  />
                </span>
                <span className={styles.muted}>{c.created_at ? new Date(c.created_at).toLocaleDateString("en-IN") : "—"}</span>
                <div className={styles.rowActions}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="!p-1.5 !h-auto text-slate-500 hover:text-slate-800"
                    onClick={() => navigate(`/admin/categories/${c.id}`)}
                    title="Edit category"
                  >
                    <Icon icon="hugeicons:edit-02" className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="!p-1.5 !h-auto text-rose-500 hover:text-rose-700 hover:bg-rose-500/10"
                    onClick={() => setConfirmDelete(c.id)}
                    title="Delete category"
                    disabled={deleting === c.id}
                  >
                    {deleting === c.id ? <Spinner size="sm" /> : <Icon icon="hugeicons:delete-02" className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            );
          })}
      </div>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => handleDelete(confirmDelete)}
        title="Delete category?"
        message="Are you sure you want to delete this category? Associated products may become uncategorized."
        confirmText="Delete category"
        loading={!!deleting}
      />
    </div>
  );
}

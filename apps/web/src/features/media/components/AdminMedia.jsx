import { useEffect, useState, useCallback, useRef } from 'react';
import { Icon } from '@iconify/react';
import styles from '@/shared/styles/AdminTable.module.css';
import mStyles from '../styles/Media.module.css';
import AdminPageHeader from '@/shared/ui/layout/AdminPageHeader';
import { EmptyState, Skeleton, Button, MediaLightboxModal, ConfirmDialog, Spinner, useToast } from "@/shared/ui";
import { MediaService } from '../services/media.service';

const getFileCategory = (url) => {
    if (!url) return 'general';
    const lower = String(url).toLowerCase();
    if (lower.includes('pallet')) return 'pallets';
    if (lower.includes('lumber')) return 'lumber';
    if (lower.includes('bench') || lower.includes('garden')) return 'garden-bench';
    return 'general';
};

export default function AdminMedia() {
    const [media, setMedia] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [copied, setCopied] = useState(null);
    const [activeCategory, setActiveCategory] = useState('all');
    const [previewMedia, setPreviewMedia] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const fileInputRef = useRef(null);
    const toast = useToast();

    const load = useCallback(() => {
        setLoading(true);
        MediaService.getAll()
            .then(d => setMedia(d.media || []))
            .catch(() => setMedia([]))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleUpload = async e => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        setUploading(true);
        try {
            const data = await MediaService.upload(files);
            if (data?.images) {
                await Promise.all(data.images.map(url =>
                    MediaService.create({ filename: url.split('/').pop(), url })
                ));
                toast.success('Media assets uploaded successfully');
                load();
            }
        } catch (err) {
            toast.error(err?.message || 'Upload failed');
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await MediaService.delete(deleteTarget.id);
            toast.success('Media asset deleted');
            setDeleteTarget(null);
            load();
        } catch (err) {
            toast.error(err?.message || 'Failed to delete media asset');
        } finally {
            setDeleting(false);
        }
    };

    const copyUrl = (url) => {
        navigator.clipboard.writeText(url);
        setCopied(url);
        setTimeout(() => setCopied(null), 2000);
    };

    const filteredMedia = media.filter(m => {
        if (activeCategory === 'all') return true;
        return getFileCategory(m.url) === activeCategory;
    });

    return (
        <div>
            <AdminPageHeader
                title="Media Library"
                count={filteredMedia.length}
                countLabel={`of ${media.length} files`}
                actions={
                    <div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleUpload}
                            className="hidden"
                        />
                        <Button
                            type="button"
                            variant="primary"
                            size="md"
                            loading={uploading}
                            loadingText="Uploading..."
                            onClick={() => fileInputRef.current?.click()}
                            icon={<Icon icon="hugeicons:upload-01" className="w-4 h-4 mr-1.5" />}
                        >
                            Upload Assets
                        </Button>
                    </div>
                }
            />

            <div className={mStyles.splitLayout}>
                <aside className={mStyles.folderTree}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', letterSpacing: '0.05em', margin: '4px 8px 8px' }}>
                        Directories
                    </div>
                    {[
                        { id: 'all', label: 'All Uploads', icon: 'hugeicons:folder-02' },
                        { id: 'pallets', label: 'pallets/', icon: 'hugeicons:folder-01' },
                        { id: 'lumber', label: 'lumber/', icon: 'hugeicons:folder-01' },
                        { id: 'garden-bench', label: 'garden-bench/', icon: 'hugeicons:folder-01' },
                        { id: 'general', label: 'general/', icon: 'hugeicons:folder-01' },
                    ].map(f => {
                        const count = media.filter(m => f.id === 'all' || getFileCategory(m.url) === f.id).length;
                        return (
                            <div
                                key={f.id}
                                className={`${mStyles.folderNode} ${activeCategory === f.id ? mStyles.folderNodeActive : ''}`}
                                onClick={() => setActiveCategory(f.id)}
                            >
                                <span className="flex items-center gap-1.5">
                                    <Icon icon={f.icon} className="w-4 h-4" style={{ color: activeCategory === f.id ? 'var(--brand-dark)' : 'var(--gray-300)' }} />
                                    {f.label}
                                </span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--muted)', background: 'rgba(5, 40, 63, 0.04)', padding: '2px 6px', borderRadius: 'var(--radius-admin, 8px)', fontWeight: 700 }}>
                                    {count}
                                </span>
                            </div>
                        );
                    })}
                </aside>

                <main className={mStyles.canvas}>
                    {loading ? (
                        <div className={mStyles.grid}>
                            {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-44 rounded-[var(--radius-admin,8px)]" />)}
                        </div>
                    ) : filteredMedia.length === 0 ? (
                        <div className={styles.card} style={{ width: '100%' }}>
                            <EmptyState
                                icon="hugeicons:image-01"
                                title="No media files found"
                                description="No media files found in this directory folder."
                                action={
                                    <Button
                                        type="button"
                                        variant="primary"
                                        size="sm"
                                        onClick={() => fileInputRef.current?.click()}
                                        icon={<Icon icon="hugeicons:upload-01" className="w-4 h-4 mr-1.5" />}
                                    >
                                        Upload Files
                                    </Button>
                                }
                            />
                        </div>
                    ) : (
                        <div className={mStyles.grid}>
                            {filteredMedia.map(m => (
                                <div key={m.id} className={mStyles.card}>
                                    <div
                                        className={mStyles.imgWrap}
                                        onClick={() => setPreviewMedia(m)}
                                        style={{ cursor: 'pointer' }}
                                        title="Click to preview fullscreen"
                                    >
                                        <img src={m.url} alt={m.filename} onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                                        <div className={mStyles.fallback} style={{ display: 'none' }}><Icon icon="hugeicons:image-01" className="w-8 h-8 text-slate-400" /></div>
                                    </div>
                                    <div className={mStyles.info}>
                                        <div className={mStyles.filename} title={m.filename}>{m.filename}</div>
                                        <div className={mStyles.url} title={m.url}>{m.url}</div>
                                        <div className="flex items-center justify-between gap-1.5 mt-2">
                                            <button className={mStyles.copyBtn} onClick={() => copyUrl(m.url)}>
                                                <Icon icon={copied === m.url ? "hugeicons:checkmark-circle-02" : "hugeicons:copy-01"} className="w-3.5 h-3.5 mr-1 inline" />
                                                {copied === m.url ? 'Copied!' : 'Copy URL'}
                                            </button>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    className="p-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs"
                                                    onClick={() => setPreviewMedia(m)}
                                                    title="Preview image"
                                                >
                                                    <Icon icon="hugeicons:view" className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="p-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 hover:text-rose-700 text-xs"
                                                    onClick={() => setDeleteTarget(m)}
                                                    title="Delete media asset"
                                                    disabled={deleting && deleteTarget?.id === m.id}
                                                >
                                                    {deleting && deleteTarget?.id === m.id ? <Spinner size="xs" /> : <Icon icon="hugeicons:delete-02" className="w-3.5 h-3.5" />}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>

            <MediaLightboxModal
                isOpen={Boolean(previewMedia)}
                onClose={() => setPreviewMedia(null)}
                src={previewMedia?.url}
                title={previewMedia?.filename}
                badge="Media Asset"
                allowCopy={true}
            />

            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                onClose={() => !deleting && setDeleteTarget(null)}
                onConfirm={handleDelete}
                title="Delete media asset?"
                message={`Are you sure you want to delete "${deleteTarget?.filename || 'this file'}"? Any pages referencing it may display broken images.`}
                confirmText="Delete asset"
                loading={deleting}
            />
        </div>
    );
}
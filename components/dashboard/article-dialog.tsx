'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useEffect, useState, ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { articlesApi } from '@/lib/api';
import { Article } from '@/lib/types';
import { toast } from 'sonner';

interface ArticleDialogProps {
  article: Article | null;
  mode: 'view' | 'edit';
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ArticleDialog({ article, mode, open, onOpenChange }: ArticleDialogProps) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && article) {
      setEditing(mode === 'edit');
      setTitle(article.title || '');
      setMetaTitle(article.meta_title || '');
      setMetaDescription(article.meta_description || '');
      setBody(article.body || '');
    }
  }, [open, article, mode]);

  if (!article) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await articlesApi.update(article.id, {
        title,
        meta_title: metaTitle,
        meta_description: metaDescription,
        body,
      });
      await queryClient.invalidateQueries({ queryKey: ['articles'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Article updated');
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message || 'Failed to update article');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? 'Edit Article' : 'Article Preview'}</DialogTitle>
        </DialogHeader>

        {editing ? (
          <div className="space-y-4">
            <Field label="Title">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Meta Title">
              <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
            </Field>
            <Field label="Meta Description">
              <Textarea
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                className="min-h-20"
              />
            </Field>
            <Field label="Body (HTML)">
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="min-h-[280px] font-mono text-xs"
              />
            </Field>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-foreground">{article.title}</h2>
            {article.keywords && article.keywords.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {article.keywords.map((k) => (
                  <Badge key={k} variant="outline" className="text-xs">
                    {k}
                  </Badge>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-muted-foreground">
              <p>
                <span className="font-semibold">SEO score:</span> {article.seo_score ?? '—'}
              </p>
              <p>
                <span className="font-semibold">Quality:</span> {article.quality_score ?? '—'}
              </p>
              <p>
                <span className="font-semibold">Words:</span> {article.word_count ?? '—'}
              </p>
              <p>
                <span className="font-semibold">Status:</span> {article.status}
              </p>
            </div>
            <div className="text-sm text-muted-foreground border-t pt-3 space-y-1">
              <p>
                <span className="font-semibold">Meta title:</span> {article.meta_title || '—'}
              </p>
              <p>
                <span className="font-semibold">Meta description:</span>{' '}
                {article.meta_description || '—'}
              </p>
              <p>
                <span className="font-semibold">Slug:</span>{' '}
                <span className="font-mono text-xs break-all">{article.slug}</span>
              </p>
            </div>
            <div
              className="prose dark:prose-invert max-w-none text-sm border-t pt-4"
              dangerouslySetInnerHTML={{ __html: article.body || '<p>No content.</p>' }}
            />
          </div>
        )}

        <DialogFooter>
          {editing ? (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
              <Button onClick={() => setEditing(true)}>Edit</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 block">
        {label}
      </label>
      {children}
    </div>
  );
}

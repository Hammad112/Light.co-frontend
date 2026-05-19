'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Article } from '@/lib/types';
import { useState } from 'react';
import { toast } from 'sonner';
import { articlesApi, shopifyApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

interface PublishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  article?: Article | null;
}

export function PublishDialog({ open, onOpenChange, article }: PublishDialogProps) {
  const [blogId, setBlogId] = useState<string>('');
  const [publishMode, setPublishMode] = useState<'now' | 'schedule'>('now');
  const [scheduledDate, setScheduledDate] = useState<string>('');
  const [tags, setTags] = useState<string>('');
  const [isPublishing, setIsPublishing] = useState(false);

  const { data: blogs = [] } = useQuery({
    queryKey: ['shopify-blogs'],
    queryFn: () => shopifyApi.listBlogs(),
    enabled: open,
  });

  const handlePublish = async () => {
    if (!blogId) {
      toast.error('Please select a blog');
      return;
    }

    if (publishMode === 'schedule' && !scheduledDate) {
      toast.error('Please select a date');
      return;
    }

    if (!article) {
      toast.error('No article to publish');
      return;
    }

    setIsPublishing(true);

    try {
      await articlesApi.publish(article.id, {
        blogId,
        publishNow: publishMode === 'now',
        scheduledDate: publishMode === 'schedule' ? scheduledDate : undefined,
        tags: tags.split(',').map((t) => t.trim()),
        featuredImage: undefined,
      });

      toast.success(
        publishMode === 'now'
          ? 'Article published to Shopify!'
          : 'Article scheduled for publishing'
      );
      onOpenChange(false);
    } catch (error) {
      console.error('[v0] Publish error:', error);
      toast.error('Failed to publish article');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Publish to Shopify</DialogTitle>
          <DialogDescription>
            Choose where and when to publish your article
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Blog Selection */}
          <div>
            <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
              Select Blog
            </Label>
            <Select value={blogId} onValueChange={setBlogId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a blog..." />
              </SelectTrigger>
              <SelectContent>
                {blogs.map((blog) => (
                  <SelectItem key={blog.id} value={blog.id}>
                    {blog.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Publish Mode */}
          <div>
            <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-3 block">
              Publish Mode
            </Label>
            <RadioGroup value={publishMode} onValueChange={(val: any) => setPublishMode(val)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="now" id="publish-now" />
                <Label htmlFor="publish-now" className="font-normal cursor-pointer">
                  Publish Now
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="schedule" id="publish-schedule" />
                <Label htmlFor="publish-schedule" className="font-normal cursor-pointer">
                  Schedule for Later
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Scheduled Date */}
          {publishMode === 'schedule' && (
            <div>
              <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
                Schedule Date
              </Label>
              <Input
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>
          )}

          {/* Tags */}
          <div>
            <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
              Tags (comma-separated, optional)
            </Label>
            <Input
              placeholder="health, AI, content..."
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPublishing}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePublish}
              disabled={isPublishing}
              className="flex-1 bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white"
            >
              {isPublishing ? 'Publishing...' : publishMode === 'now' ? 'Publish Now' : 'Schedule'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

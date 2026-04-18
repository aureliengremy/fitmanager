# Exercise Video Feature - Planning Document

## Hosting Approach

### Recommended: Supabase Storage (primary) with CDN upgrade path

Supabase Storage is the best starting point for FitManager v2:

- **No additional infrastructure** -- already part of the Supabase project
- **Integrated auth** -- storage policies can mirror RLS, restricting upload to coaches
- **Simple migration path** -- URLs stored in `video_url` column are portable; switching to an external CDN later requires only updating the URLs, no schema changes
- **Built-in CDN** -- Supabase serves storage objects through a CDN by default on paid plans

If the library grows beyond 500 videos or bandwidth becomes a concern, consider migrating to Cloudflare R2 or BunnyCDN for lower egress costs.

## Storage Bucket Configuration

```sql
-- Create the bucket (run once via Supabase dashboard or SQL)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'exercise-videos',
  'exercise-videos',
  true,  -- public read access (no auth needed to watch)
  52428800,  -- 50 MB max per file
  ARRAY['video/mp4', 'image/jpeg', 'image/png', 'image/webp']
);
```

### Storage policies

```sql
-- Anyone can view (videos are public content)
CREATE POLICY "Public read access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'exercise-videos');

-- Only authenticated coaches can upload
CREATE POLICY "Coaches can upload videos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'exercise-videos'
    AND auth.uid() IN (SELECT id FROM coaches)
  );

-- Coaches can delete/replace their uploads
CREATE POLICY "Coaches can delete videos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'exercise-videos'
    AND auth.uid() IN (SELECT id FROM coaches)
  );
```

## Storage Cost Estimates

Assumptions per video:
- Duration: 15-30 seconds
- Resolution: 720p
- Codec: H.264 (MP4)
- Average file size: ~3-5 MB per video
- Thumbnail: ~50 KB each (JPEG)

| Scale | Video Storage | Thumbnail Storage | Total Storage | Monthly Cost (Supabase Pro) |
|-------|-------------|-------------------|---------------|----------------------------|
| 100 videos | 300-500 MB | 5 MB | ~500 MB | Included in Pro plan (8 GB) |
| 250 videos | 750 MB - 1.25 GB | 12.5 MB | ~1.3 GB | Included in Pro plan |
| 500 videos | 1.5 - 2.5 GB | 25 MB | ~2.5 GB | Included in Pro plan |

Bandwidth (assuming 1000 video plays/month):
- ~3-5 GB egress/month for 100 videos
- Well within Supabase Pro plan limits (250 GB)

**Conclusion**: For the expected scale (100-500 exercises), storage costs are negligible on the Supabase Pro plan ($25/month). No additional costs expected until the app reaches thousands of daily active users.

## Video Format Recommendations

| Property | Recommendation |
|----------|---------------|
| Container | MP4 |
| Video codec | H.264 (baseline profile for mobile compatibility) |
| Audio | None (exercise demos should be silent) or AAC if narration needed |
| Resolution | 720p (1280x720) -- good quality, small file size |
| Duration | Max 30 seconds |
| Frame rate | 30 fps |
| Bitrate | 1.5-2 Mbps (target ~3-5 MB per video) |
| Aspect ratio | 16:9 |

### Client-side validation (for upload form)

- Max file size: 50 MB
- Accepted MIME type: `video/mp4`
- Duration validation: reject videos longer than 60 seconds (with warning at 30s)

## Upload Workflow for Coaches

### Phase 1 (MVP -- manual)

1. Coach navigates to exercise detail (edit mode, future feature)
2. Clicks "Upload Video" button
3. File picker opens, restricted to MP4
4. Client-side validation (size, type)
5. Upload to Supabase Storage: `exercise-videos/{exercise_id}/video.mp4`
6. On success, update `exercises.video_url` with the public URL
7. Optionally upload a thumbnail, or auto-generate (see below)

### Phase 2 (enhanced)

- Drag-and-drop upload zone
- Upload progress indicator
- Video preview before confirming
- Ability to replace existing video
- Batch upload for multiple exercises

### File naming convention

```
exercise-videos/
  {exercise_id}/
    video.mp4
    thumbnail.jpg
```

Using the exercise ID as folder name ensures uniqueness and makes cleanup straightforward.

## Thumbnail Generation Strategy

### Option A: Manual upload (recommended for MVP)

- Coach uploads a JPEG thumbnail alongside the video
- Simplest to implement, no server-side processing needed
- Falls back to browser-generated video poster (first frame) if no thumbnail

### Option B: Client-side generation (Phase 2)

- After video upload, use a `<canvas>` element to capture a frame at t=1s
- Convert canvas to JPEG blob
- Upload as thumbnail automatically
- Gives coach a "choose thumbnail frame" scrubber

### Option C: Server-side generation (Phase 3)

- Supabase Edge Function triggered on video upload
- Uses FFmpeg (via WASM or external service) to extract a frame
- Most robust but requires additional infrastructure

### Recommendation

Start with **Option A** (manual upload). The `ExerciseVideo` component already supports `poster` via `thumbnailUrl`. If no thumbnail is provided, the browser shows the first frame of the video when loaded, which is acceptable for MVP.

## Content Rights Considerations

### Original content

- Coaches filming their own demonstrations: no issues
- Ensure coaches agree to grant FitManager a license to host and serve the content (Terms of Service clause)

### Third-party content

- Do NOT allow uploading copyrighted content from other fitness platforms
- Add a checkbox on upload: "I confirm I have the rights to use this video"
- Consider a DMCA takedown process for reported content

### Data protection

- Videos should not contain identifiable client information
- If clients appear in videos, they must consent
- Videos are stored in a public bucket -- no PII should be in the video content

### Storage retention

- When an exercise is deleted, clean up associated video files from storage
- Consider a storage cleanup Edge Function that runs periodically to remove orphaned files

import { useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

/**
 * ImageGallery
 *
 * Props:
 *   images   — string[] of image URLs
 *   editable — show remove (×) button on each thumbnail
 *   onRemove — (index: number) => void — called when a thumbnail × is clicked
 */
export default function ImageGallery({ images = [], editable = false, onRemove }) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [activeIdx,    setActiveIdx]    = useState(0)

  const openLightbox = (idx) => {
    setActiveIdx(idx)
    setLightboxOpen(true)
  }
  const prev = () => setActiveIdx((i) => (i - 1 + images.length) % images.length)
  const next = () => setActiveIdx((i) => (i + 1) % images.length)

  if (!images.length) {
    return (
      <p className="text-sm text-muted-foreground italic">No images uploaded.</p>
    )
  }

  return (
    <>
      {/* ── Thumbnail grid ── */}
      <div className="grid grid-cols-3 gap-2">
        {images.map((src, idx) => (
          <div key={idx} className="relative aspect-square group rounded-lg overflow-hidden border border-border">
            <img
              src={src}
              alt={`Image ${idx + 1}`}
              className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => openLightbox(idx)}
            />
            {editable && onRemove && (
              <button
                type="button"
                className="absolute top-1 right-1 size-5 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                onClick={(e) => { e.stopPropagation(); onRemove(idx) }}
                aria-label={`Remove image ${idx + 1}`}
              >
                <X className="size-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* ── Lightbox ── */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-3xl p-0 bg-black/90 border-none">
          <div className="relative flex items-center justify-center min-h-[400px] select-none">
            {images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-2 z-10 text-white hover:bg-white/10"
                  onClick={prev}
                  aria-label="Previous image"
                >
                  <ChevronLeft className="size-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 z-10 text-white hover:bg-white/10"
                  onClick={next}
                  aria-label="Next image"
                >
                  <ChevronRight className="size-6" />
                </Button>
              </>
            )}

            <img
              src={images[activeIdx]}
              alt={`Full-size image ${activeIdx + 1}`}
              className="max-h-[80vh] max-w-full object-contain rounded-md px-14"
            />

            {/* Counter */}
            <div className="absolute bottom-3 left-0 right-0 text-center text-white/60 text-sm">
              {activeIdx + 1} / {images.length}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

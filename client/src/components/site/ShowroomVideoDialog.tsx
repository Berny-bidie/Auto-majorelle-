import { useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SOURCE_MEDIA } from "@shared/siteData";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function ShowroomVideoDialog({ open, onOpenChange }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (open) {
      void video.play().catch(() => {});
      return;
    }
    video.pause();
    video.currentTime = 0;
  }, [open]);

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="showroom-video-dialog" aria-describedby="showroom-video-description">
      <header className="showroom-video-heading">
        <span className="eyebrow eyebrow-light">VISITE VIDÉO · SIDI GHANEM</span>
        <DialogTitle>Le showroom automajorelle à Marrakech</DialogTitle>
        <DialogDescription id="showroom-video-description">
          Un aperçu filmé sur place. Contactez l’équipe pour confirmer les véhicules disponibles et préparer votre visite.
        </DialogDescription>
      </header>
      <div className="showroom-video-frame">
        <video ref={videoRef} controls autoPlay playsInline preload="metadata" poster={SOURCE_MEDIA.facade} aria-label="Vidéo de présentation du showroom automajorelle">
          <source src="/assets/showroom-hero.mp4" type="video/mp4" />
          Votre navigateur ne peut pas lire cette vidéo.
        </video>
      </div>
    </DialogContent>
  </Dialog>;
}

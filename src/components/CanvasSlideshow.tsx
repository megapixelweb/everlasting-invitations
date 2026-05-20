import React, { useEffect, useRef, useState } from 'react';
import type { MediaItem, VideoSettings, CoupleDetails, DesignSettings } from '../types';

interface CanvasSlideshowProps {
  canvasId: string;
  media: MediaItem[];
  isPlaying: boolean;
  videoSettings: VideoSettings;
  couple: CoupleDetails;
  design: DesignSettings;
  onProgressUpdate?: (elapsed: number, total: number) => void;
  width?: number;
  height?: number;
  resetTrigger?: number;
  onEnded?: () => void;
}

export const CanvasSlideshow: React.FC<CanvasSlideshowProps> = ({
  canvasId,
  media,
  isPlaying,
  videoSettings,
  couple,
  design,
  onProgressUpdate,
  width = 640,
  height = 360,
  resetTrigger,
  onEnded,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedImages, setLoadedImages] = useState<HTMLImageElement[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  
  // Keep values in refs to avoid rebuilding the loop closure on every render
  const isPlayingRef = useRef(isPlaying);
  const mediaRef = useRef(media);
  const videoSettingsRef = useRef(videoSettings);
  const coupleRef = useRef(couple);
  const designRef = useRef(design);
  const loadedImagesRef = useRef<HTMLImageElement[]>([]);
  
  const stateRef = useRef({
    elapsedTime: 0,
    lastTime: 0,
    currentIdx: 0,
    durationPerSlide: 4000,
    transitionDuration: 1000,
  });

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    mediaRef.current = media;
    videoSettingsRef.current = videoSettings;
    coupleRef.current = couple;
    designRef.current = design;
  }, [isPlaying, media, videoSettings, couple, design]);

  // Listen for reset trigger to jump back to beginning
  useEffect(() => {
    if (resetTrigger !== undefined && resetTrigger > 0) {
      stateRef.current.elapsedTime = 0;
      stateRef.current.currentIdx = 0;
      stateRef.current.lastTime = performance.now();
      if (!isPlayingRef.current && loadedImagesRef.current.length > 0) {
        drawFrame(0);
      }
    }
  }, [resetTrigger]);

  // Load images
  useEffect(() => {
    let active = true;
    if (media.length === 0) {
      setLoadedImages([]);
      loadedImagesRef.current = [];
      drawPlaceholder();
      return;
    }

    const loadedList: HTMLImageElement[] = [];
    let count = 0;

    media.forEach((item) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (!active) return;
        count++;
        if (count === media.length) {
          setLoadedImages(loadedList);
          loadedImagesRef.current = loadedList;
          // Draw first frame once loaded if not playing
          if (!isPlayingRef.current) {
            drawFrame(0);
          }
        }
      };
      img.src = item.url;
      loadedList.push(img);
    });

    return () => {
      active = false;
    };
  }, [media]);

  // Handle Play/Pause loops
  useEffect(() => {
    if (isPlaying && loadedImages.length > 0) {
      stateRef.current.lastTime = performance.now();
      loop();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      drawPlaceholderOrFrame();
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, loadedImages]);

  const loop = () => {
    if (!isPlayingRef.current || loadedImagesRef.current.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const now = performance.now();
    const delta = now - stateRef.current.lastTime;
    stateRef.current.lastTime = now;

    stateRef.current.elapsedTime += delta;
    
    const introText = videoSettingsRef.current.introText;
    const outroText = videoSettingsRef.current.outroText;
    const hasIntro = !!introText;
    const hasOutro = !!outroText;
    const totalSlides = loadedImagesRef.current.length + (hasIntro ? 1 : 0) + (hasOutro ? 1 : 0);
    const totalDuration = totalSlides * stateRef.current.durationPerSlide;

    if (stateRef.current.elapsedTime >= totalDuration) {
      stateRef.current.elapsedTime = totalDuration;
      stateRef.current.currentIdx = totalSlides - 1;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      drawFrame(totalDuration);
      if (onProgressUpdate) {
        onProgressUpdate(totalDuration, totalDuration);
      }
      if (onEnded) {
        onEnded();
      }
      return;
    }

    stateRef.current.currentIdx = Math.floor(
      stateRef.current.elapsedTime / stateRef.current.durationPerSlide
    );

    drawFrame(stateRef.current.elapsedTime);

    if (onProgressUpdate) {
      onProgressUpdate(stateRef.current.elapsedTime, totalDuration);
    }

    animationFrameRef.current = requestAnimationFrame(loop);
  };

  const drawPlaceholderOrFrame = () => {
    if (loadedImages.length === 0) {
      drawPlaceholder();
    } else {
      drawFrame(stateRef.current.elapsedTime);
      const introText = videoSettingsRef.current.introText;
      const outroText = videoSettingsRef.current.outroText;
      const hasIntro = !!introText;
      const hasOutro = !!outroText;
      const totalSlides = loadedImages.length + (hasIntro ? 1 : 0) + (hasOutro ? 1 : 0);
      const totalDuration = totalSlides * stateRef.current.durationPerSlide;
      if (onProgressUpdate) {
        onProgressUpdate(stateRef.current.elapsedTime, totalDuration);
      }
    }
  };

  const drawPlaceholder = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#111520';
    ctx.fillRect(0, 0, w, h);

    // Elegance overlay
    ctx.strokeStyle = '#c5a26c';
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 15, w - 30, h - 30);
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.font = '24px "Playfair Display", Georgia, serif';
    ctx.fillStyle = '#dfc293';
    ctx.textAlign = 'center';
    ctx.fillText('Your Love Story Video Canvas', w / 2, h / 2 - 10);

    ctx.font = '13px "Outfit", sans-serif';
    ctx.fillStyle = '#8b92a1';
    ctx.fillText('Upload photos & videos to begin slideshow simulation', w / 2, h / 2 + 20);
  };

  const getSeededRandom = (seed: number) => {
    const x = Math.sin(seed + 1.234) * 10000;
    return x - Math.floor(x);
  };

  const drawFrame = (elapsedTime: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    const images = loadedImagesRef.current;
    if (images.length === 0) return;

    const { durationPerSlide, transitionDuration } = stateRef.current;

    const introText = videoSettingsRef.current.introText;
    const outroText = videoSettingsRef.current.outroText;
    const partner1 = coupleRef.current.partner1;
    const partner2 = coupleRef.current.partner2;
    const date = coupleRef.current.date;

    const hasIntro = !!introText;
    const hasOutro = !!outroText;
    const totalSlides = images.length + (hasIntro ? 1 : 0) + (hasOutro ? 1 : 0);

    const currentIdx = Math.min(Math.floor(elapsedTime / durationPerSlide), totalSlides - 1);
    const slideTime = elapsedTime % durationPerSlide;

    const transitionRandomness = videoSettingsRef.current.transitionRandomness ?? 0;
    
    // Choose transition type deterministically per slide index
    let transitionType: 'fade' | 'slide-left' | 'slide-right' | 'slide-up' | 'zoom-in' | 'wipe' = 'fade';
    if (transitionRandomness > 0) {
      const seedVal = getSeededRandom(currentIdx);
      if (seedVal < transitionRandomness) {
        const typeChoice = getSeededRandom(currentIdx + 55);
        if (typeChoice < 0.2) {
          transitionType = 'slide-left';
        } else if (typeChoice < 0.4) {
          transitionType = 'slide-right';
        } else if (typeChoice < 0.6) {
          transitionType = 'slide-up';
        } else if (typeChoice < 0.8) {
          transitionType = 'zoom-in';
        } else {
          transitionType = 'wipe';
        }
      }
    }

    // Static scale and offset to completely resolve subpixel shimmering/jitter
    const scaleFactor = 1.0;
    const xOffset = 0;

    // Helper to format date string
    const formatDateStringLocal = (dateStr: string) => {
      if (!dateStr) return '';
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    };

    const getThemeColors = () => {
      const themeId = designRef.current?.template || 'royal-gold';
      switch (themeId) {
        case 'sage-meadow':
          return {
            bg: '#f3f5f2',
            title: '#586e54',
            details: '#384236',
          };
        case 'midnight-star':
          return {
            bg: '#121824',
            title: '#dfc293',
            details: '#e2e8f0',
          };
        case 'rustic-lace':
          return {
            bg: '#fdfaf6',
            title: '#8c6b4f',
            details: '#4a3e3d',
          };
        case 'cherry-blossom':
          return {
            bg: '#fff6f6',
            title: '#8c4f4f',
            details: '#5a3e3e',
          };
        case 'emerald-luxe':
          return {
            bg: '#0d2a22',
            title: '#dfc293',
            details: '#e2ece9',
          };
        case 'classic-navy':
          return {
            bg: '#121d33',
            title: '#ffffff',
            details: '#f1f5f9',
          };
        case 'lavender-fields':
          return {
            bg: '#f7f4fc',
            title: '#6d28d9',
            details: '#3d2b5c',
          };
        case 'royal-gold':
        default:
          return {
            bg: '#faf8f5',
            title: '#ab8347',
            details: '#2d2925',
          };
      }
    };

    const drawThemeBorder = (ctx: CanvasRenderingContext2D, w: number, h: number, themeId: string) => {
      ctx.save();
      ctx.setLineDash([]); // Reset line dash
      
      switch (themeId) {
        case 'royal-gold':
        case 'emerald-luxe': {
          ctx.strokeStyle = '#dfc293';
          ctx.lineWidth = 1.5;
          // Outer double border
          ctx.beginPath();
          ctx.roundRect(10, 10, w - 20, h - 20, 8);
          ctx.stroke();
          // Inner double border
          ctx.beginPath();
          ctx.roundRect(14, 14, w - 28, h - 28, 6);
          ctx.stroke();
          break;
        }
        case 'sage-meadow': {
          ctx.strokeStyle = '#879a83';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(12, 12, w - 24, h - 24, 6);
          ctx.stroke();
          break;
        }
        case 'midnight-star': {
          ctx.strokeStyle = 'rgba(223, 194, 147, 0.4)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(12, 12, w - 24, h - 24, 6);
          ctx.stroke();
          break;
        }
        case 'rustic-lace': {
          ctx.strokeStyle = '#9c7c5d';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.roundRect(10, 10, w - 20, h - 20, 4);
          ctx.stroke();
          break;
        }
        case 'cherry-blossom': {
          ctx.strokeStyle = 'rgba(234, 186, 186, 0.6)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(14, 14, w - 28, h - 28, 20);
          ctx.stroke();
          break;
        }
        case 'classic-navy': {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(12, 12, w - 24, h - 24, 12);
          ctx.stroke();
          break;
        }
        case 'lavender-fields': {
          ctx.strokeStyle = '#cab5eb';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(12, 12, w - 24, h - 24, 16);
          ctx.stroke();
          break;
        }
        default: {
          // Fallback simple gold border
          ctx.strokeStyle = 'rgba(197, 162, 108, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(10, 10, w - 20, h - 20);
        }
      }
      ctx.restore();
    };

    const getFonts = () => {
      const pkg = designRef.current?.fontPackage || 'classic-serif';
      switch (pkg) {
        case 'modern-minimalist':
          return {
            title: '26px "Montserrat", sans-serif',
            names: '600 22px "Montserrat", sans-serif',
            body: '13px "Montserrat", sans-serif',
          };
        case 'luxury-gold':
          return {
            title: '28px "Cinzel", Georgia, serif',
            names: '500 22px "Cinzel", Georgia, serif',
            body: '13px "Montserrat", sans-serif',
          };
        case 'romantic-script':
          return {
            title: 'italic 28px "Cormorant Garamond", Georgia, serif',
            names: '40px "Alex Brush", cursive',
            body: '13px "Outfit", sans-serif',
          };
        case 'classic-serif':
        default:
          return {
            title: 'italic 26px "Playfair Display", Georgia, serif',
            names: '700 24px "Playfair Display", Georgia, serif',
            body: '13px "Outfit", sans-serif',
          };
      }
    };

    // Helper to draw a single slide's content
    const drawSlideContent = (idx: number, scale: number, xOff: number) => {
      const fonts = getFonts();
      const themeColors = getThemeColors();
      const themeId = designRef.current?.template || 'royal-gold';

      if (hasIntro && idx === 0) {
        // Intro Slide (Solid Screen with Centered Text matching selected template)
        ctx.fillStyle = themeColors.bg;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = themeColors.title;
        ctx.font = fonts.title;
        ctx.fillText(introText, w / 2, h / 2);
        ctx.restore();

        // Draw matching template border
        drawThemeBorder(ctx, w, h, themeId);
      } else if (hasOutro && idx === totalSlides - 1) {
        // Outro Slide (Solid Screen with Centered Text & Details matching selected template)
        ctx.fillStyle = themeColors.bg;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.font = fonts.title;
        ctx.fillStyle = themeColors.title;
        ctx.fillText(outroText, w / 2, h / 2 - 25);
        
        ctx.font = fonts.names;
        ctx.fillStyle = themeColors.title;
        ctx.fillText(`${partner1} & ${partner2}`, w / 2, h / 2 + 25);
        
        ctx.font = fonts.body;
        ctx.fillStyle = themeColors.details;
        ctx.fillText(formatDateStringLocal(date), w / 2, h / 2 + 55);
        ctx.restore();

        // Draw matching template border
        drawThemeBorder(ctx, w, h, themeId);
      } else {
        // Photo Slide
        const imgIdx = idx - (hasIntro ? 1 : 0);
        const img = images[imgIdx];
        if (img && img.complete) {
          drawImageScaled(img, ctx, w, h, scale, xOff);
        }

        // Draw elegant border frame and radial vignette overlay on top of photos
        ctx.save();
        // Radial vignette
        const grad = ctx.createRadialGradient(w / 2, h / 2, h / 3, w / 2, h / 2, w / 2);
        grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();

        // Draw matching template border on top of vignette and photo
        drawThemeBorder(ctx, w, h, themeId);
      }
    };

    ctx.save();

    // Draw with transition if needed
    if (slideTime < transitionDuration && totalSlides > 1) {
      if (currentIdx === 0) {
        // Fade in the first slide from black at startup/reset
        const progress = slideTime / transitionDuration;
        ctx.save();
        ctx.globalAlpha = progress;
        drawSlideContent(0, scaleFactor, xOffset);
        ctx.restore();
      } else {
        const prevIdx = currentIdx - 1;
        const progress = slideTime / transitionDuration;

        if (transitionType === 'fade') {
          drawSlideContent(prevIdx, 1.0, 0);
          ctx.globalAlpha = progress;
          drawSlideContent(currentIdx, scaleFactor, xOffset);
        } else if (transitionType === 'slide-left') {
          ctx.save();
          ctx.translate(Math.round(-progress * w), 0);
          drawSlideContent(prevIdx, 1.0, 0);
          ctx.restore();

          ctx.save();
          ctx.translate(Math.round((1 - progress) * w), 0);
          drawSlideContent(currentIdx, scaleFactor, xOffset);
          ctx.restore();
        } else if (transitionType === 'slide-right') {
          ctx.save();
          ctx.translate(Math.round(progress * w), 0);
          drawSlideContent(prevIdx, 1.0, 0);
          ctx.restore();

          ctx.save();
          ctx.translate(Math.round(-(1 - progress) * w), 0);
          drawSlideContent(currentIdx, scaleFactor, xOffset);
          ctx.restore();
        } else if (transitionType === 'slide-up') {
          ctx.save();
          ctx.translate(0, Math.round(-progress * h));
          drawSlideContent(prevIdx, 1.0, 0);
          ctx.restore();

          ctx.save();
          ctx.translate(0, Math.round((1 - progress) * h));
          drawSlideContent(currentIdx, scaleFactor, xOffset);
          ctx.restore();
        } else if (transitionType === 'zoom-in') {
          drawSlideContent(prevIdx, 1.0, 0);
          ctx.save();
          ctx.globalAlpha = progress;
          ctx.translate(w / 2, h / 2);
          ctx.scale(progress, progress);
          ctx.translate(-w / 2, -h / 2);
          drawSlideContent(currentIdx, scaleFactor, xOffset);
          ctx.restore();
        } else if (transitionType === 'wipe') {
          drawSlideContent(prevIdx, 1.0, 0);
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, Math.round(progress * w), h);
          ctx.clip();
          drawSlideContent(currentIdx, scaleFactor, xOffset);
          ctx.restore();
        }
      }
    } else {
      // Normal single slide rendering
      drawSlideContent(currentIdx, scaleFactor, xOffset);
    }

    ctx.restore();
  };

  const drawImageScaled = (
    img: HTMLImageElement,
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    scale: number,
    xOffset: number
  ) => {
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;

    // 1. Draw blurred cover background to fill black spaces
    let bgWidth, bgHeight;
    if (imgRatio > canvasRatio) {
      bgHeight = h;
      bgWidth = bgHeight * imgRatio;
    } else {
      bgWidth = w;
      bgHeight = bgWidth / imgRatio;
    }
    
    const bgScale = 1.15;
    const bgWidthScaled = bgWidth * bgScale;
    const bgHeightScaled = bgHeight * bgScale;
    const bgX = (w - bgWidthScaled) / 2;
    const bgY = (h - bgHeightScaled) / 2;

    ctx.save();
    ctx.filter = 'blur(15px) brightness(0.65)';
    ctx.drawImage(
      img, 
      Math.round(bgX), 
      Math.round(bgY), 
      Math.round(bgWidthScaled), 
      Math.round(bgHeightScaled)
    );
    ctx.restore();

    // 2. Draw contain-scaled foreground photo - enlarged to 0.92 width/height (instead of 0.85)
    let fgWidth, fgHeight;
    if (imgRatio > canvasRatio) {
      fgWidth = w * 0.92;
      fgHeight = fgWidth / imgRatio;
    } else {
      fgHeight = h * 0.92;
      fgWidth = fgHeight * imgRatio;
    }

    const finalWidth = fgWidth * scale;
    const finalHeight = fgHeight * scale;

    const dx = Math.round((w - finalWidth) / 2 + xOffset);
    const dy = Math.round((h - finalHeight) / 2);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    ctx.drawImage(
      img, 
      dx, 
      dy, 
      Math.round(finalWidth), 
      Math.round(finalHeight)
    );
    ctx.restore();
  };

  return (
    <canvas
      ref={canvasRef}
      id={canvasId}
      width={width}
      height={height}
      style={{
        display: 'block',
        width: '100%',
        height: 'auto',
        borderRadius: '12px',
        backgroundColor: '#111520',
      }}
    />
  );
};

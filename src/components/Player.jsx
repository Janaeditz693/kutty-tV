import React, { useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  Settings, 
  Tv, 
  Subtitles, 
  ExternalLink,
  Expand,
  Shrink,
  Volume1,
  RotateCcw,
  RotateCw,
  Share2
} from 'lucide-react';

const Player = ({ 
  videoUrl, 
  title, 
  onNext, 
  onPrev, 
  hasNext = false, 
  hasPrev = false,
  onTimeUpdate = () => {},
  onVideoEnded = () => {}
}) => {
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const hlsRef = useRef(null);

  // States
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  
  // Custom dropdowns
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState('1080p');
  const [countdown, setCountdown] = useState(null);

  // Auto-hide controls timer
  const controlsTimeoutRef = useRef(null);

  // Video Events
  const handlePlayPause = () => {
    if (countdown !== null) {
      setCountdown(null);
    }
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      setShowControls(true);
      clearTimeout(controlsTimeoutRef.current);
    } else {
      video.play().catch(e => console.log("Play interrupted:", e));
      setShowControls(true);
      clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
        setShowSpeedMenu(false);
        setShowQualityMenu(false);
      }, 2500);
    }
  };

  const skip = (secs) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, Math.min(video.duration || Infinity, video.currentTime + secs));
  };

  const handleContainerClick = (e) => {
    if (e.target.closest('.control-bar-container, button, input, select, a, [role="button"]')) return;
    handlePlayPause();
  };

  const handleShare = async (e) => {
    if (e) e.stopPropagation();
    const shareData = {
      title: title || 'Kutty TV',
      text: `Watch ${title} on Kutty TV!`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log("Share error:", err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
      } catch (err) {
        console.error("Copy failed:", err);
      }
    }
  };

  const getYouTubeId = (url) => {
    if (!url || typeof url !== 'string') return null;
    
    let targetUrl = url;
    // Check if it is a full HTML iframe block and extract the src URL
    if (url.includes('<iframe') && url.includes('src=')) {
      const matchSrc = url.match(/src=["']([^"']+)["']/);
      if (matchSrc && matchSrc[1]) {
        targetUrl = matchSrc[1];
      }
    }
    
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = targetUrl.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const ytId = getYouTubeId(videoUrl);

  // Initialize and load video streams
  useEffect(() => {
    if (ytId) return; // YouTube handles its own stream
    const video = videoRef.current;
    if (!video) return;

    // Reset player states
    setIsPlaying(false);
    setDuration(0);
    setCurrentTime(0);
    setCountdown(null);

    // Destroy existing HLS instances
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (videoUrl.endsWith('.m3u8')) {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Native HLS (Safari / iOS)
        video.src = videoUrl;
      } else {
        // Dynamically load Hls.js library only when an HLS video is started
        import('hls.js')
          .then(({ default: Hls }) => {
            if (Hls.isSupported()) {
              const hls = new Hls({ 
                maxBufferSize: 12 * 1024 * 1024, // Limit preloaded buffer size to 12MB to avoid wasting data
                maxBufferLength: 8,              // Only download 8 seconds ahead instead of pre-fetching full video
                capLevelToPlayerSize: true,      // Capped automatically on mobile screen sizes
                startLevel: 0,                   // Start video on optimal lightweight quality and upscale only when needed
                abrEwmaDefaultEstimate: 500000   // Low default estimate to ensure start bandwidth usage is minimized
              });
              hls.loadSource(videoUrl);
              hls.attachMedia(video);
              hlsRef.current = hls;

              hls.on(Hls.Events.ERROR, (event, data) => {
                if (data.fatal) {
                  switch (data.type) {
                    case Hls.ErrorTypes.NETWORK_ERROR:
                      hls.startLoad();
                      break;
                    case Hls.ErrorTypes.MEDIA_ERROR:
                      hls.recoverMediaError();
                      break;
                    default:
                      break;
                  }
                }
              });
            }
          })
          .catch(err => {
            console.error("Hls.js dynamic loading error:", err);
          });
      }
    } else {
      // Normal direct MP4/WebM URL
      video.src = videoUrl;
    }

    const handleLoadedMetadata = () => {
      if (video.duration) setDuration(video.duration);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, [videoUrl, ytId]);

  // Handle auto-next countdown when video ends
  useEffect(() => {
    let timer;
    if (countdown !== null) {
      if (countdown > 0) {
        timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      } else {
        setCountdown(null);
        onVideoEnded();
      }
    }
    return () => clearTimeout(timer);
  }, [countdown]);



  const handleVideoEnded = () => {
    setIsPlaying(false);
    if (hasNext) {
      setCountdown(5); // Start 5s timer for auto next
    } else {
      onVideoEnded(); // Just trigger ending routine
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    onTimeUpdate(video.currentTime, video.duration);
  };

  const handleSeekChange = (e) => {
    const video = videoRef.current;
    if (!video) return;
    const time = parseFloat(e.target.value);
    video.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (e) => {
    const video = videoRef.current;
    if (!video) return;
    const val = parseFloat(e.target.value);
    video.volume = val;
    setVolume(val);
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMute = !isMuted;
    video.muted = nextMute;
    setIsMuted(nextMute);
  };

  const handleSpeedChange = (speed) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = speed;
    setPlaybackSpeed(speed);
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container) return;

    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
      if (container.requestFullscreen) {
        container.requestFullscreen()
          .then(() => setIsFullscreen(true))
          .catch(() => {
            if (video && video.webkitEnterFullscreen) {
              video.webkitEnterFullscreen();
            }
          });
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
        setIsFullscreen(true);
      } else if (video && video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
          .then(() => setIsFullscreen(false))
          .catch(() => setIsFullscreen(false));
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleTheaterMode = () => {
    const nextVal = !isTheaterMode;
    setIsTheaterMode(nextVal);
    // Dispatch event so Watch page grid updates layout classes
    window.dispatchEvent(new CustomEvent('theaterModeChanged', { detail: nextVal }));
  };

  const triggerPictureInPicture = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (video.requestPictureInPicture) {
        await video.requestPictureInPicture();
      }
    } catch (e) {
      console.warn("PiP not supported or failed:", e);
    }
  };

  // Auto-hide controls logic
  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(controlsTimeoutRef.current);
    
    // Auto hide controls after 3 seconds of inactivity, unless paused
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
        setShowSpeedMenu(false);
        setShowQualityMenu(false);
      }, 3000);
    }
  };

  useEffect(() => {
    return () => clearTimeout(controlsTimeoutRef.current);
  }, [isPlaying]);

  // Utility to format seconds to MM:SS
  const formatTime = (secs) => {
    if (isNaN(secs) || secs === Infinity) return '00:00';
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      className={`relative w-full aspect-video select-none overflow-hidden bg-black transition-all duration-300 rounded-none sm:rounded-2xl ring-1 ring-white/10 shadow-2xl shadow-black/50 ${
        isFullscreen ? 'rounded-none border-none' : ''
      }`}
    >
      {/* -------------------------------------------------------------
          YOUTUBE EMBED HANDLER
         ------------------------------------------------------------- */}
      {ytId ? (
        <div className="w-full h-full relative">
          <iframe
            src={`https://www.youtube.com/embed/${ytId}?autoplay=1&controls=1&rel=0&modestbranding=1&enablejsapi=1`}
            title={title}
            className="w-full h-full border-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
         </div>
      ) : (
        /* -------------------------------------------------------------
            HTML5 & HLS CUSTOM PLAYER
           ------------------------------------------------------------- */
        <div 
          onClick={handleContainerClick}
          onTouchStart={handleMouseMove}
          className="w-full h-full relative flex items-center justify-center group/player cursor-pointer select-none"
        >
          
          <video
            ref={videoRef}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full object-contain pointer-events-none"
            playsInline
            autoPlay
          />

          {/* Top bar: back arrow + title (PlayBox style) */}
          <div
            className={`absolute top-0 inset-x-0 z-20 flex items-center gap-3 px-4 pt-3 pb-10 bg-gradient-to-b from-black/80 to-transparent transition-opacity duration-300 ${
              showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (document.fullscreenElement) document.exitFullscreen?.();
                else navigate(-1);
              }}
              aria-label="Back"
              className="p-1.5 rounded-full text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <ArrowLeft size={22} />
            </button>
            <span className="text-sm sm:text-base font-semibold text-white truncate pr-14">{title}</span>
          </div>

          {/* Top-Right Quick Fullscreen button (Fades out when controls hide) */}
          <button
            onClick={toggleFullscreen}
            className={`absolute top-3 right-3 z-30 p-2 sm:p-2.5 rounded-full bg-black/60 backdrop-blur-md text-theme-cream hover:bg-black/85 transition-opacity duration-300 shadow-md cursor-pointer border border-theme-cream/20 flex items-center justify-center ${
              showControls ? 'opacity-85 hover:opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            title={t('player.fullscreen')}
          >
            {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
          </button>



          {/* Centre controls: back 10s, play/pause, forward 10s */}
          <div
            className={`absolute inset-0 z-20 flex items-center justify-center gap-8 sm:gap-14 pointer-events-none transition-opacity duration-300 ${
              showControls && countdown === null ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <button
              onClick={(e) => { e.stopPropagation(); skip(-10); }}
              aria-label="Back 10 seconds"
              className={`relative p-2 text-white/90 hover:text-white cursor-pointer ${showControls ? 'pointer-events-auto' : ''}`}
            >
              <RotateCcw size={34} />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold pt-0.5">10</span>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handlePlayPause(); }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white text-black flex items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer ${showControls ? 'pointer-events-auto' : ''}`}
            >
              {isPlaying ? <Pause size={28} className="fill-black" /> : <Play size={28} className="fill-black ml-1" />}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); skip(10); }}
              aria-label="Forward 10 seconds"
              className={`relative p-2 text-white/90 hover:text-white cursor-pointer ${showControls ? 'pointer-events-auto' : ''}`}
            >
              <RotateCw size={34} />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold pt-0.5">10</span>
            </button>
          </div>

          {/* Auto-play next episode countdown banner overlay */}
          {countdown !== null && (
            <div className="absolute inset-0 z-30 flex flex-col justify-center items-center bg-black/85 text-theme-cream text-center p-6">
              <RotateCcw size={36} className="text-theme-accent-text animate-spin mb-4" style={{ animationDuration: '4s' }} />
              <h3 className="text-lg font-bold tracking-wide">
                {t('player.nextIn', { seconds: countdown })}
              </h3>
              <p className="text-xs text-theme-cream/60 mt-1 max-w-xs truncate font-medium">
                {title} finished. Prepare for the next cartoon!
              </p>
              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setCountdown(null)}
                  className="px-5 py-2.5 rounded-xl bg-theme-cream text-theme-coffee font-extrabold text-xs cursor-pointer shadow hover:bg-theme-beige transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={onNext}
                  className="px-5 py-2.5 rounded-xl bg-theme-accent text-theme-onaccent font-extrabold text-xs cursor-pointer shadow hover:bg-theme-accent-light transition-colors"
                >
                  Play Now
                </button>
              </div>
            </div>
          )}

          {/* -------------------------------------------------------------
              CUSTOM SKINNED CONTROL BAR
             ------------------------------------------------------------- */}
          <div 
            onMouseEnter={() => {
              clearTimeout(controlsTimeoutRef.current);
            }}
            onMouseLeave={() => {
              if (isPlaying) {
                controlsTimeoutRef.current = setTimeout(() => {
                  setShowControls(false);
                  setShowSpeedMenu(false);
                  setShowQualityMenu(false);
                }, 2500);
              }
            }}
            className={`control-bar-container absolute bottom-0 inset-x-0 z-30 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pt-10 pb-4 flex flex-col gap-3 transition-opacity duration-300 ${
              showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* PROGRESS SCRUBBER ROW */}
            <div className="flex items-center gap-3 w-full">
              <span className="text-[11px] font-bold font-mono text-theme-cream/80">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeekChange}
                className="flex-grow h-1.5 rounded-full appearance-none bg-theme-cream/25 cursor-pointer accent-theme-accent outline-none"
              />
              <span className="text-[11px] font-bold font-mono text-theme-cream/80">
                {formatTime(duration)}
              </span>
            </div>

            {/* BUTTON CONTROLS ROW */}
            <div className="flex items-center justify-between">
              
              {/* Playback Controls (Play/Pause, Prev, Next, Volume) */}
              <div className="flex items-center gap-2.5 sm:gap-4">
                {/* Prev episode */}
                <button
                  onClick={onPrev}
                  disabled={!hasPrev}
                  className="text-theme-cream/70 hover:text-theme-cream transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  title={t('common.prev')}
                >
                  <SkipBack size={18} />
                </button>

                {/* Play/Pause */}
                <button
                  onClick={handlePlayPause}
                  className="text-theme-cream hover:text-theme-cream hover:scale-110 transition-all cursor-pointer"
                >
                  {isPlaying ? <Pause size={20} className="fill-theme-cream" /> : <Play size={20} className="fill-theme-cream" />}
                </button>

                {/* Next episode */}
                <button
                  onClick={onNext}
                  disabled={!hasNext}
                  className="text-theme-cream/70 hover:text-theme-cream transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  title={t('common.next')}
                >
                  <SkipForward size={18} />
                </button>

                {/* Volume icon */}
                <div className="flex items-center gap-1.5 sm:gap-2 group/volume ml-1 sm:ml-2">
                  <button
                    onClick={toggleMute}
                    className="text-theme-cream/80 hover:text-theme-cream transition-colors cursor-pointer"
                  >
                    {isMuted ? <VolumeX size={18} /> : volume < 0.5 ? <Volume1 size={18} /> : <Volume2 size={18} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-16 h-1 appearance-none bg-theme-cream/20 cursor-pointer accent-theme-cream outline-none rounded-full hidden sm:block"
                  />
                </div>
              </div>

              {/* Action Utilities (Speed, Subtitles, Quality, CRT, PiP, Theater, Fullscreen) */}
              <div className="flex items-center gap-2 sm:gap-3.5 relative">
                
                {/* Playback Speed selector */}
                <div className="relative">
                  <button
                    onClick={() => { setShowSpeedMenu(!showSpeedMenu); setShowQualityMenu(false); }}
                    className="text-xs font-extrabold text-theme-cream/80 hover:text-theme-cream hover:bg-theme-cream/10 px-1.5 sm:px-2 py-1 rounded transition-colors cursor-pointer"
                    title={t('player.speed')}
                  >
                    {playbackSpeed}x
                  </button>
                  {showSpeedMenu && (
                    <div className="absolute bottom-full right-0 mb-2 w-24 rounded-lg bg-black/90 border border-theme-cream/20 overflow-hidden flex flex-col py-1 text-xs">
                      {[0.5, 1, 1.25, 1.5, 2].map((sp) => (
                        <button
                          key={sp}
                          onClick={() => handleSpeedChange(sp)}
                          className={`px-3 py-1.5 text-left text-theme-onaccent hover:bg-theme-accent transition-colors ${
                            playbackSpeed === sp ? 'text-theme-accent-text font-bold hover:text-theme-cream' : ''
                          }`}
                        >
                          {sp}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>



                {/* Quality selector */}
                <div className="relative">
                  <button
                    onClick={() => { setShowQualityMenu(!showQualityMenu); setShowSpeedMenu(false); }}
                    className="text-[10px] font-extrabold border border-theme-cream/35 text-theme-cream/80 hover:text-theme-cream hover:border-theme-cream px-1.5 py-0.5 rounded uppercase cursor-pointer"
                    title={t('player.quality')}
                  >
                    {selectedQuality}
                  </button>
                  {showQualityMenu && (
                    <div className="absolute bottom-full right-0 mb-2 w-24 rounded-lg bg-black/90 border border-theme-cream/20 overflow-hidden flex flex-col py-1 text-xs">
                      {['1080p', '720p', '480p'].map((q) => (
                        <button
                          key={q}
                          onClick={() => { setSelectedQuality(q); setShowQualityMenu(false); }}
                          className={`px-3 py-1.5 text-left text-theme-onaccent hover:bg-theme-accent transition-colors ${
                            selectedQuality === q ? 'text-theme-accent-text font-bold hover:text-theme-cream' : ''
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Picture in picture */}
                <button
                  onClick={triggerPictureInPicture}
                  className="text-theme-cream/70 hover:text-theme-cream transition-colors cursor-pointer hidden sm:inline"
                  title={t('player.pip')}
                >
                  <ExternalLink size={16} />
                </button>

                {/* Theater Mode */}
                {!isFullscreen && (
                  <button
                    onClick={toggleTheaterMode}
                    className="text-theme-cream/70 hover:text-theme-cream transition-colors cursor-pointer hidden md:inline"
                    title="Theater Mode"
                  >
                    {isTheaterMode ? <Shrink size={16} /> : <Expand size={16} />}
                  </button>
                )}

                {/* Share Option */}
                <button
                  onClick={handleShare}
                  className="p-1 rounded text-theme-cream/70 hover:text-theme-cream transition-colors cursor-pointer"
                  title="Share"
                >
                  <Share2 size={16} />
                </button>

                {/* Fullscreen Button */}
                <button
                  onClick={toggleFullscreen}
                  className="p-1 rounded text-theme-cream hover:text-theme-accent-text transition-colors cursor-pointer shrink-0"
                  title={t('player.fullscreen')}
                >
                  {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
                </button>
              </div>

            </div>

          </div>

        </div>
      )}
    </div>
  );
};

export default Player;

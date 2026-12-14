import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Crown,
  Sparkles,
  X,
  PartyPopper,
  RotateCcw,
} from "lucide-react";
import atarSirPhoto from "../assets/ATAR SIR BIRTHDAY.jpeg";
import birthdayAudio from "../assets/happy birthday.mpeg";

// Set to false when ready to restrict strictly to December 15
const TESTING_MODE = false;
const BIRTHDAY_YEAR = 2026;
const BIRTHDAY_MONTH = 11; // 0-indexed: 11 = December
const BIRTHDAY_DAY = 15;
const AUTO_CLOSE_MS = 60000;
const AUDIO_START_SEC = 14;

const BALLOON_COLORS = [
  { body: "#F59E0B", highlight: "#FEF3C7", glow: "rgba(245, 158, 11, 0.45)" },
  { body: "#EC4899", highlight: "#FCE7F3", glow: "rgba(236, 72, 153, 0.45)" },
  { body: "#3B82F6", highlight: "#DBEAFE", glow: "rgba(59, 130, 246, 0.45)" },
  { body: "#10B981", highlight: "#D1FAE5", glow: "rgba(16, 185, 129, 0.45)" },
  { body: "#8B5CF6", highlight: "#EDE9FE", glow: "rgba(139, 92, 246, 0.45)" },
  { body: "#EF4444", highlight: "#FEE2E2", glow: "rgba(239, 68, 68, 0.45)" },
];

const CONFETTI_COLORS = [
  "#FBBF24",
  "#FDE68A",
  "#EC4899",
  "#60A5FA",
  "#34D399",
  "#A78BFA",
  "#FFFFFF",
];

function generateBalloons(isMobile) {
  const count = isMobile ? 14 : 22;
  return Array.from({ length: count }, (_, i) => {
    const fromLeft = i % 2 === 0;
    const edgeOffset = isMobile ? 1 + ((i * 2.1) % 12) : 2 + ((i * 2.3) % 16);
    const startX = fromLeft ? edgeOffset : 100 - edgeOffset;
    const driftX = (fromLeft ? 1 : -1) * (isMobile ? 14 + (i % 4) * 12 : 25 + (i % 5) * 28);
    const baseScale = isMobile ? 0.52 + (i % 3) * 0.1 : 0.72 + (i % 4) * 0.14;
    return {
      id: i,
      x: startX,
      driftX,
      scale: baseScale,
      duration: 2.3 + (i % 5) * 0.35,
      delay: (i % 6) * 0.08,
      sway: (fromLeft ? 1 : -1) * (isMobile ? 8 + (i % 3) * 5 : 14 + (i % 3) * 8),
      color: BALLOON_COLORS[i % BALLOON_COLORS.length],
    };
  });
}

function generateConfetti(burstKey, isMobile) {
  const count = isMobile ? 36 : 56;
  return Array.from({ length: count }, (_, i) => {
    const fromLeft = i % 2 === 0;
    const angle = fromLeft
      ? -75 + (i % 12) * 5.5
      : -105 - (i % 12) * 5.5;
    const rad = (angle * Math.PI) / 180;
    const velocity = (isMobile ? 200 : 360) + (i % 7) * (isMobile ? 55 : 95);
    return {
      id: `${burstKey}-${i}`,
      startX: fromLeft ? "6%" : "94%",
      endX: Math.cos(rad) * velocity,
      endY: Math.sin(rad) * velocity - (isMobile ? 40 : 80),
      fallY: 280 + (i % 5) * 70,
      rotate: (i % 2 === 0 ? 1 : -1) * (240 + (i % 6) * 90),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      width: i % 3 === 0 ? 9 : 6,
      height: i % 3 === 0 ? 5 : 11,
      delay: (i % 8) * 0.04,
      isCircle: i % 5 === 0,
    };
  });
}

function Balloon({ balloon, onPop }) {
  const [popped, setPopped] = useState(false);

  const handlePop = () => {
    if (popped) return;
    setPopped(true);
    onPop?.(balloon.id);
  };

  if (popped) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 1 }}
        animate={{ scale: 2.1, opacity: 0 }}
        transition={{ duration: 0.35 }}
        style={{
          position: "fixed",
          left: `${balloon.x}%`,
          bottom: "45%",
          pointerEvents: "none",
          zIndex: 10002,
          color: balloon.color.body,
          fontWeight: 700,
          fontSize: "20px",
        }}
      >
        ✨
      </motion.div>
    );
  }

  return (
    <motion.div
      onClick={handlePop}
      title="Click to pop!"
      initial={{ y: "105vh", x: 0, scale: 0.25, opacity: 0 }}
      animate={{
        y: "-32vh",
        x: [0, balloon.driftX * 0.6, balloon.driftX + balloon.sway, balloon.driftX],
        scale: [0.25, balloon.scale * 1.18, balloon.scale],
        opacity: [0, 1, 1, 0.9],
        rotate: [0, 8, -6, 3, 0],
      }}
      transition={{
        y: {
          duration: balloon.duration,
          delay: balloon.delay,
          repeat: Infinity,
          repeatDelay: 0.6,
          ease: [0.12, 0.92, 0.25, 1],
        },
        x: {
          duration: balloon.duration,
          delay: balloon.delay,
          repeat: Infinity,
          repeatDelay: 0.6,
          ease: "easeOut",
        },
        scale: {
          duration: 0.5,
          delay: balloon.delay,
          repeat: Infinity,
          repeatDelay: balloon.duration + 0.1,
          ease: "easeOut",
        },
        opacity: {
          duration: balloon.duration,
          delay: balloon.delay,
          repeat: Infinity,
          repeatDelay: 0.6,
          times: [0, 0.08, 0.85, 1],
        },
        rotate: {
          duration: balloon.duration,
          delay: balloon.delay,
          repeat: Infinity,
          repeatDelay: 0.6,
          ease: "easeInOut",
        },
      }}
      style={{
        position: "fixed",
        left: `${balloon.x}%`,
        bottom: 0,
        zIndex: 10001,
        cursor: "pointer",
        filter: `drop-shadow(0 8px 16px ${balloon.color.glow})`,
        userSelect: "none",
      }}
    >
      <svg width="64" height="118" viewBox="0 0 64 118" fill="none">
        <defs>
          <radialGradient id={`grad-${balloon.id}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor={balloon.color.highlight} />
            <stop offset="45%" stopColor={balloon.color.body} />
            <stop offset="100%" stopColor={balloon.color.body} stopOpacity="0.88" />
          </radialGradient>
        </defs>
        <path
          d="M32 4C16.5 4 6 16.2 6 33.5C6 49.5 18.5 63.5 32 69C45.5 63.5 58 49.5 58 33.5C58 16.2 47.5 4 32 4Z"
          fill={`url(#grad-${balloon.id})`}
        />
        <ellipse
          cx="22"
          cy="22"
          rx="6"
          ry="11"
          transform="rotate(-22 22 22)"
          fill="rgba(255,255,255,0.45)"
        />
        <path d="M29 69L35 69L33.5 73.5H30.5L29 69Z" fill={balloon.color.body} />
        <path
          d="M32 73.5C32 82 26 86 32 95C38 104 28 110 32 117"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  );
}

export default function BirthdayCelebration() {
  const [visible, setVisible] = useState(false);
  const [burstKey, setBurstKey] = useState(1);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false
  );
  const [balloons, setBalloons] = useState(() =>
    generateBalloons(typeof window !== "undefined" ? window.innerWidth < 640 : false)
  );
  const [confetti, setConfetti] = useState(() =>
    generateConfetti(1, typeof window !== "undefined" ? window.innerWidth < 640 : false)
  );
  const [isPaused, setIsPaused] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const audioRef = useRef(null);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = AUDIO_START_SEC;
    }
    setAudioBlocked(false);
  }, []);

  const tryPlayAudio = useCallback(() => {
    if (!visible) return;
    const audio = audioRef.current;
    if (!audio) return;
    if (
      audio.currentTime < AUDIO_START_SEC &&
      (!audio.duration || AUDIO_START_SEC < audio.duration)
    ) {
      audio.currentTime = AUDIO_START_SEC;
    }
    audio.muted = false;
    audio.volume = 0.85;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setAudioBlocked(false))
        .catch(() => setAudioBlocked(true));
    }
  }, [visible]);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 640;
      setIsMobile((prev) => {
        if (prev !== mobile) {
          setBalloons(generateBalloons(mobile));
        }
        return mobile;
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const shouldShowToday = useCallback(() => {
    if (TESTING_MODE) return true;
    const now = new Date();
    const isBirthday =
      now.getFullYear() === BIRTHDAY_YEAR &&
      now.getMonth() === BIRTHDAY_MONTH &&
      now.getDate() === BIRTHDAY_DAY;
    if (!isBirthday) return false;
    return !sessionStorage.getItem("atar_sir_birthday_seen_2026");
  }, []);

  useEffect(() => {
    if (shouldShowToday()) {
      const timer = setTimeout(() => setVisible(true), 250);
      return () => clearTimeout(timer);
    }
  }, [shouldShowToday]);

  useEffect(() => {
    if (!visible) return;
    tryPlayAudio();
    const unlockOnInteraction = () => {
      tryPlayAudio();
    };
    window.addEventListener("pointerdown", unlockOnInteraction, { once: true });
    window.addEventListener("touchstart", unlockOnInteraction, { once: true });
    window.addEventListener("keydown", unlockOnInteraction, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlockOnInteraction);
      window.removeEventListener("touchstart", unlockOnInteraction);
      window.removeEventListener("keydown", unlockOnInteraction);
    };
  }, [visible, tryPlayAudio]);

  const handleClose = useCallback(() => {
    stopAudio();
    setVisible(false);
    if (!TESTING_MODE) {
      sessionStorage.setItem("atar_sir_birthday_seen_2026", "true");
    }
  }, [stopAudio]);

  useEffect(() => {
    if (!visible || isPaused) return;
    const timer = setTimeout(handleClose, AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [visible, isPaused, handleClose, burstKey]);

  const handleReplay = () => {
    const next = burstKey + 1;
    setBurstKey(next);
    setBalloons(generateBalloons(isMobile));
    setConfetti(generateConfetti(next, isMobile));
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = AUDIO_START_SEC;
      audio.play().catch(() => {});
    }
  };

  const handleAudioEnded = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = AUDIO_START_SEC;
    audio.play().catch(() => {});
  };

  return (
    <>
      {visible && (
        <audio
          ref={audioRef}
          src={birthdayAudio}
          autoPlay
          preload="auto"
          onLoadedMetadata={(e) => {
            if (e.currentTarget.currentTime < AUDIO_START_SEC) {
              e.currentTarget.currentTime = AUDIO_START_SEC;
            }
            e.currentTarget.play().catch(() => {});
          }}
          onEnded={handleAudioEnded}
        />
      )}
      <AnimatePresence>
      {visible && (
        <motion.div
          key="birthday-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: isMobile ? "14px" : "24px",
            background:
              "radial-gradient(circle at 50% 35%, rgba(45, 25, 75, 0.84) 0%, rgba(10, 9, 22, 0.94) 100%)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            overflow: "hidden",
          }}
        >
          <style>{`
            @keyframes goldShimmer {
              0% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
              100% { background-position: 0% 50%; }
            }
            @keyframes spinSlow {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            @keyframes pulseGlow {
              0%, 100% { box-shadow: 0 0 26px rgba(251, 191, 36, 0.42), 0 0 56px rgba(236, 72, 153, 0.18); }
              50% { box-shadow: 0 0 42px rgba(251, 191, 36, 0.72), 0 0 82px rgba(236, 72, 153, 0.34); }
            }
            .birthday-card-scroll::-webkit-scrollbar {
              width: 4px;
            }
            .birthday-card-scroll::-webkit-scrollbar-thumb {
              background: rgba(251, 191, 36, 0.35);
              border-radius: 9999px;
            }
          `}</style>

          {/* Confetti Cannon Particles */}
          {confetti.map((piece) => (
            <motion.div
              key={piece.id}
              initial={{
                x: 0,
                y: 0,
                scale: 0.4,
                opacity: 1,
                rotate: 0,
              }}
              animate={{
                x: piece.endX,
                y: [0, piece.endY, piece.fallY],
                scale: [0.5, 1.15, 0.9],
                opacity: [1, 1, 0],
                rotate: piece.rotate,
              }}
              transition={{
                duration: 3.1,
                delay: piece.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                position: "fixed",
                left: piece.startX,
                bottom: "8%",
                width: piece.width,
                height: piece.isCircle ? piece.width : piece.height,
                borderRadius: piece.isCircle ? "9999px" : "2px",
                backgroundColor: piece.color,
                pointerEvents: "none",
                zIndex: 10002,
              }}
            />
          ))}

          {/* Fast Side-Boom Balloons */}
          {balloons.map((b) => (
            <Balloon key={`${burstKey}-${b.id}`} balloon={b} />
          ))}

          {/* Main Luxury Glassmorphic Card */}
          <motion.div
            className="birthday-card-scroll"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            initial={{ scale: 0.82, y: 32, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 210, damping: 21 }}
            style={{
              position: "relative",
              zIndex: 10003,
              width: "100%",
              maxWidth: "560px",
              maxHeight: "90dvh",
              overflowY: "auto",
              borderRadius: isMobile ? "22px" : "28px",
              padding: isMobile ? "30px 20px 24px" : "42px 36px 34px",
              textAlign: "center",
              background:
                "linear-gradient(155deg, rgba(255,255,255,0.14) 0%, rgba(25,18,45,0.72) 55%, rgba(255,255,255,0.06) 100%)",
              border: "1.5px solid rgba(251, 191, 36, 0.48)",
              boxShadow:
                "0 28px 80px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.26)",
              color: "#FFFFFF",
              fontFamily: "'Poppins', 'Inter', 'Segoe UI', sans-serif",
              boxSizing: "border-box",
            }}
          >
            {/* Subtle Ambient Radial Glow Behind Portrait */}
            <div
              style={{
                position: "absolute",
                top: "-40px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "240px",
                height: "240px",
                borderRadius: "9999px",
                background:
                  "radial-gradient(circle, rgba(251, 191, 36, 0.22) 0%, transparent 70%)",
                pointerEvents: "none",
              }}
            />

            {/* Top-Right Close Button */}
            <button
              onClick={handleClose}
              aria-label="Close birthday banner"
              style={{
                position: "absolute",
                top: isMobile ? "12px" : "16px",
                right: isMobile ? "12px" : "16px",
                width: "34px",
                height: "34px",
                borderRadius: "9999px",
                border: "1px solid rgba(255,255,255,0.22)",
                background: "rgba(255,255,255,0.08)",
                color: "#F3F4F6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "background 0.2s",
                zIndex: 2,
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.2)")
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.08)")
              }
            >
              <X size={17} />
            </button>

            {/* Portrait with Rotating Golden Ring + Crown */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
              style={{
                position: "relative",
                width: isMobile ? "118px" : "148px",
                height: isMobile ? "118px" : "148px",
                margin: isMobile ? "4px auto 18px" : "0 auto 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "-5px",
                  borderRadius: "9999px",
                  background:
                    "conic-gradient(from 0deg, #FDE68A, #F59E0B, #EC4899, #FBBF24, #FDE68A)",
                  animation:
                    "spinSlow 7s linear infinite, pulseGlow 3s ease-in-out infinite",
                }}
              />
              <div
                style={{
                  position: "relative",
                  width: isMobile ? "114px" : "144px",
                  height: isMobile ? "114px" : "144px",
                  borderRadius: "9999px",
                  overflow: "hidden",
                  border: "4px solid #151226",
                  backgroundColor: "#1E1B3A",
                }}
              >
                <img
                  src={atarSirPhoto}
                  alt="Respected Sir"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center top",
                  }}
                />
              </div>

              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  position: "absolute",
                  top: isMobile ? "-10px" : "-12px",
                  right: isMobile ? "2px" : "6px",
                  width: isMobile ? "32px" : "38px",
                  height: isMobile ? "32px" : "38px",
                  borderRadius: "9999px",
                  background: "linear-gradient(135deg, #FDE68A, #D97706)",
                  color: "#1F1300",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 6px 16px rgba(245, 158, 11, 0.55)",
                  border: "2px solid #FFFBEB",
                }}
              >
                <Crown size={isMobile ? 17 : 20} strokeWidth={2.4} />
              </motion.div>
            </motion.div>

            {/* Celebration Pill */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: isMobile ? "5px 12px" : "6px 16px",
                borderRadius: "9999px",
                background: "rgba(251, 191, 36, 0.16)",
                border: "1px solid rgba(251, 191, 36, 0.42)",
                color: "#FDE68A",
                fontSize: isMobile ? "11px" : "12px",
                fontWeight: 600,
                letterSpacing: "1.6px",
                textTransform: "uppercase",
                marginBottom: isMobile ? "14px" : "16px",
              }}
            >
              <Sparkles size={13} />
              Special Celebration
              <Sparkles size={13} />
            </motion.div>

            {/* Unified Stylish Birthday Heading (All words same style & balanced) */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              style={{
                margin: "0 auto 14px",
                maxWidth: "480px",
                fontSize: isMobile ? "22px" : "32px",
                fontWeight: 800,
                lineHeight: 1.32,
                letterSpacing: isMobile ? "1.2px" : "1.8px",
                textTransform: "uppercase",
                background:
                  "linear-gradient(90deg, #FFFBEB 0%, #FDE68A 25%, #F59E0B 50%, #FDE68A 75%, #FFFBEB 100%)",
                backgroundSize: "200% auto",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                animation: "goldShimmer 4s ease infinite",
                filter: "drop-shadow(0 4px 16px rgba(251, 191, 36, 0.35))",
              }}
            >
              HAPPY BIRTHDAY
              <br />
              DEAR RESPECTED SIR{" "}
              <span
                style={{
                  WebkitTextFillColor: "initial",
                  display: "inline-block",
                  transform: "rotate(40deg)",
                  filter: "none",
                }}
              >
                💐
              </span>
            </motion.h1>

            {/* Elegant Gold Divider */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.45 }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                margin: "0 auto 16px",
                maxWidth: "220px",
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: "1px",
                  background:
                    "linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.7))",
                }}
              />
              <span style={{ color: "#FBBF24", fontSize: "12px" }}>✦</span>
              <div
                style={{
                  flex: 1,
                  height: "1px",
                  background:
                    "linear-gradient(90deg, rgba(251, 191, 36, 0.7), transparent)",
                }}
              />
            </motion.div>

            {/* Warm Wish Message */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
              style={{
                margin: isMobile ? "0 auto 22px" : "0 auto 26px",
                maxWidth: "430px",
                fontSize: isMobile ? "13.5px" : "15px",
                lineHeight: 1.65,
                color: "rgba(243, 244, 246, 0.9)",
                fontWeight: 400,
              }}
            >
              Wishing you a very Happy Birthday, Sir! May the year ahead bring
              you great health, boundless joy, and continued success. Thank you
              for your constant guidance, visionary leadership, and inspiration
              every day.
            </motion.p>

            {/* Action Buttons (Responsive wrap/full-width on mobile) */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65 }}
              style={{
                display: "flex",
                flexDirection: isMobile ? "column" : "row",
                gap: "10px",
                justifyContent: "center",
                alignItems: "stretch",
              }}
            >
              <button
                onClick={handleReplay}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "12px 20px",
                  borderRadius: "12px",
                  border: "1px solid rgba(251, 191, 36, 0.5)",
                  background: "rgba(251, 191, 36, 0.14)",
                  color: "#FDE68A",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "transform 0.15s, background 0.2s",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.background = "rgba(251, 191, 36, 0.25)")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.background = "rgba(251, 191, 36, 0.14)")
                }
              >
                <RotateCcw size={16} />
                Celebrate Again
              </button>

              <button
                onClick={handleClose}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "12px 24px",
                  borderRadius: "12px",
                  border: "none",
                  background: "linear-gradient(135deg, #FDE68A 0%, #F59E0B 50%, #D97706 100%)",
                  color: "#111827",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: "0 8px 24px rgba(245, 158, 11, 0.42)",
                  transition: "transform 0.15s",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.transform = "translateY(-1px)")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.transform = "translateY(0)")
                }
              >
                <PartyPopper size={16} />
                Continue to Website
              </button>
            </motion.div>

            {/* Subtle Hint Only If Browser Blocked Autoplay */}
            {audioBlocked && (
              <div
                onClick={tryPlayAudio}
                style={{
                  marginTop: "14px",
                  fontSize: "12px",
                  color: "#FDE68A",
                  opacity: 0.9,
                  cursor: "pointer",
                  letterSpacing: "0.4px",
                }}
              >
                🎵 Tap anywhere to start Birthday Music
              </div>
            )}

            {/* Subtle Auto-Close Progress Bar */}
            {!isPaused && (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: "24px",
                  right: "24px",
                  height: "3px",
                  borderRadius: "9999px",
                  background: "rgba(255,255,255,0.1)",
                  overflow: "hidden",
                }}
              >
                <motion.div
                  key={`progress-${burstKey}`}
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: AUTO_CLOSE_MS / 1000, ease: "linear" }}
                  style={{
                    height: "100%",
                    transformOrigin: "left",
                    background: "linear-gradient(90deg, #FDE68A, #F59E0B)",
                  }}
                />
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}

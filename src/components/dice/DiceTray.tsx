"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { DICE_SIDES, type DiceType } from "@/lib/dice";

/**
 * Matérialisation visuelle des lancers : un dé jeté sur un **tapis de feutre
 * vert** en bas à droite de l'écran. Purement décoratif — le résultat vient
 * TOUJOURS du serveur (`rollDice`) ; le dé culbute puis s'immobilise dessus.
 * Animation **locale au lanceur**.
 */

type Throw = {
  id: number;
  label: DiceType;
  sides: number;
  result: number;
  success: boolean | null;
};

type DiceTrayApi = {
  throwDie: (dice: DiceType, result: number, success: boolean | null) => void;
};

// Défaut no-op : un RollButton sans provider reste fonctionnel (sans animation).
const DiceTrayContext = createContext<DiceTrayApi>({ throwDie: () => {} });

export const useDiceTray = () => useContext(DiceTrayContext);

/** Durée de la culbute avant immobilisation (ms). */
const THROW_MS = 900;
/** Temps d'affichage du résultat immobilisé avant le fondu (ms). */
const HOLD_MS = 1900;

export function DiceTrayProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<Throw | null>(null);
  const [visible, setVisible] = useState(false);
  const idRef = useRef(0);
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const throwDie = useCallback<DiceTrayApi["throwDie"]>(
    (dice, result, success) => {
      idRef.current += 1;
      if (fadeTimer.current) clearTimeout(fadeTimer.current);
      if (clearTimer.current) clearTimeout(clearTimer.current);
      setCurrent({
        id: idRef.current,
        label: dice,
        sides: DICE_SIDES[dice],
        result,
        success,
      });
      setVisible(true);
      // Fondu de sortie après immobilisation + maintien, puis démontage.
      fadeTimer.current = setTimeout(() => setVisible(false), THROW_MS + HOLD_MS);
      clearTimer.current = setTimeout(
        () => setCurrent(null),
        THROW_MS + HOLD_MS + 350,
      );
    },
    [],
  );

  useEffect(
    () => () => {
      if (fadeTimer.current) clearTimeout(fadeTimer.current);
      if (clearTimer.current) clearTimeout(clearTimer.current);
    },
    [],
  );

  return (
    <DiceTrayContext.Provider value={{ throwDie }}>
      {children}
      <div
        aria-hidden
        className={`pointer-events-none fixed bottom-4 right-4 z-50 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        {current && (
          <div className="dice-felt flex h-40 w-40 items-center justify-center rounded-2xl sm:h-48 sm:w-48">
            <Die key={current.id} throw={current} />
          </div>
        )}
      </div>
    </DiceTrayContext.Provider>
  );
}

/** Défilement aléatoire d'un chiffre pendant la culbute (ms). */
const CYCLE_MS = 70;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function Die({ throw: t }: { throw: Throw }) {
  // Initialisateurs paresseux (Die ne se monte que côté client, post-clic) :
  // en mouvement réduit on affiche d'emblée le résultat, sinon un chiffre au
  // hasard qui sera animé puis verrouillé.
  const [reduced] = useState(prefersReducedMotion);
  const [display, setDisplay] = useState(() =>
    reduced ? t.result : Math.floor(Math.random() * t.sides) + 1,
  );
  const [settled, setSettled] = useState(() => reduced);

  useEffect(() => {
    if (reduced) return;
    // Culbute : on fait défiler un chiffre aléatoire (décoratif), puis on
    // verrouille sur le résultat serveur.
    const cycle = setInterval(() => {
      setDisplay(Math.floor(Math.random() * t.sides) + 1);
    }, CYCLE_MS);
    const stop = setTimeout(() => {
      clearInterval(cycle);
      setDisplay(t.result);
      setSettled(true);
    }, THROW_MS);
    return () => {
      clearInterval(cycle);
      clearTimeout(stop);
    };
  }, [t, reduced]);

  const color =
    t.success === true
      ? "text-green"
      : t.success === false
        ? "text-red"
        : "text-content-strong";
  const ring =
    t.success === true
      ? "ring-green/70"
      : t.success === false
        ? "ring-red/70"
        : "ring-bronze";

  return (
    <div
      className={`dice-die ${settled ? "dice-die--settled" : ""} flex h-20 w-20 flex-col items-center justify-center rounded-control bg-base-700 shadow-2xl ring-2 ${ring}`}
    >
      <span className={`text-3xl font-black tabular-nums ${color}`}>
        {display}
      </span>
      <span className="text-[0.65rem] font-semibold uppercase tracking-wide text-content-faint">
        {t.label}
      </span>
    </div>
  );
}

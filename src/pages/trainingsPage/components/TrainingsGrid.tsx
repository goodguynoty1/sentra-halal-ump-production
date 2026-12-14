import React from "react";
import { ITraining } from "../../../types";
import { Reveal, stagger } from "../../../components/motion/Reveal";
import { TrainingCard } from "./TrainingCard";

/**
 * Lebar tiap kartu: 1 kolom (HP), 2 kolom (tablet), 3 kolom (desktop).
 * Memakai flex-wrap + justify-center agar baris terakhir yang tidak penuh
 * (misalnya kartu ke-4) tetap berada di tengah.
 */
export const TRAINING_ITEM_WIDTH =
  "w-full md:w-[calc((100%_-_1.25rem)/2)] lg:w-[calc((100%_-_2.5rem)/3)]";

interface Props {
  trainings: ITraining[];
  onOpen: (training: ITraining) => void;
}

export const TrainingsGrid: React.FC<Props> = ({ trainings, onOpen }) => (
  <div className="flex flex-wrap justify-center gap-5">
    {trainings.map((tr, i) => (
      <Reveal
        key={tr._id}
        delay={stagger(i, 3, 0.1)}
        className={TRAINING_ITEM_WIDTH}
      >
        <TrainingCard training={tr} onOpen={() => onOpen(tr)} />
      </Reveal>
    ))}
  </div>
);

import { ITraining } from "../../../types";

export const getTrainingTitle = (
  trainings: ITraining[],
  trainingId: string,
): string =>
  trainings.find((t) => t._id === trainingId)?.title ?? "Program Pelatihan";

export const getBatchName = (
  trainings: ITraining[],
  trainingId: string,
  batchId: string,
): string =>
  trainings
    .find((t) => t._id === trainingId)
    ?.batches?.find((b) => b.id === batchId)?.name ?? "Angkatan Kelas";

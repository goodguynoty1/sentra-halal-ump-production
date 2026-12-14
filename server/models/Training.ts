import "dotenv/config";
import mongoose, { Schema } from "mongoose";

export type TrainingCategory = "Juleha" | "Auditor" | "Penyelia" | "Pendamping";

export interface ITrainingPackage {
  name: string;
  price: number;
  whatsappGroupLink?: string;

  requirements: {
    trainingCertificate: boolean;
    diploma: boolean;
    instagramProof: boolean;
  };
}

export interface IBatch {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  trainingStartDate: string;
  trainingEndDate: string;
  quota: number;
  registered: number;
  status: "open" | "closed";
  packages?: ITrainingPackage[];
}

export interface ITraining {
  _id: string;
  title: string;
  slug: string;
  category: TrainingCategory;
  description: string;
  requirements: string[];
  benefits: string[];
  image: string;
  batches: IBatch[];
  createdAt: string;
}

const TrainingPackageSchema = new Schema<ITrainingPackage>(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    whatsappGroupLink: {
      type: String,
      default: "",
    },
    requirements: {
      trainingCertificate: {
        type: Boolean,
        default: false,
      },

      diploma: {
        type: Boolean,
        default: false,
      },

      instagramProof: {
        type: Boolean,
        default: false,
      },
    },
  },
  { _id: false },
);

const BatchSchema = new Schema<IBatch>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    trainingStartDate: {
      type: String,
      required: true,
    },

    trainingEndDate: {
      type: String,
      required: true,
    },
    quota: { type: Number, required: true, min: 0 },
    registered: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
    packages: {
      type: [TrainingPackageSchema],
      default: [],
    },
  },
  { _id: false },
);

const TrainingSchema = new Schema<ITraining>({
  title: {
    type: String,
    required: true,
  },

  slug: {
    type: String,
    required: true,
    unique: true,
  },

  category: {
    type: String,
    enum: ["Juleha", "Auditor", "Penyelia", "Pendamping"],
    required: true,
  },

  description: {
    type: String,
    required: true,
  },

  requirements: {
    type: [String],
    default: [],
  },

  benefits: {
    type: [String],
    default: [],
  },

  image: {
    type: String,
    required: true,
  },

  batches: {
    type: [BatchSchema],
    default: [],
  },

  createdAt: {
    type: String,
    default: () => new Date().toISOString(),
  },
});

const isMongoEnabled = !!process.env.MONGODB_URI;

export const MongoTraining = isMongoEnabled
  ? (mongoose.models.Training as mongoose.Model<ITraining>) ||
    mongoose.model<ITraining>("Training", TrainingSchema)
  : null;

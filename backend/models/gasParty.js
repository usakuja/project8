// dog table is for name of party enterprises
// and challan is challan entered at bk pad
// 
import mongoose from "mongoose";

const TypeSchema = new mongoose.Schema({
  type: { type: String, required: true },
  fullValues: [{ type: Number }],
  emptyValues: [{ type: Number }],
  fullCount: { type: Number, required: true },
  emptyCount: { type: Number, required: true },
}, { _id: false });

const dogSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    lowercase: true,
    unique: true,
  },
  types: {
    type: [TypeSchema],
    required: true,
  },
});

dogSchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

const challanSchema = new mongoose.Schema({
  name: { type: String, required: true },
  date: { type: Date, required: true },
  types: {
    type: [TypeSchema],  // <== Use the same sub-schema here
    required: true,
  },
});

export const Dog = mongoose.model("Dog", dogSchema);
export const Challan = mongoose.model("Challan", challanSchema);

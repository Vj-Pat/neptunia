import { Schema, model, type Document } from "mongoose";

interface Iimages extends Document {
	name: string;
	creatorId: string;
	uri: string;
	date: Date;
	likes: number;
	tags: string[];
	userIds: string[]
}

const ImageSchema = new Schema<Iimages>({
	name: { type: String, required: true },
	creatorId: { type: String, required: true },
	uri: { type: String, required: true },
	date: { type: Date, required: true, default: Date.now() },
	likes: { type: Number, required: true, default: 0 },
	tags: { type: [String], required: true, default: []},
	userIds: { type: [String], required: true, default: []}
});

const ImageModel = model<Iimages>("Image", ImageSchema);

export default ImageModel;

import { Schema, model, type Document } from 'mongoose';

// biome-ignore lint/style/useNamingConvention: <explanation>
interface IComment extends Document {
  userId: string,
  imageId: string
  username: string,
  text: string,
  date: Date
}

const commentSchema = new Schema<IComment>(
  {
    userId: { type: String, required: true },
    imageId: { type: String, required: true},
    username: { type: String, required: true},
    text: { type: String, required: true },
    date: { type: Date, required: true, default: Date.now()},
  }
);

const postComment = model<IComment>("postComment", commentSchema);

export default postComment;
export type { IComment };
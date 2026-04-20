// biome-ignore lint/style/useNamingConvention: <Interface>
interface ICustomComment extends Document {
	_id: string;
	userId: string;
	imageId: string;
	username: string;
	text: string;
	date: Date;
}

export type { ICustomComment };

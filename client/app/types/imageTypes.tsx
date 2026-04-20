interface ImageDisplayProps {
	image: {
		_id: string;
		name: string;
		uri: string;
		date: Date;
		likes: number;
		tags: string[];
		creatorId: string;
		userIds: string[];
	};
}

interface ImageType {
	_id: string;
	name: string;
	uri: string;
	date: Date;
	likes: number;
	tags: string[];
	creatorId: string;
	userIds: string[];
}

export type {ImageDisplayProps, ImageType};
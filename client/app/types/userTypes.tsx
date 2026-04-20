// biome-ignore lint/style/useNamingConvention: <InterfaceNamingConvention>
interface IUser extends Document {
	_id: string;
	email: string;
	name: string;
	description: string;
}

interface UserDisplayProps {
	user: {
		_id: string;
		email: string;
		name: string;
		description: string;
		admin: boolean;
		banned: boolean;
	};
}

export type { IUser, UserDisplayProps };

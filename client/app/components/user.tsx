import type { UserDisplayProps } from "../types/userTypes";
import UserPopUp from "./userPopup";

export function UserDisplay({ user }: UserDisplayProps) {
	return (
    <UserPopUp user={user}/>
	);
}
